import {sailNames,parseSail} from './starTrip.ts'
import {tramNames,parseTram} from './tramRide.ts'
import {tramIslands} from './tramIsland.ts'
import { manley } from './harbourLayout.ts'
import { hours, setHour } from './day.ts'
import { type Game } from './journey.ts'
import { planWalk } from './network.ts'
import { routes, available } from './packages.ts'
import { portals } from './transfer.ts'
import { lines, validRide, title, waitPoint, type Line } from './transit.ts'

// An itinerary consists of real actions. Cutting one short never teleports
// to a destination, and a following loop must start where we actually arrive.
export const rangeOf=(i:number)=>[4,16,17,24,34,49,54,55].includes(i)?'short':[14,15,22,25,29,30,31,32,36,44,45,46,47,48,50,51,52].includes(i)?'day':'district'
const direction=(s:string)=>{
  const [,k,origin,destination]=s.split('!')
  if(!k||!Object.hasOwn(lines,k))return
  const line=k as Line, route=lines[line]
  const a=route.stops.findIndex(p=>p.id===origin)
  const b=route.stops.findIndex(p=>p.id===destination)
  if(validRide(route,a,b))return {line,from:route.stops[a],to:route.stops[b]}
}
export function breakPoints(steps:string[]){
  const result=new Map<number,string>()
  for(const [i,s] of steps.entries()){
    const ride=s.startsWith('!')?direction(s):undefined
    const tram=parseTram(s)
    const sail=parseSail(s)
    if(sail)result.set(i+1,sailNames[1-sail.from])
    else if(tram)result.set(i+1,tramNames[tram.to])
    else if(ride)result.set(i+1,ride.to.name)
    else if(s.startsWith('^'))result.set(i+1,portals[s.slice(1)].name)
    else if(!'@>!'.includes(s[0]))result.set(i+1,s)
  }
  return result
}
export function onward(g:Game){
  const tram=parseTram(g.suspended[0]??'')
  if(tram&&planWalk(g.p,tramIslands[tram.from].wait).length)return '續乘電車　'+tramNames[tram.from]+' → '+tramNames[tram.to]
  const next=direction(g.suspended[0]??'')
  if(!next || !planWalk(g.p,waitPoint(next.from)).length)return
  return '續乘 '+title(next.line)+'　'+next.from.name+' → '+next.to.name
}
export function resumeRoute(g:Game) {
  if(g.phase!=='foot'||g.itinerary.length||!onward(g))return false
  const tram=parseTram(g.suspended[0])
  g.itinerary=tram?[tramNames[tram.from],...g.suspended]:g.suspended
  g.suspended=[]
  g.error=''
  return true
}
export function beginRoute(g:Game,i:number,end:number,when:number,extra=-1){
  if(g.phase!=='foot'||!available(g,i))return false
  const steps=routes[i].steps
  if(!breakPoints(steps).has(end))return false
  const chosen=steps.slice(0,end)
  if(extra>=0) {
    if(chosen.at(-1)!=='文利大廈'||!routes[extra]||!available({...g,p:{...g.p,...manley,y:.22}},extra))return false
    chosen.push(...routes[extra].steps)
  }
  if(hours[when]!==undefined)setHour(g,hours[when])
  g.lastPlan=i
  g.suspended=[]
  g.itinerary=chosen
  g.error=''
  return true
}
