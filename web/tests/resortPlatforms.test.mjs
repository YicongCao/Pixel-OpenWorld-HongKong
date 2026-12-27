import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {roadClearance} from './road-clearance.mjs'
import {cameraClearance} from './camera-clearance.mjs'
import {shuttleFootways} from '../src/resortDriveWalk.ts'
import {driveCrossing,resortYaw} from '../src/resortLayout.ts'
import {walkable} from '../src/walk.ts'
import {gap,local} from '../src/road.ts'
import {resortStops} from '../src/resortDriveService.ts'

const skip=o=>{for(let p=o;p;p=p.parent)if(p.name.includes(' · people · '))return true;return false}
const platforms=[...shuttleFootways,driveCrossing]
const scene=async(root,art)=>{
  const {resort}=await import('../src/resort.ts')
  const render=resort(root,art)
  return (p,yaw)=>render(p,yaw,98,14,false,5)
}
test('Disneyland and the lake keep continuous pavement from the bus to the path',async()=>{
  const clear=await roadClearance(scene,skip)
  const body=new Box3(new Vector3(-.18,.086,-.18),new Vector3(.18,1.923,.18))
  for(const path of platforms)for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],n=Math.ceil(gap(a,b)/.133)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
      if(path!==driveCrossing)assert(walkable(x,z,.22))
      clear({x,z,y:.22},body)
    }
  }
  for(const index of [0,1,5]){
    const x=index===5?-4.35:0
    for(let i=0;i<=11;i++){
      const p={...local(resortStops[index],x,-.281-i*.142),y:.22}
      clear(p,body)
      if(index===5)assert(walkable(p.x,p.z,p.y))
    }
  }
})
test('platform signs, canopy edges and carriageways keep the standing passenger in view',async()=>{
  const cast=await cameraClearance(scene,{skip})
  const blocked=[]
  for(const [distance,rise] of [[30,2.65],[22,1.62],[38,3]])for(const orbit of [0,-Math.PI/9,Math.PI/9]){
    const hits=cast(platforms,resortYaw,{stride:.482,distance,rise,orbit})
    const names=new Set()
    for(const h of hits)if(!names.has(h.name)){
      blocked.push([distance,orbit.toFixed(2),h.name,h.path,h.edge,h.p.x.toFixed(1),h.p.z.toFixed(1),h.hit])
      names.add(h.name)
    }
  }
  assert(!blocked.length,JSON.stringify(blocked))
})
test('waiting cameras line up with the actual boarding direction on both kerbs',async()=>{
  const cast=await cameraClearance(scene,{skip})
  for(const i of [0,1,4]){
    const q=resortStops[i],p={...local(q,0,-1.8),y:.22}
    for(const [distance,rise] of [[30,2.65],[22,1.62],[38,3]])for(const orbit of [0,-Math.PI/9,Math.PI/9]){
      const hits=cast([[p]],()=>q.yaw,{distance,rise,orbit})
      assert.equal(hits.length,0,JSON.stringify(hits.slice(0,1)))
    }
  }
})
