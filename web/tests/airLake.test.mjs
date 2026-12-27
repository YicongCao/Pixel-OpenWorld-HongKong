import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { roadClearance } from './road-clearance.mjs'
import { alighter,meetArrival } from '../src/airLakeFlow.ts'
import { beyondGate,entryName,hireOpen,lakeOpen } from '../src/airLakeAccess.ts'
import { airPoint,airportAxis,airportYaw,meetB,meetWalk,airShelter,airBus,airKerb } from '../src/airportLayout.ts'
import { lakeEntry,lakeGrove,disLake,resortYaw,tunnelWalk } from '../src/resortLayout.ts'
import { r8a,r8b } from '../src/resortDriveService.ts'
import { frontDoor,middleDoor,local,gap } from '../src/road.ts'
import { bbiLifts } from '../src/lantauBBILayout.ts'
import { advance,go,newGame } from '../src/journey.ts'
import { leaveDay,startDay } from '../src/dayPlanner.ts'
import { setHour } from '../src/day.ts'
import { planWalk,distance } from '../src/network.ts'
import { decode,encode } from '../src/save.ts'
import { walk,walkable } from '../src/walk.ts'
import { beginRoute } from '../src/leisure.ts'
import { routes } from '../src/packages.ts'

const box=(x,z,b,t)=>new Box3(new Vector3(-x,b,-z),new Vector3(x,t,z))
test('Arrivals B: same bag from the reception barrier down both GTC slopes to the bus platform',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    const {airport}=await import('../src/airport.ts')
    airport(scene,art)(meetB,airportYaw(meetB))
    scene.getObjectByName('AIR · travellers').removeFromParent()
    for(const name of ['A21','A11','taxi','electric van'])
      for(const o of scene.getObjectsByProperty('name','AIR · '+name))o.parent.removeFromParent()
    scene.position.y=-7.4
  })
  assert(meetWalk.every(p=>airShelter(p)===1)&&airShelter(airBus)===0&&airShelter(airKerb)===0)
  const body=box(.212,.212,.118,1.78),bag=box(.241,.191,.099,1.06)
  for(let i=0;i<=1870;i++){
    const p=meetArrival(i/10),prev=i&&meetArrival((i-1)/10)
    if(i)assert(distance(p,prev)<.16&&Math.hypot(p.bagX-prev.bagX,p.bagZ-prev.bagZ)<.18)
    clear({...airPoint(p.x,p.z,p.y-7.4),yaw:airportAxis.yaw},body)
    clear({...airPoint(p.bagX,p.bagZ,p.y-7.387),yaw:airportAxis.yaw},bag)
  }
  // Shoulders of the arrival loop stay clear of the kiosk and railings.
  const hat=box(.237,.237,.101,1.932)
  for(const [i,b] of meetWalk.slice(1).entries()){
    const a=meetWalk[i],d=gap(a,b)
    for(let j=0;j<=d;j+=.21)for(const side of [-1.41,1.41]){
      const x=a.x+((b.x-a.x)*j+(a.z-b.z)*side)/d,z=a.z+((b.z-a.z)*j+(b.x-a.x)*side)/d
      assert(walkable(x,z,b.y))
      clear({x,y:b.y-7.4,z,yaw:airportAxis.yaw},hat)
    }
  }
  assert.equal(meetArrival(187).y,.22)
  assert.equal(meetArrival(191),undefined)
})

test('R8: both alighting groups join the outdoor path in step with the actual coach',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    const {resort}=await import('../src/resort.ts')
    resort(scene,art)(lakeEntry,resortYaw(lakeEntry),0,12,true,1)
  },mesh=>{
    for(let p=mesh.parent;p;p=p.parent)if(p.name.startsWith('Island · people'))return true
    return false
  })
  const body=box(.218,.218,.106,1.74),shade=box(.475,.475,1.87,2.48)
  for(const bus of [r8a,r8b])for(const i of [0,1]){
    const t=bus.arrivals[1]-bus.offset+bus.duration+(i?.69:1.55)+2.96+(7-.71)/1.44
    let last=local(bus.stops[1],middleDoor-frontDoor-7,-2.37)
    for(let j=0;j<1160;j++){
      const p=alighter(t+.001+j/10,i)
      if(!p)break
      assert(gap(last,p)<.146&&walkable(p.x,p.z,.22),JSON.stringify(p))
      clear(p,body)
      if(p.dist>21)clear(p,shade)
      last=p
    }
    assert(gap(last,lakeGrove)<.16)
  }
})

const at=(p,h)=>{
  const g=newGame()
  Object.assign(g.p,p)
  setHour(g,h)
  return g
}
function finish(g,max=1800){
  for(let j=0;j<max;j++){
    advance(g,.05)
    assert(!g.error,g.error)
    if(g.phase==='foot'&&!g.itinerary.length)return
  }
  assert.fail('interrupted at '+JSON.stringify(g.p))
}

test('the garden closes, the public approach, exit and Magic Road subway stay open',()=>{
  assert(!lakeOpen(8.999)&&lakeOpen(9)&&lakeOpen(18.999)&&!lakeOpen(19))
  assert(!hireOpen(9,false)&&hireOpen(10,false)&&!hireOpen(10,true)&&!hireOpen(17,false))
  const p=at(lakeEntry,7).p,dx=disLake.x-p.x,dz=disLake.z-p.z
  for(let i=0;i<80;i++)walk(p,dx,dz,true,.05,7)
  assert(!beyondGate(p.x,p.z)&&gap(p,lakeEntry)>3)
  for(let i=0;i<40;i++)walk(p,dx,dz,true,.05,9)
  assert(beyondGate(p.x,p.z))
  for(let i=0;i<40;i++)walk(p,-dx,-dz,true,.05,21)
  assert(!beyondGate(p.x,p.z))
  for(const end of [lakeGrove,tunnelWalk[1]]){
    const g=at(disLake,21)
    go(g,end);finish(g)
    assert(distance(g.p,end)<.01)
    go(g,disLake);finish(g)
    assert(distance(g.p,lakeEntry)<.01)
  }
  // Old walking ticket already heading for the interior when 19:00 strikes.
  const old=at(lakeEntry,18.99975)
  go(old,disLake,false,'迪欣湖')
  advance(old,.2)
  const g=decode(encode(old));finish(g)
  assert(distance(g.p,lakeEntry)<.01)
  // Original shuttle itinerary remains playable on both sides of closing time.
  for(const when of [0,1,4]){
    const route=routes[54],g=at(route.start,12)
    assert(beginRoute(g,54,route.steps.length,when))
    finish(g,5000)
    assert(distance(g.p,when===1?disLake:lakeEntry)<.01)
  }
})

test('a saved T1 → A21 → BBI underpass → R8 journey resolves at the actual gate time',()=>{
  const steps=['T1 抵港大堂','機場巴士總站','迪欣湖','迪欣路林蔭徑']
  for(const h of [14,23.95]){
    let g=at(meetB,h)
    assert(startDay(g,steps,'few'))
    const modes=new Set()
    let below=false,rises=0
    for(let i=0;i<22000&&!g.plan.paused;i++){
      const before=g.phase,last={...g.p}
      advance(g,.05)
      if(g.phase!==before&&g.phase==='ramp')rises++
      if(g.phase!==before||i%277===0)g=decode(encode(g))
      assert(!g.error,g.error)
      if(g.phase==='seated')modes.add(g.line)
      if(g.phase==='approach'||g.phase==='foot'){
        assert(walkable(g.p.x,g.p.z,g.p.y))
        if(g.trips===1&&g.p.y< -4)below=true
      }
      if(!['seated','boarding','leaving'].includes(g.phase))assert(distance(last,g.p)<.2)
    }
    assert.deepEqual([...modes],['a21','r8b'])
    assert(below&&rises===4&&g.trips===2)
    assert.equal(g.day,h===14?0:1)
    const visited=steps.slice()
    if(g.day)visited[2]=entryName
    assert.deepEqual(g.plan.visited,visited)
    assert(distance(g.p,lakeGrove)<.01)
  }
})

test('a detour in the BBI underpass rejoins R8 without restarting A21',()=>{
  let g=at(meetB,11)
  assert(startDay(g,['迪欣湖'],'deck'))
  for(let i=0;i<18000&&!(g.phase==='approach'&&g.p.y< -4);i++)advance(g,.05)
  assert(g.trips===1&&g.p.y< -4)
  leaveDay(g)
  assert(g.phase==='foot'&&g.plan.paused)
  g=decode(encode(g))
  const q=g.plan.breakAt
  go(g,bbiLifts[0][1]);finish(g)
  assert(distance(g.p,q)>4&&g.p.y< -4)
  const steps=planWalk(q,lakeEntry)
  assert(!steps.length) // no walking link across the open motorway
  assert(startDay(g,g.plan.remaining,'deck',-1,true))
  assert(!g.itinerary.some(s=>s.startsWith('!a21')))
  finish(g,8500)
  assert(g.trips===2&&distance(g.p,disLake)<.01)
})
