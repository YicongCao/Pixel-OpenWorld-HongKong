import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { gap } from '../src/road.ts'
import {lines,vehicleAt} from '../src/transit.ts'
import { planWalk } from '../src/network.ts'
import { disA, disHub, disWalk, disLake, resortWalkable, resortYaw,
  resortPaths, resortRamps, tunnelWalk } from '../src/resortLayout.ts'
import { roadClearance } from './road-clearance.mjs'

let visit
const walkers=[]
const clear=await roadClearance(async(scene,art)=>{
  const { resort }=await import('../src/resort.ts')
  visit=resort(scene,art)
  walkers.push(...scene.children[0].children.filter(o=>o.name.startsWith('Island · people')))
  visit(disA,resortYaw(disA),0,12,false,5)
},mesh=>{
  for(let p=mesh.parent;p;p=p.parent)if(walkers.includes(p))return true
  return false
})

test('public station, interchange, promenade and lake join only at ramp endpoints',()=>{
  const ports=[disA,disHub,disWalk,disLake]
  for(const a of ports)for(const b of ports)if(a!==b){
    const path=planWalk(a,b)
    assert(path.length)
    assert.equal(path.filter(p=>p.link==='ramp').length,+(a===disLake||b===disLake)*2)
    assert(gap(path.at(-1),b)<.001)
  }
  for(const {x,z,y} of tunnelWalk){
    assert(y<0&&resortWalkable(x,z,y))
    assert(!resortWalkable(x,z))
  }
})

const body=(r,bottom,top)=>new Box3(new Vector3(-r,bottom,-r),new Vector3(r,top,r))
const pedestrian=body(.22,.087,1.94),slope=body(.22,.16,1.94)
for(const [name,lines] of [['station and hub',[...resortPaths.slice(0,6),...resortPaths.slice(11)]],
  ['lake and tunnel',[...resortPaths.slice(6,11),...resortRamps]]]){
  test(name+' walking lanes have physical support and headroom',()=>{
    for(const path of lines)for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],d=gap(a,b),n=Math.ceil(d/.207)
      const rise=b.y-a.y
      for(let j=0;j<=n;j++)for(const lane of rise?[0]:[-1,0,1]){
        const edge=lane*(a.y<0?Math.min(1.09,.14+.35*Math.min(j,n-j)*d/n):1.09)
        const x=a.x+(b.x-a.x)*j/n+(a.z-b.z)*edge/d
        const z=a.z+(b.z-a.z)*j/n+(b.x-a.x)*edge/d,y=a.y+rise*j/n
        if(!rise||j===0||j===n)assert(resortWalkable(x,z,y),'outside '+[x,y,z])
        clear({x,y,z},(rise||y<0)?slope:pedestrian)
      }
    }
  })
}

test('weekend visitors return in the evening, with clearance for open umbrellas',()=>{
  const sunny=(p,day,hour)=>visit(p,resortYaw(p),8,hour,false,day)
  assert(sunny(disA,5,10)>sunny(disA,2,10))
  assert(sunny(disA,5,18)>sunny(disA,5,23.9))
  const canopy=body(.584,1.75,2.117),stride=body(.166,.241,1.891)
  let count=0
  for(const root of walkers)for(let step=0;step<88;step++){
    visit(root.position,resortYaw(root.position),step*1.18,13,true,6)
    for(const obj of root.children){
      if(!obj.visible||obj.material?.transparent)continue
      const pos=obj.position.clone().add(root.position)
      if(obj.name==='umbrella'){
        clear(pos,canopy)
        count++
      }else{
        pos.y-=obj.scale.y/2+.015
        clear(pos,stride)
      }
    }
  }
  assert(count>400)
})

test('the wizard stays visible inside the cutaways and along the public promenades',async()=>{
  const {cameraClearance}=await import('./camera-clearance.mjs')
  const cast=await cameraClearance(async(scene,art)=>{
    const {resort}=await import('../src/resort.ts')
    const render=resort(scene,art)
    return (p,yaw)=>render(p,yaw,9,14,false,5)
  },{skip:obj=>obj.name.includes(' · people · ')})
  for(const [distance,rise] of [[30,2.65],[22,1.62],[38,3]])for(const orbit of [0,-Math.PI/9,Math.PI/9]){
    const hits=cast([...resortPaths,...resortRamps],resortYaw,{stride:.596,distance,rise,orbit})
    assert.equal(hits.length,0,JSON.stringify({distance,orbit,first:hits[0]}))
  }
})

test('walkable shoulders and end caps keep clear of gates, rails, fountain and level changes',()=>{
  for(const path of resortPaths)for(const p of path){
    const {y}=p
    for(const r of [.4,.8,1.11,1.419,1.793,4.088])for(let j=0;j<24;j++) {
      const a=j*Math.PI/12,x=p.x+r*Math.cos(a),z=p.z+r*Math.sin(a)
      if(resortWalkable(x,z,y))clear({x,y,z},y<0?slope:pedestrian)
    }
  }
})

test('the covered bus queue empties through the opening before the next group arrives',()=>{
  const queue=walkers.find(o=>o.name.endsWith('R8 boarding'))
  const prev=new Map()
  let boarded=0,peak=0
  const arrival=lines.r8a.arrivals[0]-lines.r8a.offset
  for(let t=arrival-29;t<arrival+16;t+=.14){
    visit(disHub,resortYaw(disHub),t,14,false,6)
    let visible=0
    for(const o of queue.children){
      if(o.material.transparent)continue
      const a=prev.get(o)
      if(o.visible){
        if(a)assert(gap(a,o.position)<.23)
        prev.set(o,o.position.clone())
        visible++
      }else if(a){
        const bus=vehicleAt('r8a',t)
        assert(bus.parked&&bus.index===0&&bus.doors>.99)
        assert(Math.hypot(a.x,a.z)<.31)
        boarded++
        prev.delete(o)
      }
    }
    peak=Math.max(peak,visible)
  }
  assert.equal(peak,8)
  assert.equal(boarded,peak)
})
