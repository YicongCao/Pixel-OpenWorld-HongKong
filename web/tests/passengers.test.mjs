import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Scene, Texture } from 'three'
import { ground, walkable } from '../src/walk.ts'
import { frontDoor, middleDoor, tour, xiqu, timetable } from '../src/transit.ts'
import { advance, book, lines, newGame, seats } from '../src/journey.ts'

// Use the production actor transforms in Node, without loading image pixels.
const hooks = registerHooks({
  resolve(id, ctx, next) { return next(/^\.\/\w+$/.test(id) ? id + '.ts' : id, ctx) },
  load(url, ctx, next) {
    if (url.endsWith('.png')) return { shortCircuit: true, format: 'module', source: "export default ''" }
    if (url.endsWith('frames.json')) return next(url, { ...ctx, importAttributes: { type: 'json' } })
    return next(url, ctx)
  },
})
const { passengers } = await import('../src/passengers.ts')
hooks.deregister()

function crowd() {
  const scene = new Scene()
  const sample = passengers(scene, { npc: new Texture(), contact: new Texture() })
  const actors = scene.getObjectByName('Bus passengers').children.filter(m => m.name.endsWith(' passenger'))
  return (time, hide = '', hero = '') => {
    const { h2, kmb } = timetable(time)
    const counts = sample(time, h2, kmb, 0, hide, hero)
    const people = actors.filter(m => m.visible).map(m => ({
      id: m.id, bus: m.name.startsWith('H2') ? h2 : kmb,
      x: m.position.x, y: m.position.y - m.scale.y/2 - 0.015, z: m.position.z,
    }))
    return { counts, people }
  }
}

const distance = (a, b) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z)

test('queues refill, two board and two leave through open doors at every stop', () => {
  const frame = crowd(), crossings = new Set()
  const ix=tour.stops.indexOf(xiqu)
  const queue = t => frame(tour.arrivals[ix] + t).people.filter(p =>
    Math.abs(p.x - tour.stops[ix].x) < 3.3 && p.z < -1 && p.z > -1.5).length
  assert.deepEqual([0, 9, 26, tour.duration-23].map(queue), [3, 1, 2, 3])
  for (let t = 0; t < 3*tour.duration; t += 0.05) {
    const { people } = frame(t)
    for (const [i, p] of people.entries()) {
      if (p.y < ground + 1e-6) assert(walkable(p.x, p.z), JSON.stringify({p,t}))
      for (let j = 0; j < i; j++) assert(distance(p, people[j]) > 0.59,JSON.stringify({p,q:people[j],t}))
      const dx = p.x-p.bus.x, dz = p.z-p.bus.z
      const c = Math.cos(p.bus.yaw), s = Math.sin(p.bus.yaw)
      const offset = 1.5 + dx*s + dz*c
      const door = dx*c - dz*s
      if (Math.abs(door)>5.65 || offset < 0.16 || offset > 0.37 || p.y < ground+0.01) continue
      assert.equal(p.bus.doors, 1)
      assert(p.bus.since < 3.6)
      assert(Math.min(Math.abs(door-frontDoor), Math.abs(door-middleDoor)) < 0.01)
      crossings.add([p.id, p.bus.cycle, p.bus.index, Math.round(door)].join('/'))
    }
  }
  assert.equal(crossings.size, 3 * 4 * Object.values(lines).reduce((n, line) => n + line.stops.length, 0))
})

test('each window seat and the entire boarding and exit path leave room for the hero', () => {
  const frame = crowd()
  for (const [line, route] of Object.entries(lines)) for (const seat of seats.keys()) {
    const g = newGame()
    book(g, line, 0, 1, seat, 'start')
    for (let i = 0; i < 4200 && !g.trips; i++) {
      advance(g, 0.05)
      for (const p of frame(g.clock, '', route.code).people) assert(distance(p, g.p) > 0.6, JSON.stringify({p,g:g.p,t:g.clock}))
    }
    assert.equal(g.trips, 1)
    const full = frame(g.clock), cut = frame(g.clock, route.code)
    assert.deepEqual(cut.counts, full.counts)
    assert.equal(full.people.length - cut.people.length, 3)
  }
})
