import {validPlan} from './dayPlanner.ts'
import {validSail,sailSample} from './starTrip.ts'
import {validTram} from './tramRide.ts'
import {existingConsignment,finished} from './marketDay.ts'
import { lines, newGame, onboard, type Game, seats } from './journey.ts'
import { edgeOf, stations } from './rail.ts'
import { gap, waitPoint, type Point } from './road.ts'
import { planWalk, type Node } from './network.ts'
import { approachWalk, driveCrossing } from './resortLayout.ts'
import { inCrossing } from './sideStreets.ts'
import { timetable } from './transit.ts'
import { walkable } from './walk.ts'
import { timeModes } from './day.ts'
import { portals, stationExits } from './transfer.ts'

export const slot = 'hk.walk.saved'
const versions = ['4.1','4.2','4.3','4.4','4.5','4.6']
const version = versions.at(-1)!
const format = (g:Game)=>lines[g.line].stops.map(p=>p.id).join('/')
const modes = ['ferry','tram','rail','market','foot','approach','signal','crossing','ramp','lift','queue','boarding','seated','leaving']
const railModes = ['hall','queue','gateIn','toPlatform','down','platform','waiting','boarding',
  'seated','leaving','return','transfer','up','gateOut','exit']
const finite = (point:Point & {y?:number})=> [point?.x,point?.z].every(Number.isFinite) &&
  (point.y===undefined || Number.isFinite(point.y))
const validActor = (p:Game['p']) => finite(p) && Number.isFinite(p.y) && Number.isFinite(p.distance) &&
  typeof p.moving==='boolean' && ['front','back','left','right'].includes(p.facing)
export function encode(g:Game) {
  const line=lines[g.line]
  const bus=timetable(g.clock)[g.line]
  const last=onboard(g) ? Math.max(g.from,bus.index-Number(!bus.parked)) : g.phase==='queue'?g.from:g.to
  const entrance=g.rail && (stationExits(g.rail)[0]??g.entrance)
  const fallback=entrance ? 'MTR:'+entrance : line.stops[last]?.id
  return JSON.stringify({version,route:format(g),fallback,game:g})
}

// 4.1 allowed free walking across the old Inspiration Lake access road.
// Only move a walker if that pavement disappeared. An active ramp must
// finish at its own landing before the new signalled route takes over.
function migrateLake(g:Game) {
  if(g.phase!=='foot'&&g.phase!=='approach'&&g.phase!=='ramp')return
  const affected=({x,z,y=.22}:Node)=>x>=-1981&&x<=-1964&&z>=5805&&z<=5827&&
    Math.abs(y-.22)<.01&&(!walkable(x,z,y)||inCrossing(x,z))
  const moving=g.phase!=='foot', ramp=g.phase==='ramp'
  const displaced=!ramp&&affected(g.p)
  if(!displaced&&(!moving||!g.waypoints.some(affected)))return
  const landing=(p:Node)=>approachWalk.slice(0,4).reduce((a,b)=>gap(a,p)<gap(b,p)?a:b)
  const end=g.waypoints.at(-1)
  if(displaced){
    const [near,far]=driveCrossing
    const road=g.p.z>near.z&&g.p.z<far.z&&g.p.x<near.x+1.5
    Object.assign(g.p,road&&moving&&end?(end.z>=far.z?near:far):landing(g.p))
  }
  if(!moving||!end)return
  const keep=ramp?[g.waypoints[0]]:[]
  const path=planWalk(keep[0]??g.p,affected(end)?landing(end):end)
  if(path.length)g.waypoints=[...keep,...path]
  else {
    g.waypoints=keep
    if(!ramp)g.phase='foot'
    g.itinerary=[]
    g.board=g.express=false
    g.error='步道已更新，請重新選擇目的地'
  }
}

export function decode(data:string):Game {
  let save
  try {save=JSON.parse(data)} catch {throw new Error('無法識別存檔')}
  const g=save?.game as Game
  if(!g || !Object.hasOwn(lines,g.line)) throw new Error('無法識別存檔')
  const line=lines[g.line]
  const revision=versions.indexOf(save.version)
  if(revision<0 || save.route!==format(g)) {
    const fresh=newGame(), stop=line.stops.find(p=>p.id===save.fallback)
    const exit=String(save.fallback).split('MTR:')[1]
    const p=stop ? waitPoint(stop) : portals[exit]?.point
    if(p && walkable(p.x,p.z,'y' in p ? p.y as number : undefined)) Object.assign(fresh.p,p)
    fresh.error='線路已更新，已返回步行區'
    return fresh
  }
  if(g.autoPlay===undefined)g.autoPlay=false
  if(g.stopOnBoard===undefined)g.stopOnBoard=false
  if(typeof g.autoPlay!=='boolean'||typeof g.stopOnBoard!=='boolean'||
    (g.stopOnBoard&&(g.autoPlay||g.phase!=='boarding')))throw new Error('存檔不完整')
  g.recovering??=false
  g.timeMode??='normal'
  g.suspended??=[]
  g.lastPlan??=-1
  g.coverProgress??=Number(g.rain)
  const before=(introduced:string)=>revision<versions.indexOf(introduced)
  if(before('4.6'))g.plan=null
  if(before('4.5')){g.sail=null;g.voyages=0}
  if(before('4.4')){g.tram=null;g.tramTrips=0}
  if(before('4.3'))g.market??=existingConsignment(g.day,g.hour)
  const r=g.rail
  if(!timeModes.includes(g.timeMode) || g.hour<0 || g.hour>=24 || !Number.isSafeInteger(g.day) || g.day<0 ||
    (g.plan!==null&&!validPlan(g.plan))||
    !Number.isSafeInteger(g.voyages)||g.voyages<0||(g.phase==='ferry')!==!!g.sail||
    (g.sail&&(!validSail(g.sail)||sailSample(g.sail,g.clock).step!==g.sail.step))||
    !Number.isSafeInteger(g.tramTrips)||g.tramTrips<0||(g.phase==='tram')!==!!g.tram||
    (g.tram&&!validTram(g.tram))||
    !Number.isSafeInteger(g.market?.day)||g.market.day< -1||g.market.day>g.day||
    !Number.isFinite(g.market.seconds)||g.market.seconds<0||g.market.seconds>finished||
    !Array.isArray(g.suspended) || !g.suspended.every(s=>typeof s==='string') ||
    !Number.isSafeInteger(g.lastPlan) || !modes.includes(g.phase) || !validActor(g.p) || !Array.isArray(g.waypoints) ||
    !g.waypoints.every(q=>finite(q) && [undefined,'signal','ramp','lift'].includes(q.link)) ||
    !Array.isArray(g.itinerary) || !g.itinerary.every(s=>typeof s==='string') ||
    ![g.coverProgress,g.hour,g.day,g.rainAmount,g.weatherSince,g.shop?.elapsed,g.shop?.received,g.shop?.packed,g.shop?.stocked,g.clock,g.time,g.elapsed,g.crossing].every(Number.isFinite) ||
    ![g.seat,g.pass,g.from,g.to,g.preferred,g.rides,g.trips].every(Number.isSafeInteger) ||
    ![g.recovering,g.express,g.rain,g.board,g.west,g.bell,g.dusk,g.bay].every(v=>typeof v==='boolean') ||
    ![1,3,6].includes(g.speed) || !seats[g.seat] || !line.stops[g.from] || !line.stops[g.to] ||
    !line.stops[g.preferred] || g.to<=g.from || g.preferred<=g.from ||
    (g.phase==='rail')!==!!r ||
    (r && (!Object.hasOwn(portals,g.entrance) || !validActor(r.p) || !railModes.includes(r.phase) ||
      ![r.id,r.from,r.to].every(id=>Object.hasOwn(stations,id)) ||
      ![r.elapsed,r.time,r.zoom,r.gate,r.doors,r.trainX,r.trips].every(Number.isFinite) ||
      (!['hall','exit'].includes(r.phase) && !edgeOf(r)))) ||
    (['approach','crossing','signal','ramp','lift'].includes(g.phase) && !g.waypoints.length))
    throw new Error('存檔不完整')
  if(save.version==='4.1')migrateLake(g)
  return g
}
