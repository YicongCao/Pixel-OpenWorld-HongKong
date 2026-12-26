import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Scene, Texture } from 'three'
import { chooseRail, doorX, edgeOf, edgeZ, enterRail, hallPhase, railOptions, stations, tickRail } from '../src/rail.ts'

test('a gate approach selects the sole destination, with no train available at East Tsim Sha Tsui', () => {
  assert.throws(() => enterRail('XXX'), RangeError)
  const r = enterRail('ETS')
  assert.deepEqual(railOptions(r), [])
  chooseRail(r, 'TST')
  tickRail(r, 6, 1, 0, true)
  assert.equal(r.phase, 'hall')
  assert(r.p.x < stations.ETS.x && !r.paid)
  chooseRail(r, 'exit')
  assert.equal(r.phase, 'exit')
  const j = enterRail('JOR')
  tickRail(j, 3, 1, 0, true)
  assert.equal(j.to, 'TST')
  assert.equal(edgeOf(j).platform, 2)
  const t = enterRail('TST')
  tickRail(t, 3, 0, 1, false)
  assert.equal(t.phase, 'exit')
})

test('both directions require a fare gate, stopped train and matched doors, including after restoring', () => {
  const r = enterRail('TST')
  for (const [i, target] of ['JOR', 'TST'].entries()) {
    assert.deepEqual(railOptions(r), [{ id: target, label: '往'+stations[target].name }])
    chooseRail(r, target)
    chooseRail(r, 'exit')
    assert.equal(edgeOf(r).platform, i+1)
    const visited = new Set(), crossed = new Set()
    let prev = r.p.distance
    for (let frame = 0; frame < 2400 && r.phase !== 'hall'; frame++) {
      assert.deepEqual(railOptions(r), [])
      const dt = [0.017,0.071,0.041][frame % 3]
      const saved = visited.has(r.phase) ? null : JSON.parse(JSON.stringify(r))
      visited.add(r.phase)
      tickRail(r, dt, 0, 0, false)
      if (saved) {
        tickRail(saved, dt, 0, 0, false)
        assert.deepEqual(saved, r)
      }
      assert(r.p.distance >= prev && r.p.distance-prev < 4*dt)
      prev = r.p.distance
      const x = stations[r.id].x
      if (r.doors > 0) assert.equal(r.trainX, x)
      if (hallPhase(r.phase)) {
        assert.equal(r.paid, r.p.x > x)
        if (Math.abs(r.p.x-x) < 0.37) assert.equal(r.gate, 1)
      } else {
        assert(r.paid)
        if (Math.abs(r.p.z-edgeZ) < 0.27) {
          assert.equal(r.p.x, x+doorX)
          assert.equal(r.doors, 1)
          crossed.add(r.phase)
        }
      }
      if (r.phase === 'seated') {
        assert.equal(r.p.x, r.trainX)
        assert.equal(r.p.y, 0.45)
        assert(!r.p.moving)
      }
    }
    assert.deepEqual([...crossed], ['boarding','leaving'])
    assert.deepEqual([...visited], ['queue','gateIn','toPlatform','down','platform','waiting',
      'boarding','seated','leaving','return','up','gateOut'])
    assert.equal(r.id, target)
    assert.equal(r.trips, i+1)
    assert(!r.paid && !r.doors && !r.gate)
  }
})

// Exercise the production actors and door transforms without creating a renderer.
test('station layers, cutaway, passengers and sliding leaves follow the same saved clock', async t => {
  const hooks = registerHooks({
    resolve(id, ctx, next) { return next(/^\.\/\w+$/.test(id) ? id + '.ts' : id, ctx) },
    load(url, ctx, next) {
      if (url.endsWith('.png')) return { shortCircuit: true, format: 'module', source: "export default ''" }
      if (url.endsWith('frames.json')) return next(url, { ...ctx, importAttributes: { type: 'json' } })
      return next(url, ctx)
    },
  })
  t.after(() => { hooks.deregister(); delete globalThis.document })
  const { railView } = await import('../src/railView.ts')
  const pen = new Proxy({}, { get: () => () => {} })
  globalThis.document = { createElement: () => ({ getContext: () => pen }) }
  const scene = new Scene()
  const art = Object.fromEntries(['mosaic','hero','npc','contact'].map(name => [name, new Texture()]))
  const view = railView(scene, art)
  const train = scene.getObjectByName('Tsuen Wan Line · train')
  const r = enterRail('TST')
  view(r)
  assert(scene.getObjectByName('TST concourse').visible)
  chooseRail(r, 'JOR')
  for (let i = 0; i < 1300 && !r.trips; i++) {
    tickRail(r, 0.05, 0, 0, false)
    view(r)
    if (!hallPhase(r.phase)) {
      const deck = scene.getObjectByName(r.id+' platform')
      assert.equal(train.position.x, r.trainX)
      assert.equal(train.getObjectByName('Leaf -1 1').position.x, 0)
      assert.equal(train.getObjectByName('Leaf 1 1').position.x, deck.getObjectByName('Leaf 0 1').position.x)
      if (r.phase === 'seated') for (const name of ['roof','nearWall','Platform fixtures']) {
        assert(!(name==='Platform fixtures' ? deck : train).getObjectByName(name).visible)
      }
    }
    const actors = []
    scene.traverseVisible(o => {
      if (!o.material?.emissiveMap) return
      for (const q of actors) {
        const d = Math.hypot(q.x-o.position.x, q.z-o.position.z)
        assert(d > 0.52, JSON.stringify({ phase:r.phase, t:r.elapsed, p:o.position, q }))
      }
      actors.push(o.position)
    })
    assert(actors.length >= 4)
  }
  assert.equal(r.trips, 1)
  view(null)
  assert(!scene.children.some(o => o.visible))
})
