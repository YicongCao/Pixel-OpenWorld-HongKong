import assert from 'node:assert/strict'
import { roadClearance } from './road-clearance.mjs'
import test from 'node:test'
import { Box3, Scene, Vector3 } from 'three'
import { crossStops, crossPorts } from '../src/crossHarbourLayout.ts'
import { h1Stops, nightStops, eastPaths, eastRamps, eastBridge } from '../src/eastLinksLayout.ts'
import { coach, gap, tour, h1, night, waitPoint, eastTst, local, frontDoor, middleDoor } from '../src/transit.ts'
import { planWalk } from '../src/network.ts'
import { manley } from '../src/harbourLayout.ts'
import { ground, walkable } from '../src/walk.ts'

const clear=await roadClearance(async (scene,art)=>{
  const { crossHarbour }=await import('../src/crossHarbour.ts')
  crossHarbour(scene,art)
  const {eastLinks}=await import('../src/eastLinks.ts')
  const {harbour}=await import('../src/harbour.ts')
  harbour(scene,new Scene(),art)
  eastLinks(scene,art)
})

test('H1 northbound bridge and H2K terminus turns clear 12 m coaches and the existing H2 road',()=>{
  assert.equal(nightStops[0],eastTst)
  assert.equal(nightStops[2],crossStops[0])
  assert.equal(nightStops[3],crossStops[1])
  const body=new Box3(new Vector3(-6,.126,-1.29),new Vector3(6,4.62,1.29))
  const ix=tour.stops.findIndex(s=>s===crossStops[0])
  for(const [route,first,last] of [[h1,0,4],[night,0,4],[tour,ix,ix+1]]){
    let high=0,low=0
    for(let t=route.legs[first].start;t<route.legs[last].end;t+=.05) {
      const p=coach(route,t)
      if(route===tour && p.z>-368&&p.index===ix)continue
      high=Math.max(high,p.y)
      low=Math.min(low,p.y)
      clear(p,body,p.pitch)
    }
    if(route===h1)assert(high>11 && low===0)
    else assert(high===0 && low===-9.2)
  }
})

test('stairs, opposite directions and the south Salisbury stops have real walkable decks',()=>{
  const body=new Box3(new Vector3(-.24,.09,-.24),new Vector3(.24,1.91,.24))
  const steps=new Box3(new Vector3(-.19,.24,-.19),new Vector3(.19,1.91,.19))
  for(const p of [...h1Stops,nightStops[1]]) {
    const w=waitPoint(p)
    assert(walkable(w.x,w.z))
    assert(!walkable(w.x,w.z,6.82))
    const pole=local(p,1.72,-.52)
    assert(!walkable(pole.x,pole.z))
    for(const u of [0,middleDoor-frontDoor]){
      for(let n=0;n<18;n++){
        const q=local(p,u,-.6-.15*n)
        assert(walkable(q.x,q.z))
        clear(q,body)
      }
    }
  }
  for(const line of [...eastPaths,...eastRamps]) for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],n=Math.ceil(gap(a,b)/.14)
    const up=(b.y??ground)-(a.y??ground)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=(a.y??ground)+up*j/n
      if(!up||j===0||j===n)assert(walkable(x,z,y),'unexpected barrier at '+[x,y,z])
      clear({x,z,y},up?steps:body)
    }
  }
  const [,b,c]=eastBridge
  assert(!walkable((b.x+c.x)/2,(b.z+c.z)/2,ground))
})

test('H1 passengers can reach D1 on one stair and the promenade via two crossings',()=>{
  const north=waitPoint(h1Stops[0]),gate=crossPorts[1][1]
  for(const [a,b] of [[north,gate],[gate,north]]) {
    const route=planWalk(a,b)
    assert.equal(route.filter(p=>p.link==='ramp').length,1)
    assert(!route.some(p=>p.link==='signal'))
  }
  for(const station of h1Stops.slice(1)){
    const stop=waitPoint(station)
    assert(planWalk(stop,manley).length)
    assert(planWalk(manley,stop).length)
    assert.equal(planWalk(stop,north).filter(p=>p.link==='signal'&&p.z< -500).length,2)
  }
  const mody=waitPoint(nightStops[1])
  for(const s of [manley,waitPoint(eastTst),waitPoint(h1Stops[1])]){
    for(const [a,b] of [[s,mody],[mody,s]]){
      const path=planWalk(a,b)
      assert(path.length)
      assert(path.filter(n=>n.link==='ramp').length>=2)
      assert.equal(path.filter(n=>n.link==='signal'&&n.z< -400).length,2)
    }
  }
  for(const s of [north,gate]) {
    for(const [a,b] of [[mody,s],[s,mody]]){
      const path=planWalk(a,b)
      assert.equal(path.filter(p=>p.link==='signal').length,2)
      assert.equal(path.filter(p=>p.link==='ramp').length,s===north?2:1)
    }
  }
})
