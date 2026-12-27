import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,advance,cancel} from '../src/journey.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'
import {ports} from '../src/harbourLayout.ts'
import {mongKokWalkable} from '../src/mongKokLayout.ts'
import {setHour} from '../src/day.ts'
import {gap} from '../src/road.ts'
import {decode,encode} from '../src/save.ts'
import {stallHooks} from '../src/stallLayout.ts'
import {deliveryPose,finished,stallHours,shoppingWalk} from '../src/marketDay.ts'
const market=ports.get('女人街'),garden=ports.get('空中花園')
function start(){
 let g=newGame()
 assert(beginRoute(g,58,routes[58].steps.length,2))
 return g
}
test('a single batch passes through the worker’s hand, hooks and folded carton in under two minutes',()=>{
 const delivered=[]
 let last=deliveryPose(0)
 assert(finished<=120)
 for(let i=1;i<1800;i++){
   const q=deliveryPose(i/30)
   assert(gap(q.cart,last.cart)<.056&&gap(q.clerk,last.clerk)<.117)
   assert(q.count>=last.count&&q.count<=4)
   if(q.count!==last.count){
     assert(last.hold&&!q.hold)
     const a=stallHooks[last.index]
     assert(gap(a,last.hand)<.019&&Math.abs(last.hand.y-a.y)<.019)
     delivered.push(last.index)
   }
   if(q.hold)assert.equal(q.count,q.index)
   last=q
 }
 assert.equal(last.folding,1)
 assert.deepEqual(delivered,[0,1,2,3])
 assert(last.delivered)
})
test('rain in mid-transfer, gallery, return to the same pitch and a walk to D3',()=>{
 let g=start(),stops=0,deck=false,back=false
 const saves=new Set()
 for(let i=0;i<16000;i++){
   const previous=g.phase
   advance(g,.05)
   assert(!g.error,g.error)
   if(g.phase==='market'){
     if(previous!=='market')stops++
     const q=deliveryPose(g.market.seconds)
     if((q.hold||q.folding>0)&&!saves.has(q.count)){
       const before=structuredClone(g)
       g=decode(encode(g))
       assert.deepEqual(g,before)
       assert.equal(g.rain,q.count>=2)
       saves.add(q.count)
     }
   }
   if(!deck&&gap(g.p,garden)<.03&&g.p.y>6){
     assert.equal(g.market.seconds,finished)
     g=decode(encode(g));deck=true
   }
   if(deck&&gap(g.p,market)<.03){
     assert(g.rain&&deliveryPose(g.market.seconds).count===4)
     back=true
   }
   if(!g.itinerary.length&&g.phase==='foot')break
 }
 assert.equal(stops,1)
 assert(back&&deck&&saves.size===5&&gap(g.p,ports.get('旺角站 D3'))<.01)
})
test('a stock run survives cancellation and another district, a new game day starts a new delivery',()=>{
 let g=start()
 for(let i=0;i<6000&&g.phase!=='market';i++)advance(g,.05)
 assert.equal(g.phase,'market')
 cancel(g)
 assert.equal(g.phase,'foot')
 Object.assign(g.p,ports.get('文利大廈'))
 for(let i=0;i<1200;i++)advance(g,.05)
 g=decode(encode(g))
 Object.assign(g.p,market)
 advance(g,.05)
 assert.equal(g.market.seconds,finished)
 assert(!g.rain)
 g.day++;advance(g,.05)
 assert(g.market.day===g.day&&g.market.seconds<.1)
})
test('legacy saves derive one clock-based batch, out of hours even the frames leave',()=>{
 for(const [h,mode] of [[6,'away'],[12,'packing'],[12.1,'trading'],[22.49,'trading'],[22.5,'packing'],[23,'away']]){
   assert.equal(stallHours(h),mode)
   for(const version of ['4.1','4.2']){
     const g=newGame()
     setHour(g,h)
     const old=JSON.parse(encode(g));old.version=version;delete old.game.market
     const migrated=decode(JSON.stringify(old))
     assert.equal(migrated.market.day,h<12.1?-1:g.day)
     assert.equal(migrated.market.seconds,h>12.2?finished:0)
   }
 }
 const g=newGame()
 g.market.seconds=finished+1
 assert.throws(()=>decode(encode(g)))
})
test('a change of weather changes aisle at the end, never through a trading pitch',()=>{
 for(let i=0;i<4;i++){
   let prev=shoppingWalk(0,i,false,60),under=false
   for(let frame=1;frame<=2400;frame++){
     const t=frame/30,q=shoppingWalk(t,i,t>=8,t>=8?t-8:60)
     assert(mongKokWalkable(q.x,q.z),JSON.stringify(q))
     assert(gap(prev,q)<.052)
     if(Math.abs(q.z+243.66)>4.6)under=true
     prev=q
   }
   assert(under)
 }
})
