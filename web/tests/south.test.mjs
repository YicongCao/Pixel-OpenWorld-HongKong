import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { roadClearance } from './road-clearance.mjs'
import { coach, gap, h3, h4, local, waitPoint } from '../src/transit.ts'
import { southPorts, southStops, southPaths, southRamps, southWalkable, southCrossings,
  southYaw, platforms, ocpA } from '../src/southLayout.ts'

let daily
const walkers=[]
const clear=await roadClearance(async (scene,art)=>{
  const { south }=await import('../src/south.ts')
  const { oceanStation }=await import('../src/oceanStation.ts')
  daily=south(scene,art)
  walkers.push(...scene.children[0].children.filter(o=>o.name.startsWith('Island · people')))
  oceanStation(scene,art)
  daily(5,13,false,0,0,5,ocpA)
},mesh=>{
  for(let p=mesh.parent;p;p=p.parent)if(p.name.includes(' · people · '))return true
  return false
})
const pedestrian=new Box3(new Vector3(-.22,.104,-.22),new Vector3(.22,1.94,.22))
const stairs=new Box3(new Vector3(-.18,.245,-.18),new Vector3(.18,1.94,.18))
const bus=new Box3(new Vector3(-6,.137,-1.29),new Vector3(6,4.62,1.29))

for(const line of [h3,h4])test(line.code+' clears both headlands and the terminal turns',()=>{
  let last=coach(line,0),hill=0
  for(let t=0;t<line.duration;t+=.079){
    const p=coach(line,t)
    hill=Math.max(hill,p.y)
    if(p.parked)assert.equal(p.y,0)
    if(p.speed>2){
      const d=p.yaw-last.yaw
      assert(gap(p,last)>=12*Math.abs(Math.atan2(Math.sin(d),Math.cos(d))))
    }
    assert(Math.abs(p.pitch)<.08)
    clear(p,bus,p.pitch)
    last=p
  }
  assert(hill>13)
})

test('shared poles, boarding doors, passenger paths and level connections',()=>{
  assert.deepEqual(h3.stops.filter(p=>h4.stops.includes(p)),[h4.stops[4],h4.stops[1],h4.stops[0]])
  assert.equal(southStops.length,9)
  for(const [j,stop] of southStops.entries()){
    assert(platforms[j].some(p=>gap(p,waitPoint(stop))<.001))
    for(let i=-34;i<=30;i+=.2)for(const v of [-3.1,-1.8,-.77]){
      const p=local(stop,i,v)
      if(v===-.77&&Math.abs(i-1.6)<.8)continue
      assert(southWalkable(p.x,p.z))
      clear(p,pedestrian)
    }
    for(const i of [0,-4.35])for(const v of [-.4,-.56,-1.1]){
      const p=local(stop,i,v)
      assert(southWalkable(p.x,p.z))
      clear(p,pedestrian)
    }
  }
  for(const [a,b] of southCrossings)for(const p of [a,b])assert(southPaths.some(line=>line.includes(p)))
  assert(southPaths.some(line=>line.includes(ocpA)))
  assert(!southWalkable(southPorts[2][1].x,southPorts[2][1].z,.22))
})

test('MTR approach, market, beaches, both stairs and the pier have real decks',()=>{
  for(const line of [...southPaths,...southRamps])for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],n=Math.ceil(gap(a,b)/.14)
    const rise=(b.y??.22)-(a.y??.22)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=(a.y??.22)+rise*j/n
      if(!rise||j===0||j===n)assert(southWalkable(x,z,y),'not walkable at '+[x,y,z])
      clear({x,y,z},rise?stairs:pedestrian)
    }
  }
})

test('evening and rain thin the weekend crowd and all active umbrellas clear street furniture',()=>{
  const visit=(p,hour,rain,day,t=15)=>daily(t,hour,rain,southYaw(p),0,day,p).crowd
  const market=southPorts[3][1],beach=southPorts[1][1]
  assert(visit(market,14,false,5)>visit(market,14,false,1))
  assert(visit(market,14,false,5)>visit(market,21,false,5))
  assert(visit(beach,14,false,5)>visit(beach,14,true,5))
  const umbrella=new Box3(new Vector3(-.585,1.755,-.585),new Vector3(.585,2.115,.585))
  const stride=new Box3(new Vector3(-.164,.246,-.164),new Vector3(.164,1.87,.164))
  let count=0
  for(const root of walkers) {
    for(let k=0;k<130;k++){
      visit(root.position,14,true,6,1.09*k)
      for(const obj of root.children){
        if(!obj.visible || obj.material?.transparent)continue
        const p=obj.position.clone().add(root.position)
        if(obj.name==='umbrella'){
          clear(p,umbrella)
          count++
        }else{
          p.y-=obj.scale.y/2+.015
          clear(p,stride)
        }
      }
    }
  }
  assert(count>250)
})
