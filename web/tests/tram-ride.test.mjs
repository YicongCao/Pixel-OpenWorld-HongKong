import assert from 'node:assert/strict'
import test from 'node:test'
import {newGame,advance,skipWait,cancel} from '../src/journey.ts'
import {tramDue,tramLeave,tramVehicle,tramSample,tramBell,tramNames,tramLeg,startTram} from '../src/tramRide.ts'
import {tramStops,tramRiders,wanTramState,tramPeriod} from '../src/wanTramLayout.ts'
import {tramIslands} from '../src/tramIsland.ts'
import {routes} from '../src/packages.ts'
import {beginRoute,resumeRoute} from '../src/leisure.ts'
import {decode,encode} from '../src/save.ts'
import {gap,local} from '../src/road.ts'
import {ports} from '../src/harbourLayout.ts'
import {walkable} from '../src/walk.ts'

function trips(from,to){
 const restored=new Set(),steps=new Set()
 let crossing=0,other=false
 for(let i=0;i<10;i++){
   let g=newGame()
   g.clock=i*9.003
   g.rain=i%3!==0
   const upper=i!==3&&i!==8
   Object.assign(g.p,tramIslands[from].gate)
   g.itinerary=[tramNames[from],tramLeg(from,to,upper)]
   let before,walked=false
   for(let j=0;j<15200;j++){
     advance(g,.025)
     assert(!g.error,g.error)
     if(g.phase==='crossing'&&!walked){g=decode(encode(g));walked=true}
     if(!g.tram){
       if(g.tramTrips===1)break
       continue
     }
     const r=g.tram,s=tramSample(r,g.clock),car=tramVehicle(r,g.clock)
     steps.add(r.step)
     if(!restored.has(r.step+upper)){
       const old=structuredClone(g)
       g=decode(encode(g))
       assert.deepEqual(g,old)
       restored.add(r.step+upper)
     }
     if(s.step==='wait')continue
     if(before)assert(gap(before,g.p)<.298)
     before={...g.p}
     assert.equal(car.cycle,r.cycle)
     assert(gap(local(car,s.u,s.v),g.p)<.01)
     if(s.v<-.83&&s.v> -1.36){
       assert.equal(car.speed,0)
       assert.equal(car.doors,1)
       assert.equal(car.stop,tramStops[s.step==='entry'?from:to].id)
       assert(tramRiders(g.clock).every(a=>gap(a,g.p)>.48))
       crossing++
     }
     if(s.step==='seat'){
       assert.equal(s.y,upper?2.988:.925)
       assert(!g.p.moving)
       const opposing=wanTramState(g.clock)[from===3?'east':'west']
       if(gap(opposing,car)<9)other=true
       assert(tramRiders(g.clock).every(a=>gap(a,g.p)>.43))
     }
   }
   assert.equal(g.tramTrips,1)
   assert.equal(g.phase,'foot')
   assert(walked&&gap(g.p,tramIslands[to].exit)<.02)
   assert(walkable(g.p.x,g.p.z,g.p.y))
 }
 for(const k of ['wait','entry','up','aisle','seat','down','pay','exit'])assert(steps.has(k))
 assert(crossing>100)
 return other
}
test('ten eastbound boardings, doors, stair, passenger and seat restores',()=>{assert(trips(0,2))})
test('a missed departure waits for the following car and can be cancelled before boarding',()=>{
 const g=newGame()
 Object.assign(g.p,tramIslands[0].wait)
 assert(!startTram(g,0,3,true))
 assert(startTram(g,0,2,true))
 const due=tramDue(g.tram)
 cancel(g)
 g.clock=due+6
 assert(startTram(g,0,1,true))
 assert.equal(tramDue(g.tram),due+tramPeriod)
 skipWait(g)
 assert(Math.abs(g.clock-tramDue(g.tram)+3)<.001)
 assert(tramLeave(g.tram)>g.clock)
 cancel(g)
 assert.equal(g.tram,null)
})
test('ring at the intermediate stop and rejoin a later tram at the rear door',()=>{
 let g=newGame(),rang=false,resumed=false
 Object.assign(g.p,tramIslands[0].wait)
 assert(startTram(g,0,2,true))
 for(let i=0;i<6100;i++){
   advance(g,.05)
   if(!rang&&g.tram?.step==='seat'){
     assert(tramBell(g));assert.equal(g.tram.to,1)
     assert(tramBell(g));assert.equal(g.tram.to,2)
     assert(tramBell(g))
     rang=true
     g=decode(encode(g))
   }
   if(g.phase==='foot'&&g.tramTrips===1&&!resumed){
     assert(gap(g.p,tramIslands[1].exit)<.01)
     assert(resumeRoute(g))
     resumed=true
   }
   if(g.phase==='foot'&&g.tramTrips===2)break
 }
 assert(rang&&resumed&&g.tramTrips===2&&gap(g.p,tramIslands[2].exit)<.01)
})
test('Southorn to Blue House via the tram and the railway, return to Canton Road',()=>{
 const g=newGame()
 assert(beginRoute(g,59,routes[59].steps.length,2))
 let blue=false
 for(let j=0;j<40000;j++){
   advance(g,.05)
   assert(!g.error,g.error)
   if(gap(g.p,ports.get('藍屋'))<.05)blue=true
   if(g.phase==='foot'&&!g.itinerary.length)break
 }
 assert(blue&&g.tramTrips===1&&gap(g.p,ports.get('文利大廈'))<.02)
})
test('ten westbound trips with separate platforms, lower and upper seats',()=>{trips(3,4)})
