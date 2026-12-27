import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import source from '../../data/blocks/tst-canton-demo/resort-bus.json' with {type:'json'}
import {lines,openTop,title,validRide,vehicleAt,local,waitPoint,gap,frontDoor,dock} from '../src/transit.ts'
import {planWalk,distance} from '../src/network.ts'
import {walkable} from '../src/walk.ts'
import {advance,book,newGame,requestStop,go} from '../src/journey.ts'
import {beginRoute,onward,resumeRoute} from '../src/leisure.ts'
import {available,routes} from '../src/packages.ts'
import {decode,encode} from '../src/save.ts'
import {ports,manley} from '../src/harbourLayout.ts'
import {streamCars} from '../src/flyoverFlow.ts'
import {driveCrossing} from '../src/resortLayout.ts'
import {bbiEast,bbiWest,bbiLifts,bbiBelow} from '../src/lantauBBILayout.ts'
import {resortCalls,resortPoint,sharedHighway} from '../src/resortDriveLayout.ts'
import {resortStops} from '../src/resortDriveService.ts'

const directions=['r8a','r8b']
test('the TD loop has two distinct R8 passenger segments, with a shared lake pole and no shortcut',()=>{
  const atlas=readFileSync(new URL('../../data/blocks/tst-canton-demo/network-index.json',import.meta.url))
  assert.equal(createHash('sha256').update(atlas).digest('hex'),source.source.atlasSha256)
  assert.deepEqual(source.source.td,[8769,1])
  assert.deepEqual(resortStops.map(s=>s.id.split(':').at(-1)),source.stops.map(q=>q.id))
  assert.deepEqual(source.stops.map(q=>q.id),['12351','12356','10240','10239','12356','12351'])
  assert(gap(resortStops[1],resortStops[4])<.001)
  assert(gap(resortStops[0],resortStops[5])>13)
  assert.equal(resortStops[2],lines.a21.stops[2])
  for(const [dir,line]of directions.entries()){
    assert(!openTop(line))
    assert.equal(title(line),'R8')
    const route=lines[line]
    for(let i=0;i<=2;i++){
      const t=route.arrivals[i]-route.offset
      for(let j=0;j<=2;j++)assert.equal(validRide(route,i,j),j>i)
      for(let day=0;day<3;day++){
        const bus=vehicleAt(line,t+day*route.duration+6)
        const pole=route.stops[i]
        assert(bus.parked&&bus.index===i&&bus.speed<.001&&bus.doors===1)
        assert(gap(local(bus,frontDoor,-dock),pole)<.003)
        assert(Math.abs(bus.s-resortCalls[i+3*dir])<.001)
        assert(bus.y===0&&Math.abs(bus.pitch)<.001)
        assert.equal(gap(source.stops[i+3*dir],pole).toFixed(2),["5.07","11.48","0.44","1.22","11.48","20.62"][i+3*dir])
      }
    }
  }
})

test('shared motorway keeps full horizontal or vertical clearance at all joins',()=>{
  for(const line of directions){
    let observations=0
    for(let i=2000;i<9200;i++){
      const t=i*.1,bus=vehicleAt(line,t)
      if(bus.index>=3||bus.s<1270||bus.s>7490)continue
      const a=bus.s<3000?bus.s+4717.8:13750-bus.s
      assert.equal(sharedHighway(bus,line,bus.s),a)
      for(const c of streamCars(t,a)){
        if(Math.abs(c.y-bus.y)>5)continue
        const f=Math.cos(bus.yaw),l=Math.sin(bus.yaw)
        const x=(c.x-bus.x)*f-(c.z-bus.z)*l,z=(c.x-bus.x)*l+(c.z-bus.z)*f
        const s=Math.abs(Math.sin(c.yaw-bus.yaw)),q=Math.abs(Math.cos(c.yaw-bus.yaw))
        const length=c.type>=6?5.48:2.69,width=c.type>=6?1.207:1.025
        const clear=Math.max(Math.abs(x)-6.02-length*q-1.21*s,Math.abs(z)-1.26-length*s-width*q)
        assert(clear>.26,JSON.stringify({t,line,s:bus.s,c}))
        observations++
      }
    }
    assert(observations>3200)
  }
  for(const [from,to] of [[0,2],[3,5]]){
    for(let s=resortCalls[from];s<resortCalls[to];s+=.1){
      const a=resortPoint(s),b=resortPoint(s+.1)
      const d=gap(a,b)
      assert(d>.029&&d<.21,s)
      assert(Math.abs(a.y-b.y)<d*.128,s)
      assert(Math.abs(Math.sin(a.yaw-b.yaw))<.046,s)
    }
  }
})

test('a walking transfer between the two platforms stays below the highway and survives reload',()=>{
  for(const pair of [[waitPoint(bbiEast),waitPoint(bbiWest)],...bbiLifts]){
    for(const [a,b] of [pair,pair.toReversed()]){
      const plan=planWalk(a,b)
      assert.equal(plan.filter(x=>x.link==='ramp'||x.link==='lift').length,pair.length===2&&a.y!==b.y?1:2)
      let g=newGame()
      Object.assign(g.p,a)
      go(g,b)
      let below=0
      for(let i=0;i<1800;i++){
        if(i%39===0)g=decode(encode(g))
        advance(g,.05)
        if(bbiBelow(g.p))below++
        if(g.phase==='foot')break
      }
      assert.equal(g.phase,'foot')
      assert(below>42&&distance(g.p,b)<.01)
    }
  }
})

test('both directions stop at the lake, accept an early bell and resume through a saved connection',()=>{
  for(const dir of directions){
    let g=newGame()
    book(g,dir,0,2,2,'start')
    for(let i=0;i<800&&g.phase!=='seated';i++)advance(g,.05)
    requestStop(g)
    assert.equal(g.to,1)
    for(let i=0;i<5000&&!g.trips;i++)advance(g,.05)
    g=decode(encode(g))
    assert(g.phase==='foot'&&g.trips===1&&onward(g)?.includes('R8'))
    assert(resumeRoute(g))
    for(let i=0;i<6000&&g.trips<2;i++)advance(g,.05)
    assert(g.phase==='foot'&&g.trips===2&&!g.error)
    assert(gap(g.p,lines[dir].stops[2])<8&&walkable(g.p.x,g.p.z,g.p.y))
  }
})

test('a second bus cannot cut across the marked walk to the lake',()=>{
  for(const line of directions)for(const [a,b] of [driveCrossing,driveCrossing.toReversed()]){
    const route=lines[line],arrival=route.arrivals[1]-route.offset
    for(let j=-26;j<=38;j+=2){
      let g=newGame()
      Object.assign(g.p,a)
      g.clock=arrival+j
      go(g,b)
      assert(g.waypoints.some(p=>p.link==='signal'))
      let wasCrossing=false
      for(let i=0;i<440;i++){
        if(i===32)g=decode(encode(g))
        advance(g,.05)
        if(g.phase==='crossing'){
          wasCrossing=true
          const bus=vehicleAt(line,g.clock)
          const dx=bus.x-g.p.x,dz=bus.z-g.p.z,c=Math.cos(bus.yaw),s=Math.sin(bus.yaw)
          assert(Math.abs(dx*c-dz*s)>6.47||Math.abs(dx*s+dz*c)>1.65)
        }
        if(g.phase==='foot')break
      }
      assert(wasCrossing&&g.phase==='foot'&&distance(g.p,b)<.01)
    }
  }
})

test('six R8 journeys with airport, resort, Mong Kok, West Kowloon and Wan Chai transfers',()=>{
  for(let i=50;i<56;i++){
    let g=newGame()
    if(!available(g,i))Object.assign(g.p,routes[i].start)
    assert(beginRoute(g,i,routes[i].steps.length,0))
    const buses=new Set()
    for(let j=0;j<61000;j++){
      if(j%300===0)g=decode(encode(g))
      advance(g,.05)
      assert(!g.error,g.error)
      if(g.phase==='seated')buses.add(g.line)
      if(!g.rail&&['approach','foot'].includes(g.phase))assert(walkable(g.p.x,g.p.z,g.p.y))
      if(g.phase==='foot'&&!g.itinerary.length)break
    }
    assert.equal(g.phase,'foot')
    // Route 54 departs at 07:00, before the lake opens.
    if(i===54)assert(g.hour<9)
    const end=ports.get(i===54?'迪欣湖活動中心入口':routes[i].steps.at(-1))
    assert(distance(g.p,end)<.02)
    if(i<53)assert(buses.has('a21')&&gap(manley,g.p)<.02)
    if(i===50)assert.deepEqual([...buses],['a21','r8b','h2'])
    if(i===51)assert.deepEqual([...buses],['r8a','a21'])
  }
})

test('single journeys support a same-pole A21 transfer and a choice of two westbound destinations',async()=>{
  const {onwardBus}=await import('../src/packages.ts')
  for(const [line,i,option,goal,trips] of [
    ['a21',2,'lake','迪欣湖',2],['a21',2,'resort',null,2],
    ['r8a',2,'kowloon','銀行中心廣場',2],['r8a',1,'garden','迪欣湖',1],['r8b',2,'station','迪士尼站 A',1]
  ]){
    let g=newGame()
    book(g,line,0,i,3,'start')
    g.itinerary=[...onwardBus[option]]
    for(let j=0;j<42000;j++){
      if(j%301===0)g=decode(encode(g))
      advance(g,.05)
      assert(!g.error,g.error)
      if(g.phase==='foot'&&!g.itinerary.length)break
    }
    assert.equal(g.trips,trips)
    if(goal)assert(distance(g.p,ports.get(goal))<.02)
    else assert(gap(g.p,resortStops[5])<7)
  }
})
