// Names from the first 118 entries at 7a5da14. New districts can insert
// stops before them without silently replacing members of this cohort.
import original from './west-walk-ports.json' with {type:'json'}
import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Vector3} from 'three'
import {roadClearance} from './road-clearance.mjs'
import {advance,newGame,go} from '../src/journey.ts'
import {ports,streetYaw} from '../src/harbourLayout.ts'
import {routes,available} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'
import {gap} from '../src/road.ts'
import {walkable} from '../src/walk.ts'
import {planWalk} from '../src/network.ts'
import {decode,encode} from '../src/save.ts'
import {setHour} from '../src/day.ts'
import {ausPublic,ausApproach,westLifts,westWalks,westIndoorYaw,westInterior,westIndoorWalk} from '../src/westWalkLayout.ts'

test('Austin sections have continuous pavement, headroom and space beside the guiding strip',async()=>{
 const clear=await roadClearance(async(scene,art)=>{
   const {ausConcourse}=await import('../src/ausConcourse.ts')
   ausConcourse(scene,art)
 })
 const body=new Box3(new Vector3(-.25,.067,-.25),new Vector3(.25,1.96,.25))
 for(const path of [ausApproach,ausPublic]){
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],l=gap(a,b),steps=Math.ceil(l*8)
    const r=path===ausApproach?.718:1.438
    for(let j=0;j<=steps;j++)for(const d of [0,r,-r]){
     const x=a.x+(b.x-a.x)*j/steps+d*(a.z-b.z)/l
     const z=a.z+(b.z-a.z)*j/steps+d*(b.x-a.x)/l
     assert(westIndoorWalk(x,z,b.y))
     clear({x,z,y:b.y},body)
    }
  }
 }
})
test('the former 118 and 56 stay a fixed cohort when the three west lifts enter service',()=>{
 const g=newGame()
 assert.equal(new Set(original).size,118)
 const old=original.filter(key=>{
   assert(ports.has(key),key)
   const p=ports.get(key)
   return planWalk(p,g.p).length&&planWalk(g.p,p).length
 })
 assert(old.length>=46)
 assert(routes.slice(0,56).filter((_,i)=>available(g,i)).length>=34)
 for(const key of ['藝術公園','M+ 前地','香港故宮文化博物館','草地球場邊']){
   const p=ports.get(key)
   assert(old.includes(key))
   for(const path of [planWalk(g.p,p),planWalk(p,g.p)])assert.equal(path.filter(n=>n.link==='lift').length,3)
 }
 for(const path of westWalks)for(const {x,z,y} of path)assert(walkable(x,z,y),[x,z,y].join(' '))
 for(const [a,b] of westLifts){
   assert(gap(a,b)<1e-6)
   assert(!walkable(a.x,a.z,(a.y+b.y)*.5))
   assert(westInterior(a)&&westInterior(b))
 }
})
test('20 bidirectional trips from F to the park with saved cabins on all three transitions',()=>{
 let g=newGame()
 const f=ports.get('柯士甸站 F'),park=ports.get('藝術公園')
 Object.assign(g.p,f)
 for(let j=0;j<20;j++){
  g.rain=j%2===0
  setHour(g,[8,14,18.8,22][j%4])
  for(const p of [park,f]){
   go(g,p)
   const saved=new Set()
   for(let i=0;g.phase!=='foot';i++){
     assert(i<7600)
     advance(g,.05)
     if(g.phase==='lift'){
       const k=westLifts.findIndex(([a])=>gap(a,g.p)<.01)
       assert(k>=0&&westInterior(g.p))
       const [a,b]=westLifts[k]
       if(saved.has(k)||Math.abs(g.p.y-(a.y+b.y)*.5)>.064)continue
       const before=g.p
       g=decode(encode(g))
       assert.deepEqual(g.p,before)
       saved.add(k)
     }
   }
   assert.equal(saved.size,3)
   assert(!g.error&&gap(g.p,p)<.01)
  }
 }
})
test('from Canton on foot, H2 returns to the Peking Road footway and gives control back',()=>{
 for(const i of [4,24,27,57]){
   const g=newGame()
   g.day=5
   assert(beginRoute(g,i,routes[i].steps.length,2))
   const boarded=[]
   for(let j=0;g.itinerary.length||g.phase!=='foot';j++){
     assert(j<60000,[i,g.error,g.phase,JSON.stringify(g.p)].join(' '))
     const old=g.phase
     advance(g,.05)
     if(old!=='seated'&&g.phase==='seated')boarded.push(g.line)
     assert(!g.error,g.error)
   }
   if(i===57){
     assert.deepEqual(boarded,['h2'])
     const end=ports.get('北京道站')
     assert(gap(end,g.p)<.01)
     advance(g,.06,1,0)
     assert(g.p.moving&&gap(g.p,end)>.06)
   }
 }
})
test('each weekend spectator rejoins the park path and reaches a separate H2 queue position',async()=>{
 const {sideline,toWestStop}=await import('../src/parkExit.ts')
 const {westWalkable}=await import('../src/westLayout.ts')
 const queue=[]
 for(let i=0;i<12;i++){
   let prev=sideline(i)
   for(let j=0;j<270;j++){
     const p=toWestStop(i,18.5+j/1800)
     if(p.z>496)assert(westWalkable(p.x,p.z),JSON.stringify(p))
     assert(gap(prev,p)<.8)
     prev=p
   }
   assert(!prev.walking&&gap(prev,ports.get('西九文化區站'))<4)
   assert(queue.every(p=>gap(prev,p)>.7))
   queue.push(prev)
 }
})
test('the walking controls cover every indoor link on its own floor without snapping to another level',()=>{
 const g=newGame()
 for(const path of westWalks)for(const line of [path,[...path].reverse()]){
   Object.assign(g.p,line[0])
   for(const b of line.slice(1)){
     for(let j=0;gap(g.p,b)>.07;j++){
       const {x,z,y}=g.p
       assert(j<740,[x,z,y,JSON.stringify(b)].join(' '))
       const yaw=westIndoorYaw(g.p)??streetYaw(g.p,false),c=Math.cos(yaw),s=Math.sin(yaw)
       const dx=b.x-x,dz=b.z-z
       advance(g,1/30,c*dx-s*dz,s*dx+c*dz)
       assert.equal(g.p.y,b.y)
       assert(g.p.moving,JSON.stringify(g.p))
     }
   }
 }
})
