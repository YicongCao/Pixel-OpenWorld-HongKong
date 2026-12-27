import type {Game} from './journey.ts'
import type {Node} from './network.ts'
import {local,gap} from './road.ts'
import {tstBoard,tstExit,tstWait} from './starTstLayout.ts'
import {centralBoard,centralExit,centralWait} from './starCentralLayout.ts'
import {starSeatPath,starSeats} from './starVesselLayout.ts'
import {berths,legSeconds,sailingPeriod,sailing} from './starSailing.ts'

export const sailNames=['尖沙咀碼頭 · 中環線','中環7號碼頭 · 上層']
export const piers=[tstWait,centralWait],landings=[tstExit.at(-1)!,centralExit.at(-1)!]
export const sailLeg=(from:number,seat=from?1:2)=>'&'+from+seat
export function parseSail(s:string){
  if(/^&[01][0-3]$/.test(s))return {from:+s[1],seat:+s[2]}
}
const steps=['wait','board','seat','land'] as const
export type SailTrip={from:number,seat:number,call:number,step:typeof steps[number]}
const embark=26,disembark=legSeconds+4.5
export const sailDue=(r:SailTrip)=>r.call+embark
export function validSail(r:SailTrip){
  return (r.from===0||r.from===1)&&Number.isInteger(r.seat)&&!!starSeats[r.seat]&&
    steps.includes(r.step)&&Number.isSafeInteger(r.call)&&r.call>=0&&r.call%sailingPeriod===r.from*legSeconds
}
export function startSail(g:Game,from:number,seat:number){
  const first=from*legSeconds
  const call=first+Math.ceil((g.clock-first-embark)/sailingPeriod)*sailingPeriod
  const trip:SailTrip={from,seat,call,step:'wait'}
  if(g.phase!=='foot'||!validSail(trip)||gap(g.p,piers[from])>.08||Math.abs(g.p.y-piers[from].y)>.01)return false
  g.sail=trip
  g.phase='ferry'
  g.p.moving=false
  g.error=''
  return true
}

// All walking is measured in world metres. A ship may only depart after
// the longest boarding path has emptied. The other bank unloads first.
const aisles=berths.map((b,i)=>starSeats.map((_,seat)=>starSeatPath(seat,i? -1:1)
  .map(p=>({...local(b,p.x,p.z),y:p.y-.65}))))
function path(nodes:Required<Node>[]){
  const pieces=nodes.slice(1).map((b,i)=>{
    const a=nodes[i],length=Math.hypot(gap(a,b),b.y-a.y)
    return {a,b,length}
  })
  const speed=2.08,length=pieces.reduce((n,p)=>n+p.length,0)
  return {seconds:length/speed,sample:(t:number)=>{
    let d=t*speed
    for(const {a,b,length} of pieces){
      if(d>=length){d-=length;continue}
      const f=d/length
      return {x:a.x+f*(b.x-a.x),y:a.y+f*(b.y-a.y),z:a.z+f*(b.z-a.z),right:b.x>a.x}
    }
    return {...nodes.at(-1)!,right:true}
  }}
}
const trips=aisles.map((a,i)=>a.map((seats,j)=>{
  const berth=berths[1-i]
  const leave=starSeatPath(j,i?-1:1).reverse().map(p=>({...local(berth,p.x,p.z),y:p.y-.65}))
  return {board:path([...(i?centralBoard:tstBoard),...seats]),land:path([...leave,...(i?tstExit:centralExit)])}
}))
export function sailSample(r:SailTrip,clock:number){
  const t=clock-r.call,{board,land}=trips[r.from][r.seat]
  if(t<embark)return {...piers[r.from],right:true,step:'wait' as const}
  if(t<embark+board.seconds)return {...board.sample(t-embark),step:'board' as const}
  if(t<disembark){
    const boat=sailing(clock),s=aisles[r.from][r.seat].at(-1)!,seat=starSeats[r.seat]
    return {...local(boat,seat.x,seat.z),y:s.y+.65+boat.y,right:!r.from,step:'seat' as const}
  }
  if(t<disembark+land.seconds)return {...land.sample(t-disembark),step:'land' as const}
  return {...landings[1-r.from],right:true,step:'done' as const}
}
export function tickSail(g:Game,dt:number){
  const r=g.sail!,{step,right,...pos}=sailSample(r,g.clock)
  const moving=step==='board'||step==='land'
  if(moving)g.p.distance+=dt*2.08
  Object.assign(g.p,pos,{moving,facing:right?'right':'left'})
  if(step!=='done'){r.step=step;return}
  g.sail=null
  g.voyages++
  g.phase='foot'
  if(!g.itinerary.length)g.speed=1
}
