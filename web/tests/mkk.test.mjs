import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3,Vector3 } from 'three'
import { roadClearance } from './road-clearance.mjs'
import { advance,newGame } from '../src/journey.ts'
import { ports,manley } from '../src/harbourLayout.ts'
import { mkkB } from '../src/princeLayout.ts'
import { mkkStairHeight,mkkStairX } from '../src/mkkLayout.ts'
import { stationEntry,stationExit,stationExits,nearbyEntrance,portals } from '../src/transfer.ts'
import { chooseRail,edgeOf,railOptions,stations } from '../src/rail.ts'
import { planDay } from '../src/dayRoute.ts'
import { beginRoute } from '../src/leisure.ts'
import { routes } from '../src/packages.ts'
import { encode,decode } from '../src/save.ts'
import { distance } from '../src/network.ts'

function startAt(point) {
  const g=newGame()
  Object.assign(g.p,{...point,y:point.y??.22})
  return g
}

test('MKK · only the high B landing enters, including a walk back out without paying',()=>{
  const g=startAt({...mkkB,y:.22})
  assert(!nearbyEntrance(g))
  assert(!stationEntry(g,'MKK-B'))
  g.p.y=mkkB.y
  assert.equal(nearbyEntrance(g),'MKK-B')
  assert(stationEntry(g,'MKK-B'))
  assert.deepEqual(stationExits(g.rail),['MKK-B'])
  assert(!stationExit(g,'MOK-E2'))
  assert(!g.rail.paid)
  advance(g,3,0,1,false)
  assert.equal(g.phase,'foot')
  assert.equal(g.rides,0)
  assert.equal(distance(g.p,mkkB),0)
})

test('MKK · both stair lanes, aligned train doors and paid gates survive a mid-flight save in both directions',()=>{
  for(const [from,to,n] of [['MKK-B','SHT-A3',1],['MKK-B','HUH-D1',3],['HUH-D1','MKK-B',1],['SHT-A3','MKK-B',3]]) {
    const target=portals[to].station
    let g=startAt(portals[from].point)
    assert(stationEntry(g,from))
    const options=railOptions(g.rail).map(o=>o.id)
    assert(options.includes(target))
    assert(!options.includes('TAW')&&!options.includes('KOT'))
    chooseRail(g.rail,target)
    assert(!stationExit(g,from))
    const seen=new Set()
    let saved=false,low=0
    for(let frame=0;frame<4100&&!g.rides;frame++) {
      advance(g,.04)
      const r=g.rail
      if(r.id!=='MKK')continue
      seen.add(r.phase)
      const leg=edgeOf(r)
      if(leg)assert.equal(leg.from==='MKK'?leg.platform:leg.arrival,n)
      if(r.phase==='up'||r.phase==='down') {
        assert(r.paid)
        assert.equal(r.p.x,stations.MKK.x+mkkStairX(n))
        assert.equal(r.p.y,mkkStairHeight(r.p.z))
        low=Math.min(low,r.p.y)
        if(!saved&&r.p.y<-.35) {
          g=decode(encode(g))
          assert.deepEqual(g.rail,r)
          saved=true
        }
      }
      if((r.phase==='gateIn'||r.phase==='gateOut')&&Math.abs(r.p.x-stations.MKK.x)<.4)assert.equal(r.gate,1)
      if((r.phase==='leaving'||r.phase==='boarding')&&Math.abs(r.p.z+5)<.2) {
        assert.equal(r.doors,1)
        assert.equal(r.trainX,stations.MKK.x)
      }
    }
    assert(saved&&low< -1.18)
    for(const phase of from==='MKK-B'?['gateIn','down','waiting','boarding']:['leaving','up','gateOut'])assert(seen.has(phase))
    assert.equal(g.rides,1)
    assert(!g.rail.paid)
    assert(stationExit(g,to))
    assert.equal(distance(g.p,portals[to].point),0)
  }
})

test('MKK · free trips to the river and Hung Hom use B in both directions',()=>{
  const b='旺角東站 B 外'
  for(const [stop,id] of [['城門河畔','SHT'],['紅磡站 D1 外','HUH']]){
    const [out,back]=planDay(mkkB,[stop,b],'few')
    assert(out.includes('@MKK-B')&&out.includes('>'+id))
    assert(back.includes('>MKK')&&back.includes('^MKK-B'))
    const g=startAt(mkkB)
    g.itinerary=out.concat(back)
    for(let i=0;i<14000&&(g.itinerary.length||g.phase!=='foot');i++)advance(g,.08)
    assert.equal(g.error,'')
    assert.equal(g.rides,2)
    assert(distance(g.p,ports.get(b))<.02)
  }
})

test('MKK · the Canton Road tour boards KMB 2, uses two East Rail trips and returns by H1',()=>{
  const g=newGame(), index=routes.findIndex(r=>r.steps.includes('@MKK-B')&&r.steps.includes('>SHT'))
  assert(index>=0)
  assert(beginRoute(g,index,routes[index].steps.length,0))
  const buses=new Set(),stations=[]
  for(let i=0;i<36000&&(g.itinerary.length||g.phase!=='foot');i++){
    advance(g,.08)
    assert(!g.error,g.error)
    if(g.phase==='seated')buses.add(g.line)
    if(g.rail&&g.rail.id!==stations.at(-1))stations.push(g.rail.id)
  }
  assert.deepEqual([...buses],['n2','h1'])
  assert.deepEqual(stations,['MKK','KOT','TAW','SHT','TAW','KOT','MKK','HUH'])
  assert.equal(g.rides,2)
  assert.equal(g.phase,'foot')
  assert(distance(g.p,manley)<.02)
})

test('MKK · the built hall supports the unpaid corridor, open gate and both descending stair lanes',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    const {station}=await import('../src/railModels.ts')
    const stop=station(art,'MKK','旺角東','金鐘',3)
    stop.gate(1)
    scene.add(stop.hall)
  })
  const body=new Box3(new Vector3(-.18,.222,-.18),new Vector3(.18,1.99,.18))
  for(let i=0;i<171;i++)for(const z of [-3.62,0,5.51])clear({x:-22.45+i*.112,z,y:0},body)
  for(let i=0;i<=200;i++)clear({x:-3.4+i*.097,z:0,y:0},body)
  for(const n of [1,3])for(let i=0;i<=49;i++){
    const z=-4.87*i/49
    for(const dx of [-.4,0,.4])clear({x:mkkStairX(n)+dx,z,y:mkkStairHeight(z)},body)
  }
})
