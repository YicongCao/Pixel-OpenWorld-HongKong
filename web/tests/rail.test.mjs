import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Scene, Texture } from 'three'
import { changing, chooseRail, doorX, edgeOf, edgeZ, enterRail, hallPhase, legDestination, railOptions, railPreview, stations, stopOnly, tickRail, transferRise } from '../src/rail.ts'

test('approaching a gate selects the nearest default, without a direct TST–ETS train', () => {
  assert.throws(() => enterRail('XXX'), RangeError)
  const r = enterRail('ETS')
  assert.deepEqual(railOptions(r)[0], {id:'AUS',label:'往柯士甸'})
  assert(!railOptions(r).some(o=>o.id==='TST'))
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
      const options=railOptions(enterRail(from)).filter(o=>stopIds.includes(o.id))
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

test('the island extension keeps one paid trip, two terminal choices and either interchange', () => {
  const fromIsland=new Set(['WAC','CAB'])
  const linked=['TST','JOR','YMT','MOK','ADM','CEN','WAC','CAB']
  let count=0
  for(const from of linked) {
    const options=railOptions(enterRail(from)).filter(o=>linked.includes(o.id.split('/')[0]))
    assert.deepEqual(options.map(o=>o.id).filter(id=>!id.includes('/')).sort(),linked.filter(k=>k!==from).sort())
    assert.equal(new Set(options.map(o=>o.label)).size,options.length)
    for(const {id} of options) {
      const r=enterRail(from), [to,via]=id.split('/')
      chooseRail(r,id)
      const cross=!['ADM','CEN'].some(s=>from===s||to===s) && fromIsland.has(from)!==fromIsland.has(to)
      let boardings=0, transfers=0, gateIns=0, gateOuts=0, prev='hall'
      let paid=false
      for(let f=0;f<2600&&!r.trips;f++) {
        tickRail(r,.1,0,0,false)
        if(r.trips) break
        const e=edgeOf(r)
        assert(e)
        if((from==='CEN'&&to==='ADM')||(from==='ADM'&&to==='CEN')) assert.equal(e.line,via??'TWL')
        if(r.paid) paid=true
        if(paid && r.phase!=='gateOut') assert(r.paid)
        if(prev===r.phase) continue
        prev=r.phase
        if(r.phase==='gateIn') gateIns++
        if(r.phase==='gateOut') gateOuts++
        if(r.phase==='boarding') boardings++
        if(r.phase==='transfer') {
          transfers++
          assert.equal(r.id,via??'ADM')
          assert.equal(r.doors,0)
          const n=changing(r)
          assert.equal(n.from,r.id)
          assert.notEqual(n.line,e.line)
          assert.deepEqual([e.arrival,n.platform],fromIsland.has(from)?
            via?[4,1]:[2,1]:via?[2,3]:[4,3])
          const saved=JSON.parse(JSON.stringify(r))
          tickRail(saved,200,0,0,false)
          assert.equal(saved.phase,'hall')
          assert.equal(saved.id,to)
        }
      }
      assert.equal(r.id,to)
      assert.deepEqual([boardings,transfers,gateIns,gateOuts,r.trips],[1+Number(cross),Number(cross),1,1,1])
      count++
    }
  }
  assert.equal(count,74)
})

test('East Rail and South Island stop in platform order with paid interchange only', () => {
  for(const id of Object.keys(stations)){
    const r=enterRail(id)
    const choices=railOptions(r)
    assert.equal(new Set(choices.map(o=>o.label)).size,choices.length)
    for(const s of stopOnly) {
      assert(!choices.some(o=>o.id===s))
      chooseRail(r,s)
      assert.equal(r.phase,'hall')
    }
  }
  for(const [from,to,platforms,via,sign] of [
    ['SHT','OCP','SHT4 TAW2 KOT2 MKK3 HUH4 EXC2 ADM7 ADM5 OCP1','ADM',-1],
    ['OCP','SHT','OCP2 ADM5 ADM7 EXC1 HUH1 MKK1 KOT1 TAW1 SHT1','ADM',1],
    ['AUS','SHT','AUS2 ETS2 HUH2 HUH1 MKK1 KOT1 TAW1 SHT1','HUH',-1],
    ['SHT','AUS','SHT4 TAW2 KOT2 MKK3 HUH4 HUH3 ETS1 AUS1','HUH',1],
    ['TST','SHT','TST2 ADM4 ADM7 EXC1 HUH1 MKK1 KOT1 TAW1 SHT1','ADM',-1],
    ['SHT','CAB','SHT4 TAW2 KOT2 MKK3 HUH4 EXC2 ADM7 ADM3 WAC1 CAB1','ADM',1],
  ]) {
    const r=enterRail(from), visits=[], restore=[]
    chooseRail(r,to)
    const changes=new Set()
    for(let i=0;i<3200&&!r.trips;i++) {
      tickRail(r,.1,0,0,false)
      if(r.trips)break
      if(r.doors===1) {
        const e=edgeOf(r)
        assert.equal(r.trainX,stations[r.id].x)
        const stop=r.id+(e.from===r.id?e.platform:e.arrival)
        if(stop!==visits.at(-1)){
          visits.push(stop)
          restore.push(JSON.parse(JSON.stringify(r)))
        }
      }
      if(r.phase==='transfer') {
        assert.equal(r.id,via)
        assert(r.paid && !r.doors)
        if(r.elapsed>4)assert(r.p.y*sign>1)
        if(!changes.size)restore.push(JSON.parse(JSON.stringify(r)))
        changes.add(r.leg)
      }
      if(stopOnly.has(r.id)) assert.equal(r.phase,'seated')
    }
    assert.equal(visits.join(' '),platforms)
    assert.equal(changes.size,1)
    for(const trial of [r,...restore]){
      tickRail(trial,300,0,0,false)
      assert.deepEqual([trial.phase,trial.id,trial.trips],['hall',to,1])
    }
  }
})

test('Lantau routes keep the airport gate separate and use the correct side of Sunny Bay',()=>{
  for(const [id,allowed] of [['HOK',['KOW','AIR','DIS']],['KOW',['HOK','AIR','DIS']],
    ['AIR',['KOW','HOK']],['DIS',['KOW','HOK']]]) {
    const r=enterRail(id)
    assert.deepEqual(railOptions(r).map(o=>o.id),allowed)
    for(const key of ['KOW/AEL','HOK/AEL','SUN','SUN/TCL','TSY']) {
      chooseRail(r,key)
      assert.equal(r.phase,'hall')
    }
    for(const dest of allowed) {
      const trip=enterRail(id),platforms=[]
      chooseRail(trip,dest)
      const express=[id,dest].includes('AIR')
      assert.equal(legDestination(trip),[id,dest].includes('DIS')?'SUN':dest)
      assert.equal(edgeOf(trip).line,express?'AEL':id==='DIS'?'DRL':'TCL')
      let change=0,high=0
      const saved=[]
      for(let i=0;i<2800&&!trip.trips;i++) {
        tickRail(trip,.1,0,0,false)
        const e=edgeOf(trip)
        if(!e)continue
        if(trip.id==='AIR')assert.equal(trip.gate,0)
        if(trip.gate===1) {
          assert.equal(trip.p.z,express?2.035:0)
          if(trip.phase==='gateIn'&&!saved.length)saved.push(JSON.parse(JSON.stringify(trip)))
        }
        if(trip.doors===1) {
          const p=trip.id+(trip.id===e.from?e.platform:e.arrival)
          if(platforms.at(-1)!==p)platforms.push(p)
        }
        if(trip.phase==='transfer'){
          if(change++===0)saved.push(JSON.parse(JSON.stringify(trip)))
          assert.equal(trip.id,'SUN')
          assert.equal(legDestination(trip),dest)
          high=Math.max(high,trip.p.y)
        }
      }
      if(id==='HOK'&&dest==='AIR')assert.deepEqual(platforms,['HOK1','KOW1','TSY1','AIR1'])
      if(id==='AIR'&&dest==='HOK')assert.deepEqual(platforms,['AIR2','TSY2','KOW2','HOK1'])
      if(id==='DIS'&&dest==='HOK')assert.deepEqual(platforms,['DIS1','SUN3','SUN2','TSY4','LAK4','NAC4','OLY2','KOW4','HOK3'])
      if(id==='HOK'&&dest==='DIS')assert.deepEqual(platforms,['HOK3','KOW3','OLY1','NAC3','LAK3','TSY3','SUN1','SUN3','DIS1'])
      assert.equal(high,id==='DIS'?1.68:0)
      assert.equal(change>0,[id,dest].includes('DIS'))
      for(const s of [trip,...saved]){
        if(s!==trip)tickRail(s,310,0,0,false)
        assert.deepEqual([s.id,s.phase,s.trips],[dest,'hall',1])
        if(dest==='AIR'){
          assert.deepEqual(railOptions(s),[])
          chooseRail(s,'HOK')
          assert.equal(s.phase,'hall')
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
  const pen = new Proxy({}, { get: () => () => pen })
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
  // Two riders in each direction at ordinary stops. The express only
  // picks up or sets down a single rider at each intermediate urban stop.
  for(const [from,to,crossings] of [
    ['TST','JOR',0],['TST','MOK',8],['MOK','TST',8],['ETS','AUS',0],['AUS','ETS',0],
    ['TST','CAB',4],['WAC','TST/CEN',8],['ADM','CEN/ISL',0],['AUS','SHT',16],['SHT','OCP',20],
    ['HOK','DIS',20],['DIS','HOK',20],['AIR','HOK',2],['HOK','AIR',2],
    ['KOW','AIR',1],['AIR','KOW',1],['HOK','KOW',0],['KOW','HOK',0],
  ]) {
    const r = enterRail(from)
    view(r)
    assert(scene.getObjectByName(from+' concourse').visible)
    chooseRail(r, to)
    const transfers=new Set(),views=new Set()
    const outdoor=scene.getObjectByName('Airport railway landscape')
    for (let i = 0; i < 4800 && !r.trips; i++) {
      tickRail(r, 0.05, 0, 0, false)
      view(r)
      if(r.gate===1&&['HOK','KOW'].includes(r.id)){
        const hall=scene.getObjectByName(r.id+' concourse')
        const express=edgeOf(r).line==='AEL'
        assert.equal(hall.getObjectByName('Express gate 1').scale.z,express ? .001:1)
        assert.equal(hall.getObjectByName('Fare gate 1').scale.z,express?1:.001)
      }
      if(r.phase==='seated') {
        assert.equal(train.getObjectByName('Express seating and luggage').visible,edgeOf(r).line==='AEL')
        if(outdoor.visible) {
          for(const name of ['Rail · lower deck','Rail · airfield','Rail · landscape berms']) {
            if(outdoor.getObjectByName(name).visible)views.add(name)
          }
        }
      }
      if(r.phase==='transfer') {
        assert(scene.getObjectsByProperty('name',r.id+' change to '+changing(r).line).some(o=>o.visible))
        const h=transferRise(edgeOf(r),changing(r))
        if(!h)assert.equal(r.p.y,0)
        else if(r.elapsed>3.5&&r.id!=='SUN')assert(r.p.y*Math.sign(h)>1)
      } else if (!hallPhase(r.phase)) {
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
          transfers.add(r.leg+'/'+r.id+'/'+o.id)
        }
        actors.push(o.position)
      })
      assert(actors.length >= 4)
    }
    assert.equal(r.trips, 1)
    assert.equal(transfers.size,crossings)
    if([from,to].includes('DIS'))assert.deepEqual([...views].sort(),['Rail · landscape berms','Rail · lower deck'])
    else if([from,to].includes('AIR'))assert.deepEqual([...views].sort(),['Rail · airfield','Rail · lower deck'])
    else assert.equal(views.size,0)
  }
  view(null)
  assert(!scene.children.some(o => o.visible))
})
