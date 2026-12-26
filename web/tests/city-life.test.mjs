import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { Box3, Matrix4, Scene, Texture, Vector3 } from 'three'
import { benches } from '../src/harbourLayout.ts'
import { ground } from '../src/walk.ts'

// Stub pixels only. Use the real shop interiors, streets, atlas poses and clocks.
const hooks = registerHooks({
  resolve(id, ctx, next) { return next(/^\.\/\w+$/.test(id) ? id + '.ts' : id, ctx) },
  load(url, ctx, next) {
    if (url.endsWith('.png')) return { shortCircuit: true, format: 'module', source: "export default ''" }
    if (url.endsWith('frames.json')) return next(url, { ...ctx, importAttributes: { type: 'json' } })
    return next(url, ctx)
  },
})
const { jordan } = await import('../src/jordan.ts')
const { waterfront } = await import('../src/waterfront.ts')
const { harbourLife } = await import('../src/harbourLife.ts')
const { manley } = await import('../src/manley.ts')
const { stock } = await import('../src/stock.ts')
hooks.deregister()

function build(animate, street) {
  const scene = new Scene(), art = new Proxy({}, { get: () => new Texture() })
  const pen = new Proxy({}, { get: () => () => pen })
  const original = globalThis.document
  try {
    globalThis.document ??= { createElement: () => ({ getContext: () => pen }) }
    street?.(scene, art)
    const update = animate(scene, art)
    scene.updateMatrixWorld(true)
    return { scene, update, named: name => scene.getObjectsByProperty('name', name) }
  } finally {
    if (original === undefined) delete globalThis.document
  }
}

// Fixed street modules sit directly under the scene. Keep glass and shop fittings.
function fixed(scene) {
  const pieces = []
  scene.traverse(m => {
    if (!m.isInstancedMesh || m.parent.parent !== scene) return
    m.geometry.computeBoundingBox()
    for (let i = 0; i < m.count; i++) {
      const matrix = new Matrix4()
      m.getMatrixAt(i, matrix)
      const box = m.geometry.boundingBox.clone().applyMatrix4(matrix.premultiply(m.matrixWorld))
      if (box.max.y > ground+0.03 && box.min.y < ground+2.4) pieces.push({ box, name: m.parent.name })
    }
  })
  return pieces
}

// Every 100 ms check continuity, personal space and torso clearance above seats.
function motion(pieces, people, props = []) {
  const previous = new Map(), tracked = [...people, ...props]
  const walls = pieces.filter(({box:b}) => b.max.y >= ground+0.95 && b.min.y <= ground+1.65)
  assert(walls.length && people.length)
  return t => {
    const active = []
    for (const m of tracked) {
      if (!m.visible) { previous.delete(m); continue }
      const p = m.getWorldPosition(new Vector3()), last = previous.get(m)
      const label = (m.name || m.id) + ' at ' + t
      assert(Number.isFinite(p.x + p.y + p.z), label)
      if (last) assert(last.distanceTo(p) < 0.36, label + ' jumped')
      previous.set(m, p)
      if (!people.includes(m)) continue
      for (const q of active) assert(Math.hypot(p.x-q.x, p.z-q.z) >= 0.58, label + ' crowded')
      active.push(p)
      const hit = walls.find(({box:b}) => p.x>b.min.x-0.17 && p.x<b.max.x+0.17 && p.z>b.min.z-0.17 && p.z<b.max.z+0.17)
      if (hit) assert.fail(label + ' inside ' + hit.name + ' at ' + [p.x, p.z])
    }
  }
}

test('Jordan serves takeaway by day and seats, feeds and clears both tables at dusk', () => {
  const { scene, update, named } = build(jordan)
  const [bag] = named('Order · paper bag'), [patron] = named('Jordan · takeaway')
  const trays = named('Table service'), guests = named('Jordan · waiting diner')
  const people = [...guests, patron, ...named('Jordan · barista'), ...named('Jordan · server'), ...named('Jordan · neighbour')]
  assert.deepEqual([people.length, guests.length, trays.length], [18, 4, 2])
  const lights = group => group.children.filter(m => m.material?.isMeshBasicMaterial && !m.material.map)
    .reduce((v, m) => v + m.material.color.r, 0)
  update(0, 0, 0)
  const cafe = lights(bag.parent), hotpot = lights(trays[0].parent)
  const served = new Set(), cleared = new Set(), sat = new Set()
  const street = fixed(scene)
  let pickedUp = false
  for (const dusk of [0, 1]) {
    const check = motion(street, people, [bag, ...trays])
    for (let i=0; i<=870; i++) {
      const t = i/10, { diners } = update(t, 0, dusk)
      check(t)
      if (!dusk) {
        assert(!trays.some(m => m.visible) && !guests.some(m => m.visible))
        if (diners && bag.visible && bag.position.distanceTo(patron.position) < 0.4) pickedUp = true
      } else {
        assert(!bag.visible && !patron.visible)
        const seated = guests.filter(m => m.visible && m.scale.y < 1.3)
        assert.equal(seated.length, diners)
        for (const guest of seated) sat.add(guest)
        for (const tray of trays.filter(m => m.visible)) {
          const full = tray.getObjectByName('Seafood').visible
          if (full && tray.getObjectByName('Steam').visible && tray.position.y < 0.87) served.add(tray)
          if (!full && tray.position.z < -3) cleared.add(tray)
        }
      }
    }
  }
  assert(lights(bag.parent) < cafe && lights(trays[0].parent) > hotpot)
  assert.deepEqual([pickedUp, sat.size, served.size, cleared.size], [true, 4, 2, 2])
})

test('a pier wave splits three ways and five benches each alternate between two visitors', () => {
  const { scene, update, named } = build(harbourLife, waterfront)
  const travellers = named('Pier · arriving traveller'), visitors = named('Harbour · resting visitor')
  const seats = named('Harbour · seated legs'), users = new Map(benches.map(z => [z, new Set()]))
  const check = motion(fixed(scene), [...travellers, ...visitors])
  assert.deepEqual([travellers.length, visitors.length, seats.length], [9, 10, 5])
  const flows = [new Set(), new Set(), new Set()]
  let peak = 0, quiet = false, nextWave = false
  for (let i=0; i<=1650; i++) {
    const t = i/10, { arrivals, seated } = update(t, 0, 0)
    check(t)
    peak = Math.max(arrivals, peak)
    quiet ||= !arrivals && travellers.every(m => !m.visible)
    nextWave ||= quiet && arrivals > 0
    for (const m of travellers.filter(m => m.visible)) {
      const {x,z} = m.position
      if (z > 60) flows[0].add(m)
      if (z < 10) flows[x < 260 ? 1 : 2].add(m)
    }
    const sitting = visitors.filter(m => m.scale.y < 1.3)
    assert.equal(sitting.length, seated)
    for (const seat of seats) {
      const matches = sitting.filter(m => Math.hypot(m.position.x-seat.position.x, m.position.z-seat.position.z) < 0.05)
      assert.equal(matches.length, Number(seat.visible))
      if (matches.length) users.get(seat.position.z).add(matches[0])
    }
  }
  assert.deepEqual([peak, nextWave, ...flows.map(s => s.size)], [9, true, 3, 3, 3])
  assert.deepEqual([...users.values()].map(s => s.size), [2, 2, 2, 2, 2])
})

test('Manley workers open three cartons, fill nine slots, recycle, pack and reload', () => {
  const { scene, update, named } = build(stock, manley)
  const root = scene.getObjectByName('Manley House · daytime deliveries')
  const workers = root.children.filter(m => m.material?.emissiveMap)
  const boxes = root.children.filter(m => m.name.startsWith('Receiving · carton'))
  const trays = root.children.filter(m => m.name.startsWith('Sa Sa · tray'))
  const doors = root.children.filter(m => m.name.includes('sliding door'))
  const [cart] = named('Receiving · handcart'), [bag] = named('Sa Sa · collection')
  assert.deepEqual([workers.length, boxes.length, trays.length, doors.length], [2, 3, 9, 2])
  // The receiving aisle ends in flexible strips, with solid shelves behind them.
  const curtain = new Box3(new Vector3(1.37,0,-8.36), new Vector3(2.59,3.2,-8.30))
  const shop = fixed(scene).filter(({box}) => !curtain.containsBox(box))
  const goods = [bag, ...boxes, ...trays]
  const check = motion(shop, workers, [cart, ...goods])
  const cartParts = cart.children.filter(m => m.material?.depthWrite) // omit contact shadow
  const opened = new Set(), flat = new Set(), slots = new Set()
  let packed = false
  for (let i=0; i<=1121; i++) {
    const t = i/10, { stocked, phase, boxes: count } = update(t)
    check(t)
    const leaves = doors.map(m => ({ box: new Box3().setFromObject(m), name: m.name }))
    for (const m of workers.filter(m => m.visible)) {
      const {x,z} = m.position
      assert(z+0.18 < -3.1, 'public walking lane at ' + t)
      for (const {box} of leaves) assert(box.distanceToPoint(m.position) > 0.18, 'closing door at ' + t)
    }
    for (const m of [...goods, ...cartParts].filter(m => m.visible && m.parent.visible)) {
      const body = new Box3().setFromObject(m).expandByScalar(-0.001) // allow shelf contact
      assert(body.max.z < -3.1, 'lane blocked at ' + t)
      const hits = ({box}) => body.intersectsBox(box)
      const hit = leaves.find(hits) || shop.find(hits)
      if (hit) assert.fail((m.name || m.parent.name) + ' through ' + hit.name + ' at ' + t)
    }
    for (const box of boxes.filter(m => m.visible)) {
      if (Math.abs(box.getObjectByName('Lid').rotation.z) > 1.8) opened.add(box)
      if (box.scale.y < 0.1 && box.position.distanceTo(cart.position) < 0.6) flat.add(box)
    }
    if (phase === 'display') {
      assert.equal(stocked, 3)
      for (const tray of trays.filter(m => m.visible)) slots.add(tray.position.toArray().join())
    }
    if (bag.visible && !trays.some(m => m.visible) && !stocked) packed = true
    if (i === 1120) assert.equal(count, 3)
  }
  assert.deepEqual([opened.size, flat.size, slots.size, packed], [3, 3, 9, true])
})
