import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, MeshBasicMaterial, Vector3 } from 'three'
import { gap, local } from '../src/road.ts'
import { railSurface, wanCrossings } from '../src/wanChaiLayout.ts'
import { tramCalls, tramDoor, tramPeriod, tramStops, wanCanCross, wanRailSlope, wanRailX, wanTramState } from '../src/wanTramLayout.ts'
import { islandCrossings, islandGreen, islandLane, islandSurface, islandWalkable, islandYaw, tramIslands } from '../src/tramIsland.ts'
import { planWalk } from '../src/network.ts'
import { spawn, walk } from '../src/walk.ts'
import { advance, go, newGame } from '../src/journey.ts'
import { decode, encode } from '../src/save.ts'
import { cameraClearance } from './camera-clearance.mjs'
import { roadClearance } from './road-clearance.mjs'

const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})
const approaches=tramIslands.map(s=>s.path)
const both=([a,b])=>[[a,b],[b,a]]
const pose=(p,s)=>{
  const dx=p.x-s.x,dz=p.z-s.z,c=Math.cos(s.yaw),t=Math.sin(s.yaw)
  return [dx*c-dz*t,dx*t+dz*c]
}

test('Five platforms · manual aisle in both directions, attached gates, no walking on rails',()=>{
  assert.deepEqual(tramIslands.map(q=>q.gate.z),[49.25,-24.35,-114.56,-24.35,38])
  for(const [i,{wait,exit,path,gate}] of tramIslands.entries()){
    const stop=tramStops[i]
    assert.ok(gap(local(stop,-tramDoor,islandLane),wait)<.001)
    assert.ok(gap(local(stop,tramDoor,islandLane),exit)<.001)
    assert.ok(path.includes(wait)&&path.includes(exit))
    assert.equal(islandWalkable(gate.x,gate.z),false)
    assert.equal(islandYaw(gate),undefined)
    assert.equal(islandYaw({...exit,y:6.6}),undefined)
    for(const [start,end] of both([path[0],path.at(-1)])){
      const p={...spawn(),...start},n=Math.ceil(gap(start,end)/.067)
      for(let j=0;j<n;j++){
        walk(p,end.x-start.x,end.z-start.z,false,gap(start,end)/n/2.2)
        assert.ok(islandWalkable(p.x,p.z,.22)&&!islandWalkable(p.x,p.z,6.6))
        assert.ok(gap(p,mix(start,end,(j+1)/n))<.001)
      }
      // Pressing towards the train cannot reach even the yellow lines.
      const track=local(stop,0,0)
      for(let j=0;j<70;j++)walk(p,track.x-p.x,track.z-p.z,true,.05)
      assert.ok(pose(p,stop)[1]<-2.39)
    }
    for(const [from,to] of [[gate,wait],[exit,gate]]){
      const route=planWalk(from,to)
      assert.equal(route.filter(q=>q.link==='signal').length,1)
      assert.ok(gap(route.at(-1),to)<.001)
    }
  }
  for(let z=-129;z<51;z+=.15)for(const d of [-1,1])
    assert.equal(islandWalkable(wanRailX(z)+d*1.34*Math.hypot(1,wanRailSlope(z)),z),false)
})

test('Partial crossings · complete green interval, no car overlap',()=>{
  for(const [a,b] of [...wanCrossings,...islandCrossings].flatMap(both))
    assert.deepEqual(planWalk(a,b).map(v=>v.link),['signal'])
  for(const [a,b] of wanCrossings.flatMap(both))assert.equal(islandGreen(a,b,1,2),undefined)
  const rails=new Set()
  for(const [i,edge] of islandCrossings.entries())for(const [a,b] of both(edge)){
    // Only the cross-platform link spans steel, and each groove must be
    // reached inside the original 3.348 m wide O'Brien Road markings.
    for(let j=0;j<=250;j++){
      const p=mix(a,b,j/250),d=(p.x-wanRailX(p.z))/Math.hypot(1,wanRailSlope(p.z))
      for(const rail of [-1.8735,-.8065,.8065,1.8735])if(Math.abs(d-rail)<.023){
        assert.ok(i===5&&Math.abs(p.z+24.35)<1.674)
        rails.add(rail)
      }
    }
    const z=[49.25,-24.35,-114.56,-24.35,null,-24.35][i]
    const length=gap(a,b)/3.45,lead=length+.32
    let pass=0
    for(let time=0;time<tramPeriod;time+=.25){
      const safe=islandGreen(a,b,time,lead)
      assert.equal(safe,z===null||wanCanCross(z,time,lead))
      if(!safe)continue
      pass++
      for(let j=0;j<=20;j++){
        const p=mix(a,b,j/20),at=time+length*j/20
        assert.equal(islandGreen(p,b,at,0),true)
        for(const tram of Object.values(wanTramState(at))){
          const [u,v]=pose(p,tram)
          assert.ok(Math.abs(u)>5||Math.abs(v)>1.43)
        }
      }
    }
    assert.ok(pass>0)
  }
  assert.equal(rails.size,4)
})

test('Island signals · save while waiting and after crossing halfway in either direction',()=>{
  for(const [i,edge] of islandCrossings.entries())for(const [a,b] of both(edge)){
    let g=newGame(),held=false,partway=false
    Object.assign(g.p,a)
    g.clock=[8.5,23.55,64.51,23.55,23.55,23.55][i]
    go(g,b)
    for(let j=0;j<500&&g.phase!=='foot';j++){
      advance(g,.05)
      if(!held&&g.phase==='signal'){
        g=decode(encode(g))
        held=true
      }
      if(g.phase!=='crossing')continue
      assert.equal(islandGreen(g.p,b,g.clock,0),true)
      if(!partway&&gap(g.p,b)<gap(a,b)*.5){
        g=decode(encode(g))
        partway=true
      }
    }
    assert.ok(held&&partway&&g.phase==='foot'&&gap(g.p,b)<.001)
  }
})

async function street(scene,art){
  const {wanPaving}=await import('../src/wanPaving.ts')
  const {wanLighting}=await import('../src/wanLighting.ts')
  const {permanentWay,platforms}=await import('../src/wanTramStreet.ts')
  wanPaving(scene,scene,art)
  wanLighting(scene,scene)
  permanentWay(scene)
  platforms(scene,tramStops,new MeshBasicMaterial())
}

test('Island geometry · both doors, kerbs, split signals, poles and litter bins stay clear',async()=>{
  const clear=await roadClearance(street)
  const body=new Box3(new Vector3(-.217,.054,-.217),new Vector3(.217,1.96,.217))
  const step=new Box3(new Vector3(-.217,.218,-.217),new Vector3(.217,1.96,.217))
  for(const path of [...approaches,...islandCrossings])for(const [j,b] of path.slice(1).entries()){
    const a=path[j],count=Math.ceil(gap(a,b)/.073)
    for(let k=0;k<=count;k++){
      const {x,z}=mix(a,b,k/count),y=islandSurface(x,z)??railSurface(x,z)
      if(approaches.includes(path))assert.equal(y,.22)
      clear({x,z,y},approaches.includes(path)?body:step)
    }
  }
})

test('Tram platforms · clear sightline through canopy and overhead cutaways',async()=>{
  let clock
  const check=await cameraClearance(async(scene,art)=>{
    const {wanTram}=await import('../src/wanTram.ts')
    const tick=wanTram(scene,art)
    return (p,yaw)=>tick(p,yaw,clock,15,false,0)
  })
  for(const [i,path] of approaches.entries())for(const orbit of [-Math.PI/9,0,Math.PI/9]){
    clock=tramCalls[i]+2
    const hits=check([path],islandYaw,{stride:.49,height:1.56,orbit})
    assert.deepEqual(hits.slice(0,1),[])
  }
})
