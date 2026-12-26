import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Scene, Texture } from 'three'
import { chooseRail, doorX, edgeOf, edgeZ, enterRail, hallPhase, railOptions, railPreview, stations, tickRail } from '../src/rail.ts'

test('approaching a gate selects the nearest default, without a direct TST–ETS train', () => {
  assert.throws(() => enterRail('XXX'), RangeError)
  const r = enterRail('ETS')
  assert.deepEqual(railOptions(r), [{id:'AUS',label:'往柯士甸'}])
  chooseRail(r, 'TST')
  tickRail(r, 3, 0, 0, true)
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
    assert.deepEqual(railOptions(r)[0], { id: target, label: '往'+stations[target].name })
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

test('all 14 direct station pairs stop in order without a second gate, including after a stopover save', () => {
  for(const [line,stopIds] of [['TWL',['TST','JOR','YMT','MOK']],['TML',['ETS','AUS']]]) {
    for(const [i,from] of stopIds.entries()) {
      const options=railOptions(enterRail(from))
      assert.deepEqual(options.map(o=>o.id).sort(),stopIds.filter(id=>id!==from).sort())
      for(const {id:to} of options) {
        const j=stopIds.indexOf(to), forward=i<j
        const expected=forward?stopIds.slice(i,j+1):stopIds.slice(j,i+1).reverse()
        const stops=[], saves=[]
        const r=enterRail(from)
        chooseRail(r,to)
        for(let f=0;f<2600&&!r.trips;f++) {
          const x=r.trainX
          tickRail(r,0.05,0,0,false)
          if(!r.trips) {
            const edge=edgeOf(r)
            assert.equal(edge.line,line)
            assert.equal(edge.platform,forward?1:2)
            assert.equal(edge.toward,line==='TWL'?forward?'荃灣':'中環':forward?'屯門':'烏溪沙')
            assert.equal(edge.from,expected[r.leg])
            assert.equal(edge.to,expected[r.leg+1])
          }
          if(r.doors) {
            assert.equal(r.trainX,x)
            assert.equal(r.trainX,stations[r.id].x)
            if(r.doors===1 && stops.at(-1)!==r.id) {
              stops.push(r.id)
              saves.push(JSON.parse(JSON.stringify(r)))
            }
          }
          if(stops.length && stops.at(-1)!==to) {
            assert(r.paid && !hallPhase(r.phase))
            assert.equal(r.to,to)
            if(stops.length>1) assert.equal(r.phase,'seated')
          }
        }
        assert.deepEqual(stops,expected)
        assert.equal(r.trips,1)
        assert.equal(r.id,to)
        assert.equal(r.phase,'hall')
        for(const s of saves) {
          tickRail(s,125,0,0,false)
          assert.equal(s.id,to)
          assert.equal(s.phase,'hall')
          assert.equal(s.trips,1)
        }
      }
    }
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
  for(const id of Object.keys(stations)) {
    view.prepare(id)
    view.prepare(id)
    assert(!scene.children[0].visible)
    assert.equal(scene.getObjectsByProperty('name',id+' platform').length,1)
    for(const phase of ['hall','platform','seated']) view(railPreview(id,phase))
    view(null)
  }
  for(const [from,to,exchanges] of [['TST','JOR',0],['TST','MOK',2],['MOK','TST',2],['ETS','AUS',0],['AUS','ETS',0]]) {
    const r = enterRail(from)
    view(r)
    assert(scene.getObjectByName(from+' concourse').visible)
    chooseRail(r, to)
    const transfers=new Set()
    for (let i = 0; i < 2400 && !r.trips; i++) {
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
        if(r.phase==='seated' && Math.abs(o.position.z-edgeZ)<0.08) {
          assert.equal(r.doors,1)
          assert(Math.abs(Math.abs(o.position.x-r.trainX)-doorX)<0.001)
          transfers.add(r.id+'/'+o.id)
        }
        actors.push(o.position)
      })
      assert(actors.length >= 4)
    }
    assert.equal(r.trips, 1)
    assert.equal(transfers.size,exchanges*4)
  }
  view(null)
  assert(!scene.children.some(o => o.visible))
})
