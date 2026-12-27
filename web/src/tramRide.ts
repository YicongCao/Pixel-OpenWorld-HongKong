import {islandLane as queue} from './tramIsland.ts'
import {clamp,gap,local} from './road.ts'
import {tramPeriod,tramStops,wanTramState,tramDoor,tramCalls} from './wanTramLayout.ts'
import type {Game} from './journey.ts'

export const tramNames=tramStops.map(s=>s.id+' · '+s.name)
export const tramEnd=(from:number)=>from<2?2:4
export const openTram=(from:number,to:number)=>Number.isSafeInteger(from)&&Number.isSafeInteger(to)
  &&from>=0&&to<tramStops.length&&from<to&&tramStops[from].dir===tramStops[to].dir
export const tramLeg=(from:number,to:number,upper=true)=>'~'+from+to+Number(upper)
export function parseTram(token:string){
  if(!/^~[0-4][0-4][01]$/.test(token))return
  const from=+token[1],to=+token[2],upper=token[3]==='1'
  if(openTram(from,to))return {from,to,upper}
}
const steps=['wait','entry','up','aisle','seat','down','pay','exit'] as const
type Step=typeof steps[number]
export type TramTrip={from:number,to:number,upper:boolean,cycle:number,step:Step}
export const validTram=(r:TramTrip)=>openTram(r.from,r.to)&&typeof r.upper==='boolean'&&
 Number.isSafeInteger(r.cycle)&&steps.includes(r.step)
const at=(i:number,cycle:number)=>tramCalls[i]+cycle*tramPeriod
export const tramDue=(r:TramTrip)=>at(r.from,r.cycle)
export const tramLeave=(r:TramTrip)=>at(r.to,r.cycle)
export const tramVehicle=(r:TramTrip,clock:number)=>wanTramState(clock)[r.from>=3?'west':'east']
const place=(i:number,rear:boolean)=>local(tramStops[i],rear?-tramDoor:tramDoor,queue)

export function startTram(g:Game,from:number,to:number,upper:boolean){
  if(g.phase!=='foot'||!openTram(from,to)||gap(g.p,place(from,true))>.08||Math.abs(g.p.y-.22)>.01)return false
  // After the second local traveller has boarded, reserve one door slot.
  // Arriving late leaves the player on the island for the next car.
  const cycle=Math.ceil((g.clock-tramCalls[from]-5.4)/tramPeriod)||0
  g.phase='tram'
  g.tram={from,to,upper,cycle,step:'wait'}
  g.p.moving=false
  g.bell=false
  g.error=''
  return true
}
export function tramBell(g:Game){
  const r=g.tram
  if(!r||r.from!==0||g.clock>=at(1,r.cycle)-5.3||r.step==='wait')return false
  if(r.to===2){g.bell=true;r.to=1}
  else if(g.bell){g.bell=false;r.to=2}
  else return false
  return true
}

// Local coordinates relative to the moving car. Cross both thresholds
// after the two regular passengers, before the door starts to close.
type Beat=[number,number,number,number,Step]
const low=.432,deck=2.556
const gate:Beat[]=[
  [5.52,-tramDoor,queue,.22,'wait'],[6.38,-tramDoor,-1.25,.22,'entry'],
  [6.72,-tramDoor,-.801,low,'entry'],[7.24,-tramDoor,-.121,low,'entry'],
  [8.17,-1.847,-.061,low,'entry'],
]
const up:Beat[]=[
  ...gate,[8.53,-1.937,.572,low,'up'],[10.94,-3.912,.572,deck,'up'],
  [11.41,-3.897,-.034,deck,'aisle'],[14.18,.885,-.034,deck,'aisle'],[14.66,.885,.588,2.988,'aisle'],
]
const bench:Beat[]=[...gate,[9.36,.083,.046,low,'aisle'],[9.83,.083,.68,.925,'aisle']]
const pay:Beat[]=[
  [3.1,1.886,-.087,low,'pay'],[4,2.727,-.182,low,'pay'],[4.7,2.727,-.182,low,'pay'],
  [5.28,tramDoor,-.218,low,'exit'],[5.76,tramDoor,-.801,low,'exit'],
  [6.15,tramDoor,-1.252,.22,'exit'],[7.08,tramDoor,queue,.22,'exit'],
]
const down:Beat[]=[
  [-5.27,.885,.588,2.988,'aisle'],[-4.79,.885,-.034,deck,'aisle'],
  [-1.86,3.961,-.034,deck,'aisle'],[-1.4,3.912,.572,deck,'down'],
  [1.04,1.976,.572,low,'down'],[1.41,1.886,-.087,low,'down'],...pay,
]
const lowerExit:Beat[]=[[-1.9,.083,.68,.925,'aisle'],[-1.4,.083,.078,low,'aisle'],
  [.34,1.886,-.087,low,'aisle'],...pay]
function pose(beats:Beat[],time:number){
  let i=1
  while(i<beats.length-1&&time>beats[i][0])i++
  const [a,x,z,y]=beats[i-1],[b,X,Z,Y,step]=beats[i],k=clamp((time-a)/(b-a))
  return {u:x+(X-x)*k,v:z+(Z-z)*k,y:y+(Y-y)*k,step,moving:k>0&&k<1&&(X!==x||Z!==z),dir:X>=x?1:-1}
}
export function tramSample(r:TramTrip,clock:number){
  const elapsed=clock-tramDue(r),before=clock-tramLeave(r)
  const enter=r.upper?up:bench,leave=r.upper?down:lowerExit
  if(elapsed<=gate[0][0])return {...pose(gate,0),step:'wait' as Step}
  if(elapsed<=enter.at(-1)![0])return pose(enter,elapsed)
  if(before>=leave[0][0])return pose(leave,before)
  return {...pose(enter,100),step:'seat' as Step}
}
export function tickTram(g:Game,dt:number){
  const r=g.tram!,p=g.p
  const s=tramSample(r,g.clock)
  r.step=s.step
  if(s.step==='wait')return
  const q=local(tramVehicle(r,g.clock),s.u,s.v)
  if(s.moving)p.distance+=1.54*dt
  Object.assign(p,q,{y:s.y,moving:s.moving,facing:s.dir>0?'right':'left'})
  if(g.clock<tramLeave(r)+pay.at(-1)![0])return
  Object.assign(p,place(r.to,false),{y:.22,moving:false})
  if(g.bell){g.suspended=[tramLeg(r.to,2,r.upper),...g.itinerary];g.itinerary=[]}
  g.bell=false
  g.tram=null
  g.tramTrips++
  g.phase='foot'
  if(!g.itinerary.length)g.speed=1
}
