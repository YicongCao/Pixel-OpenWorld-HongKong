import { lines, newGame, onboard, type Game, seats } from './journey.ts'
import { edgeOf, stations } from './rail.ts'
import { waitPoint, type Point } from './road.ts'
import { timetable } from './transit.ts'
import { walkable } from './walk.ts'
import { portals } from './transfer.ts'

export const slot = 'hk.walk.saved'
const version = '4.1'
const format = (g:Game)=>lines[g.line].stops.map(p=>p.id).join('/')
const modes = ['rail','foot','approach','signal','crossing','ramp','lift','queue','boarding','seated','leaving']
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
  const entrance=g.rail && Object.keys(portals).find(id=>portals[id].station===g.rail!.id)
  const fallback=entrance ? 'MTR:'+entrance : line.stops[last]?.id
  return JSON.stringify({version,route:format(g),fallback,game:g})
}

export function decode(data:string):Game {
  let save
  try {save=JSON.parse(data)} catch {throw new Error('無法識別存檔')}
  const g=save?.game as Game
  if(!g || !Object.hasOwn(lines,g.line)) throw new Error('無法識別存檔')
  const line=lines[g.line]
  if(save.version!==version || save.route!==format(g)) {
    const fresh=newGame(), stop=line.stops.find(p=>p.id===save.fallback)
    const exit=String(save.fallback).split('MTR:')[1]
    const p=stop ? waitPoint(stop) : portals[exit]?.point
    if(p && walkable(p.x,p.z,'y' in p ? p.y as number : undefined)) Object.assign(fresh.p,p)
    fresh.error='線路已更新，已返回步行區'
    return fresh
  }
  g.recovering??=false
  g.suspended??=[]
  g.lastPlan??=-1
  g.coverProgress??=Number(g.rain)
  const r=g.rail
  if(!Array.isArray(g.suspended) || !g.suspended.every(s=>typeof s==='string') ||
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
  return g
}
