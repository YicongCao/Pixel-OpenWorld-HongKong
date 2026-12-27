import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3,Scene,Vector3 } from 'three'
import { roadClearance } from './road-clearance.mjs'
import { modyAccess,modyCrossings,modyStairs,modyDeck,modyShore,modyGate,modyGreen,atLobby } from '../src/modyWalkLayout.ts'
import { advance,newGame,go } from '../src/journey.ts'
import { ports } from '../src/harbourLayout.ts'
import {h1,tour,coach,night} from '../src/transit.ts'
import {routes,available} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'
import { gap } from '../src/road.ts'
import { walkable } from '../src/walk.ts'
import { planWalk } from '../src/network.ts'
import { decode,encode } from '../src/save.ts'
import {setHour} from '../src/day.ts'

const clear=await roadClearance(async(scene,art)=>{
  const {crossHarbour}=await import('../src/crossHarbour.ts')
  const {eastLinks}=await import('../src/eastLinks.ts')
  const {harbour}=await import('../src/harbour.ts')
  const {modyPassage}=await import('../src/modyPassage.ts')
  crossHarbour(scene,art);eastLinks(scene,art);harbour(scene,new Scene(),art)
  modyPassage(scene,art)
  const {modyStreet}=await import('../src/modyStreet.ts')
  modyStreet(scene,art)
})
const mody=ports.get('尖沙咀東 · 麼地道')
test('the hotel, refuge, covered gallery and stair have support and headroom',()=>{
 const foot=new Box3(new Vector3(-.245,.092,-.245),new Vector3(.245,1.9,.245))
 const stair=new Box3(new Vector3(-.19,.25,-.19),new Vector3(.19,1.9,.19))
 for(const path of [...modyAccess,...modyCrossings,...modyStairs,modyDeck,modyShore]){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],n=Math.ceil(gap(a,b)/.125)
   for(let j=0;j<=n;j++){
    const r=j/n
    const p={x:a.x+(b.x-a.x)*r,y:a.y+(b.y-a.y)*r,z:a.z+(b.z-a.z)*r}
    if((!modyCrossings.includes(path)&&a.y===b.y)||!j||j===n)
      assert(walkable(p.x,p.z,p.y),'blocked at '+JSON.stringify(p))
    for(const offset of [0,-.8,.8,-1.25,1.25]){
      const x=p.x+offset*(a.z-b.z)/gap(a,b),z=p.z+offset*(b.x-a.x)/gap(a,b)
      if(offset&&a.y===b.y&&!walkable(x,z,p.y))continue
      clear({x,z,y:p.y},a.y===b.y?foot:stair)
    }
   }
  }
 }
})
test('a rainy walk from the night stop can pause on the island and return to the lobby',()=>{
 let g=newGame()
 setHour(g,20)
 Object.assign(g.p,mody)
 for(let i=0;i<20;i++){
  g.rain=!!(i%2)
  for(const target of [modyGate,atLobby]){
   assert.equal(planWalk(g.p,target).filter(n=>n.link==='signal').length,2)
   go(g,target)
   let last='',signals=0
   for(let j=0;g.phase!=='foot';j++){
    assert(j<2600)
    advance(g,.05)
    if(g.phase==='crossing'){
     assert(modyGreen(g.clock))
     if(last!=='crossing') {signals++;g=decode(encode(g))}
    }
    last=g.phase
   }
   assert.equal(signals,2)
   assert(!g.error&&gap(g.p,target)<.01)
  }
 }
})
test('every bus clears the new landings, storefronts and bridge, including its roof',()=>{
  const body=new Box3(new Vector3(-6,.126,-1.29),new Vector3(6,4.62,1.29))
  for(const line of [tour,night,h1]){
    let checks=0
    for(let t=0;t<line.duration;t+=.05){
      const p=coach(line,t)
      if(p.x<24||p.x>254||p.z< -516||p.z> -315)continue
      clear(p,body,p.pitch)
      checks++
    }
    assert(checks>100)
  }
})
test('both directions, the two landings, 20 bridge reloads and no shortcut from below',()=>{
 const stars=ports.get('星光大道站')
 let g=newGame()
 Object.assign(g.p,mody)
 const centre={...modyDeck[1],x:231}
 assert(walkable(231,-368,centre.y))
 assert(!walkable(231,-368,.22))
 assert(!planWalk({x:231,z:-368},centre).length)
 setHour(g,20)
 for(let i=0;i<20;i++){
   g.rain=!!(i%2)
   for(const dest of [stars,mody]){
     const path=planWalk(g.p,dest)
     assert.equal(path.filter(p=>p.link==='ramp').length,2)
     go(g,dest)
     let saved=false
     for(let j=0;g.phase!=='foot';j++){
       assert(j<3200)
       advance(g,.05)
       if(!saved&&gap(g.p,centre)<1){
         const old=g.p
         g=decode(encode(g))
         assert.deepEqual(g.p,old)
         assert.equal(g.p.y,centre.y)
         saved=true
       }
     }
     assert(saved&&!g.error&&gap(g.p,dest)<.01)
   }
 }
})
test('the original destinations remain walkable and the new night trip makes two separate rides',()=>{
 const g=newGame()
 assert([...ports.values()].filter(p=>planWalk(p,g.p).length&&planWalk(g.p,p).length).length>=36)
 assert(routes.slice(0,56).filter((_,i)=>available(g,i)).length>=31)
 assert(beginRoute(g,56,routes[56].steps.length,4))
 let board=[],high=0
 for(let i=0;g.itinerary.length||g.phase!=='foot';i++){
   assert(i<18000)
   const state=g.phase
   advance(g,.05)
   if(state!=='boarding'&&g.phase==='boarding')board.push(g.line)
   if(g.phase==='approach')high=Math.max(high,g.p.y)
   assert(!g.error,g.error)
 }
 assert.deepEqual(board,['h2k','h1'])
 assert(high>=6.44&&gap(g.p,ports.get('文化中心'))<.01)
})
