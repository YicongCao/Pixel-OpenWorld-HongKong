import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {flightCalls,flightPavements,flightStops,flight} from '../src/flyoverService.ts'
import {cutCover,streetSection} from '../src/flyoverSection.ts'
import {streamCars} from '../src/flyoverFlow.ts'
import {railStart,railEnd,coastalCars,coastRail,lineMotion} from '../src/flyoverRailLayout.ts'
import {airportMotion,feederTime} from '../src/airportTraffic.ts'
import {airBus,airLocal} from '../src/airportLayout.ts'
import {vehicleAt,validRide,lines,local,gap,frontDoor,middleDoor,dock,waitPoint} from '../src/transit.ts'
import {walkable} from '../src/walk.ts'
import {distance,planWalk} from '../src/network.ts'
import {advance,book,newGame,requestStop} from '../src/journey.ts'
import {decode,encode} from '../src/save.ts'
import {beginRoute,onward,resumeRoute} from '../src/leisure.ts'
import {available,routes} from '../src/packages.ts'
import {manley} from '../src/harbourLayout.ts'
import {build} from './road-clearance.mjs'
import shore from '../../data/blocks/tst-canton-demo/lantau-shore.json' with {type:'json'}
import data from '../../data/blocks/tst-canton-demo/airport-bus.json' with {type:'json'}

test('airport alignment, coastal plate and the eight pole ids keep their individual references',()=>{
  const file=readFileSync(new URL('../../data/blocks/tst-canton-demo/airport-bus.json',import.meta.url))
  assert.equal(shore.source.routeSha256,createHash('sha256').update(file).digest('hex'))
  assert.equal(shore.source.osmSha256,data.source.osmSha256)
  assert.equal(data.source.relation,10791708)
  assert.deepEqual(data.source.td,[1673,2])
  assert.deepEqual(data.stops.map(s=>+s.id),[929,13345,10240,12353,10358,4105,9071,7036])
  assert(shore.peaks.length>=20&&data.spans.length>240)
  assert.equal(validRide(flight,0,7),true)
  assert(!validRide(flight,7,0)&&!validRide(flight,1,1)&&!validRide(flight,0,8))
  for(const [i,stop] of flightStops.entries()){
    const v=vehicleAt('a21',flight.arrivals[i]+4)
    assert(v.parked&&v.speed===0&&v.doors===1&&v.y===0&&v.index===i)
    assert(gap(local(v,frontDoor,-dock),stop)<.001)
    if(!i){
      assert(gap(waitPoint(stop),airBus)<4)
      assert(Math.abs(gap(stop,data.stops[i])-32.43)<.05)
    }else assert(gap(stop,data.stops[i])<10)
    const curb=local(v,middleDoor,-dock-2.8)
    assert(walkable(curb.x,curb.z))
    assert(planWalk(curb,waitPoint(stop)).length)
    for(const p of flightPavements[i])assert(walkable(p.x,p.z))
    if(i>0&&i<6)assert(Math.abs(streetSection(flightCalls[i]).left+dock)<.001)
  }
})

test('A11 has its own window and the A21 climbs both flyovers without a jump',()=>{
  let last=vehicleAt('a21',0),max=0
  for(let n=1;n<=Math.floor(flight.arrivals[7]*40);n++){
    const t=n/40,coach=vehicleAt('a21',t)
    assert(coach.s>=last.s-1e-5)
    assert(coach.speed<22.15&&coach.speed>=0)
    assert(Math.abs(coach.y-last.y)<.08)
    assert(Math.abs(coach.speed-last.speed)<.048)
    const d=coach.yaw-last.yaw
    assert(Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<.021)
    if(coach.s<214){
      const other=airportMotion(feederTime(t)),{u,v}=airLocal(coach)
      assert(Math.hypot(u-other.busX,v-other.busZ)>13)
    }
    max=Math.max(max,coach.y)
    last=coach
  }
  assert.equal(max,31)
  assert(flight.arrivals.at(-1)+20<lines.h2.duration)
})

test('motorway traffic leaves the passenger vehicle its full space through merges and stops',()=>{
  for(let i=0;i<flight.arrivals.at(-1)*10;i++){
    const t=i*.1,coach=vehicleAt('a21',t)
    if(coach.s<1710)continue
    for(const c of streamCars(t,coach.s)){
      if(Math.abs(c.s-coach.s)>20)continue
      const f=Math.cos(coach.yaw),l=Math.sin(coach.yaw)
      const x=(c.x-coach.x)*f-(c.z-coach.z)*l,z=(c.x-coach.x)*l+(c.z-coach.z)*f
      const s=Math.abs(Math.sin(c.yaw-coach.yaw)),q=Math.abs(Math.cos(c.yaw-coach.yaw))
      const length=c.type>=6?5.48:2.69,width=c.type>=6?1.207:1.025
      const clear=Math.max(Math.abs(x)-6.02-length*q-1.21*s,Math.abs(z)-1.26-length*s-width*q)
      assert(clear>.26,JSON.stringify({t,clear,c}))
    }
  }
})

test('the glass-side express comes abreast, preserves couplings and bypasses Sunny Bay',()=>{
  const stopped=new Set()
  let passing=0
  assert(gap(coastRail(6089),{x:-2670.85,z:6152.25})<2.2)
  for(const direction of [-1,1])for(let i=0;i<3800;i++){
    const t=i*.16,{s,express}=lineMotion(t,direction)
    if(s===6089&&!express)stopped.add(direction)
    const train=coastalCars(t,direction)
    if(express&&direction===1&&Math.abs(vehicleAt('a21',t).s-s)<18)passing++
    for(let j=1;j<train.length;j++){
      const a=train[j-1],b=train[j]
      if([a,b].some(c=>c.s<railStart+22||c.s>railEnd-22))continue
      assert(Math.abs(gap(a,b)-10.61)<.045)
    }
  }
  assert.equal(stopped.size,2)
  assert(passing>=10)
})

test('rain travels above the high deck and switches off inside the bore',async()=>{
  const g=newGame()
  g.line='a21';g.phase='seated';g.rain=true;g.rainAmount=1
  let update
  const root=await build(async(scene)=>{
    const {rainField}=await import('../src/weather.ts')
    update=rainField(scene)
  })
  const layer=root.getObjectByName('Rain · falling')
  for(const s of [8320,9890,10410,10600]){
    const bus={...streetSection(s),s}
    g.p={...g.p,x:bus.x,z:bus.z,y:bus.y+2.9}
    update(g,bus)
    assert.equal(layer.visible,cutCover(s)<1)
    assert.equal(layer.position.y,bus.y)
  }
})

test('ringing early works at every intermediate pole, including after reload and reboarding',()=>{
  for(let i=1;i<7;i++){
    let g=newGame()
    book(g,'a21',i-1,7,i%4,'start')
    while(g.phase!=='seated'&&g.trips===0)advance(g,.05)
    requestStop(g)
    assert.equal(g.to,i)
    for(let n=0;!g.trips&&n<13000;n++)advance(g,.05)
    g=decode(encode(g))
    assert(g.trips===1&&g.phase==='foot'&&onward(g)?.includes('A21'))
    assert(resumeRoute(g))
    for(let n=0;g.trips<2&&n<33000;n++)advance(g,.05)
    assert.equal(g.trips,2)
    assert(distance(g.p,flightStops[7])<9&&g.phase==='foot'&&!g.error)
  }
})

test('six new interchanges, including the long Disneyland itinerary, return with all legs intact',()=>{
  for(const i of [44,45,46,47,48,49]){
    let g=newGame()
    if(!available(g,i))Object.assign(g.p,routes[i].start)
    assert(beginRoute(g,i,routes[i].steps.length,0))
    const legs=new Set()
    for(let n=0;n<100000;n++){
      if(n%300===0)g=decode(encode(g))
      advance(g,.05)
      assert(!g.error,g.error)
      if(g.phase==='seated')legs.add(g.line)
      if(!g.rail&&['foot','approach'].includes(g.phase))assert(walkable(g.p.x,g.p.z,g.p.y))
      if(g.phase==='foot'&&!g.itinerary.length)break
    }
    assert(legs.has('a21')&&distance(g.p,manley)<.02&&g.phase==='foot')
    if(i===46)assert.deepEqual([g.trips,g.rides],[1,6])
  }
})
