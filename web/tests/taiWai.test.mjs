import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Box3, Vector3 } from 'three'
import { roadClearance } from './road-clearance.mjs'
import { cameraClearance } from './camera-clearance.mjs'
import { taiPaths,taiRamps,taiPorts,taiCrossings,taiWalkable } from '../src/taiWaiLayout.ts'
import { shaTinPark } from '../src/shaTinLayout.ts'
import { riverUV } from '../src/shaRiverLayout.ts'
import { nextYaw } from '../src/islandNetwork.ts'
import { advance,go,newGame } from '../src/journey.ts'
import { gap } from '../src/road.ts'
import { planWalk } from '../src/network.ts'
import { decode,encode } from '../src/save.ts'
import { routes } from '../src/packages.ts'
import { places } from '../src/dayRoute.ts'

const stops=taiPorts.map(([,p])=>p),end=stops.at(-1)
const path=taiPaths.flat()
const mix=(a,b,t)=>({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),z:a.z+t*(b.z-a.z)})
test('The signed subway joins two exact survey nodes and avoids the timed park gate',()=>{
  const survey=JSON.parse(readFileSync(new URL('../../data/blocks/tst-canton-demo/taiwai-walk.json',import.meta.url)))
  const {legs,metres,gapToExitA,uvh}=survey
  assert.equal(legs.length,64)
  assert.equal(legs[23].id,-150031089)
  assert(legs.every(({span},i)=>!i||span[0]===legs[i-1].span[1]))
  assert(metres>1887&&metres<1888&&gapToExitA<2.1)
  assert.deepEqual(legs[23].span.map(i=>uvh[i].slice(0,2)),[[120.68,227.02],[110.72,239.52]])
  const tour=routes.find(r=>r.title==='沙田公園 → 大涌橋 → 大圍')
  assert.deepEqual(tour.steps.slice(-6),taiPorts.map(([name])=>name))
  assert(taiPorts.every(([name])=>places.includes(name)))
})

test('Sha Tin Park to Tai Wai A and back keeps seven grades, three crossings and saves on both sides',()=>{
  const g=newGame()
  Object.assign(g.p,shaTinPark)
  for(const target of [end,shaTinPark]){
    go(g,target)
    assert.equal(g.waypoints.filter(q=>q.link==='ramp').length,7)
    assert.equal(g.waypoints.filter(q=>q.link==='signal').length,3)
    const saved=new Set()
    for(let i=0;i<7800&&g.phase!=='foot';i++){
      const before={...g.p}
      advance(g,.05)
      assert(Math.hypot(gap(before,g.p),before.y-g.p.y)<.18)
      if(!saved.has(g.phase)&&['ramp','signal','crossing'].includes(g.phase)||g.p.y===-2.1&&!saved.has('subway')){
        saved.add(g.p.y===-2.1?'subway':g.phase)
        const restored=decode(encode(g))
        assert(restored)
        Object.assign(g,restored)
      }
    }
    assert(saved.has('subway')&&saved.has('ramp')&&saved.has('crossing'))
    assert(g.phase==='foot'&&gap(g.p,target)<.001&&!g.error)
  }
  for(const [a,b] of [...taiRamps,...taiCrossings]){
    const p=mix(a,b,.5)
    assert(!taiWalkable(p.x,p.z,p.y))
  }
  for(const row of taiPaths)for(const {x,y,z} of row)assert(taiWalkable(x,z,y))
  const tunnel=mix(taiPaths[2][0],taiPaths[2][1],.5)
  assert.deepEqual(planWalk({...tunnel,y:.22},end),[])
})

async function create(scene,art){
  const {taiWai}=await import('../src/taiWai.ts')
  const {shaTin}=await import('../src/shaTin.ts')
  const a=taiWai(scene,art),b=shaTin(scene,art)
  return (p,yaw)=>{
    a(p,yaw,5,12,false,1,0)
    b(p,yaw)
  }
}
const skip=o=>/satchel|double scull|cycleway/.test(o.name)||o.isMesh&&!o.isInstancedMesh

test('Both side-view turns, underpass and gate leave the white hat visible',async()=>{
  const inspect=await cameraClearance(create,{skip})
  const blocked=inspect([path],nextYaw,{stride:.86})
  if(blocked.length)console.log(blocked.map(a=>[a.edge,a.name,riverUV(a.p),riverUV(a.hit)]))
  assert.equal(blocked.length,0)
})

test('The two staircases, subway and kerbs support a continuous walk',async()=>{
  const check=await roadClearance(create,o=>!o.isInstancedMesh||!/^Tai Wai ·|^Sha Tin · (eleven|riverside|lamp|globe)/.test(o.parent.name)||skip(o.parent))
  const body=new Box3(new Vector3(-.225,.156,-.21),new Vector3(.225,1.76,.21))
  const fail=[]
  path.slice(1).forEach((b,i)=>{
    const a=path[i],n=Math.ceil(gap(a,b)/.42)
    const yaw=Math.atan2(a.z-b.z,b.x-a.x),grade=Math.atan2(b.y-a.y,gap(a,b))
    for(let j=0;j<=n;j++){
      const p=mix(a,b,j/n)
      try{check({...p,yaw},body,grade)}catch(e){fail.push([i,riverUV(p),e.message]);break}
    }
  })
  if(fail.length)console.log(JSON.stringify(fail))
  assert.equal(fail.length,0)
})

test('Upstream activities follow time and rain without moving visitors to another road',async()=>{
  const {upstreamDay,galleryVisit,courtPair,homebound,upstreamRun}=await import('../src/taiWaiLife.ts')
  assert(upstreamDay(7,2,false).run)
  assert(!upstreamDay(7,2,true).run)
  assert(!upstreamDay(14,1,false).visit&&upstreamDay(14,2,false).visit)
  assert(upstreamDay(17,2,false).court&&!upstreamDay(17,2,true).court)
  assert(upstreamDay(19,2,true).return&&!upstreamDay(2,2,true).return)
  for(const i of [0,1]){
    assert(upstreamRun(19,i)&&courtPair(14,i)&&homebound(3,i))
    assert.deepEqual(galleryVisit(16,i,false),galleryVisit(16,i,true))
    assert.notDeepEqual(galleryVisit(25,i,false),galleryVisit(25,i,true))
  }
})
