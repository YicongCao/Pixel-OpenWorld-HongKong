import {entryName,needsGate} from './airLakeAccess.ts'
import {expoCrossings,expoSurface} from './expoLayout.ts'
import {type DayPlan,checkDay,pauseDay} from './dayState.ts'
import {sailDue,parseSail,startSail,tickSail,type SailTrip} from './starTrip.ts'
import {tramDue,parseTram,startTram,tickTram,type TramTrip} from './tramRide.ts'
import {islandSurface,islandGreen} from './tramIsland.ts'
import {displayStop,finished,newConsignment,stallHours,updateConsignment} from './marketDay.ts'
import { railSurface,wanCrossings } from './wanChaiLayout.ts'
import {activeArm,crossingFrom,crossingWindow,sideStreetClear} from './sideStreets.ts'
import { avenueTaxis } from './nathanTraffic.ts'
import { newDay, advanceDay,setHour } from './day.ts'
import { shopGate } from './haiphongLayout.ts'
import { nathanGate } from './cityLayout.ts'
import { type RailTrip } from './rail.ts'
import { spots, stationEntry, trackRail } from './transfer.ts'
import { planWalk, distance, type Node, type Waypoint } from './network.ts'
import { ports, streetYaw, jTop, jLower, southLift, liftBottom, shore, culture, pier, a1, manley, marketGate } from './harbourLayout.ts'
import { ground, spawn, walk, type Facing } from './walk.ts'
import { clamp, crossings, dock, dwell, frontDoor, local, lines, afterRun,nightService, type Line, vehicleAt, openTop, validRide, middleDoor, timetable, tour, xiqu,
  waitPoint, type Point, type Vehicle } from './transit.ts'

export {lines, type Line}
export const seats = [
  { x: -2.2, z: -0.83, label: '後排左窗' }, { x: -2.2, z: 0.83, label: '後排右窗' },
  { x: 4.4, z: -0.83, label: '前排左窗' }, { x: 4.4, z: 0.83, label: '前排右窗' },
]
export type Phase = 'rail' | 'ferry' | 'tram' | 'market' | 'foot' | 'approach' | 'signal' | 'crossing' | 'ramp' | 'lift' | 'queue' | 'boarding' | 'seated' | 'leaving'
export function newGame() {
  return {
    ...newDay(), autoPlay:false, stopOnBoard:false, plan:null as DayPlan|null,sail:null as SailTrip|null,voyages:0,tram:null as TramTrip|null,tramTrips:0,market:newConsignment(), coverProgress:0, p: spawn(), clock: tour.arrivals[tour.stops.indexOf(xiqu)] + dwell + 11, time: 0, phase: 'foot' as Phase,
    suspended:[] as string[], lastPlan:-1,
    rail: null as RailTrip|null, rides:0, entrance:'',
    line: 'h2' as Line, from: 0, to: tour.stops.length - 1, preferred: tour.stops.length - 1,
    pass: 0, seat: 0, bell: false, waypoints: [] as Waypoint[], board: false,
    crossing: 0, west: false, elapsed: 0, trips: 0, speed: 1, bay:false, express:false, destination: '', error: '', itinerary: [] as string[],
  }
}
export type Game = ReturnType<typeof newGame>
export const onboard = (g: Game) => ['boarding','seated','leaving'].includes(g.phase)
export const isOpen = (g: Game) => openTop(g.line) && seats[g.seat].x < 0
const boardStart = 3.6, leaveStart = 0.88, gateClose = 4.4
const serviceClock = (line: Line, cycle: number, index: number) =>
  cycle * lines[line].duration + lines[line].arrivals[index] - lines[line].offset
export const waitSeconds = (g: Game) => Math.max(0, serviceClock(g.line, g.pass, g.from) - g.clock)
// Follow the outside two lanes of the bend onto Salisbury Road. Wrap beyond
// both pedestrian areas, never in front of a rider at the junction.
export const taxis = (clock: number) => [-12, 38, 182, 304, 402, 512, 710, 688, 770, 399].map((offset,i) => {
  const out = i < 3 || i===5 || i===6 || i===9
  const radius = out ? 15.55 : 18.48
  const d = ((offset + clock * (out ? 7 : -6)) % 860 + 860) % 860 - 458.5
  const angle = clamp(d / (Math.PI/2 * radius)) * Math.PI/2
  return {
    x: 218.5 + Math.min(d, 0) + radius*Math.sin(angle),
    z: -9 + radius*Math.cos(angle) - Math.max(0, d - radius*Math.PI/2),
    yaw: (out ? 0 : Math.PI) + angle,
  }
})

function nextCoach(g: Game, skip = false) {
  const bus = vehicleAt(g.line,g.clock)
  const missed = bus.index > g.from || (bus.index === g.from && bus.since > gateClose)
  g.pass = bus.cycle + Number(missed) + Number(skip)
}

export function skipWait(g: Game) {
  if (g.sail?.step!=='wait'&&g.phase !== 'queue'&&g.tram?.step!=='wait') return
  const delta = Math.max(0, (g.sail?sailDue(g.sail)-g.clock:g.tram?tramDue(g.tram)-g.clock:waitSeconds(g)) - 3)
  const last=vehicleAt('h2',g.clock+delta)
  const lastArrival=tour.arrivals[last.index-Number(!last.parked)] ?? tour.arrivals.at(-1)!-tour.duration
  if(lastArrival+last.cycle*tour.duration>g.clock)g.coverProgress=Number(g.rain)
  advanceDay(g,delta,0)
  updateConsignment(g,delta,false)
  g.time += delta
  g.clock += delta
}

export const nearestCrossing = (p: Point) => crossings.reduce((a, b) =>
  Math.abs(p.x - a) < Math.abs(p.x - b) ? a : b)

export function go(g: Game, target: Node, board = false, name = '') {
  if (g.phase !== 'foot') return
  const path = planWalk(g.p,target)
  if (!path.length) { g.itinerary=[]; g.error = '請先回到通道再出發'; return }
  g.error = ''
  g.destination = name
  g.board = board
  g.waypoints = path
  g.phase = 'approach'
}

export function cross(g: Game) {
  go(g, crossingFrom(g.p)?.target ?? shopGate(g.p) ?? nathanGate(g.p) ?? { x: nearestCrossing(g.p), z: g.west ? -2.8 : 14.6 })
}

export function book(g: Game, line: Line, from: number, to: number, seat: number, mode: 'start'|'walk'|'next') {
  const route = lines[line]
  if (g.phase !== 'foot' || !validRide(route,from,to) || !seats[seat]) return
  if(line==='h2k'&&!nightService(g.hour))setHour(g,20)
  Object.assign(g, { line, from, to, preferred: to, seat, bell: false })
  const stop = route.stops[from]
  if (mode === 'walk') {
    go(g, waitPoint(stop), true)
    return
  }
  Object.assign(g.p, waitPoint(stop), { y: ground, moving: false, facing: 'front' })
  g.west = false; g.error = ''
  g.phase = 'queue'
  nextCoach(g, mode === 'next')
  // Start at the next arrival, without winding the shared city clock backwards.
  if (waitSeconds(g) < 4) g.pass++
  if (mode !== 'next') skipWait(g)
}

export function cancel(g: Game) {
  if (['market','approach','signal','queue'].includes(g.phase)||g.tram?.step==='wait'||g.sail?.step==='wait') {
    pauseDay(g)
    g.sail=null
    g.tram=null
    g.phase = 'foot'
    g.board = false
    g.express=false
    g.speed = 1
    g.itinerary = []
    g.waypoints = []
    g.p.moving = false
  }
}

export function requestStop(g: Game) {
  if (g.phase !== 'seated') return
  const bus = vehicleAt(g.line,g.clock)
  const index = bus.index + Number(bus.parked && (bus.index === g.from || bus.since > leaveStart))
  if (index >= lines[g.line].stops.length || index>g.preferred && !g.bell) return
  g.bell = !g.bell
  g.to = g.bell ? index : g.preferred
}

// Local 3D path through the front portal, bottom landing and eleven stair treads.
// Distances along the path determine the gait, independent of frame rate.
type Step = [number,number,number]
function interior(seat: number, exit: boolean) {
  const { x, z } = seats[seat]
  const door = exit ? middleDoor : frontDoor
  const path: Step[] = [
    [door,ground, -dock - (exit ? 2.8 : 1.8)], [door,.36,-1.21], [door,.36,0],
    [3,.36,0], [3,.36,.73], [.35,2.46,.73], [.35,2.46,0],
    [x+.37,2.46,0], [x+.37,2.46,z], [x,2.91,z],
  ]
  if (exit) path.reverse()
  const lengths = [0]
  for (let i = 1; i < path.length; i++) {
    lengths.push(lengths[i-1] + Math.hypot(...path[i].map((n,k) => n-path[i-1][k])))
  }
  return { path, lengths, length: lengths[lengths.length-1] }
}
const boarding = seats.map((_,i) => interior(i, false))
const leaving = seats.map((_,i) => interior(i, true))

function move(g: Game, point: Point, y: number, walking: boolean) {
  const p = g.p, dx = point.x - p.x, dz = point.z - p.z
  const dist = Math.hypot(dx, dz, y-p.y)
  p.moving = walking && dist > 0.00001
  if (p.moving) {
    p.distance += dist
    p.facing = Math.abs(dx) >= Math.abs(dz) ? dx > 0 ? 'right' : 'left' : dz > 0 ? 'front' : 'back'
  }
  p.x = point.x; p.y = y; p.z = point.z
}

function stairs(g: Game, bus: Vehicle, exit: boolean) {
  const { path, lengths, length } = (exit ? leaving : boarding)[g.seat]
  const d = Math.min(length, g.elapsed * 2.04)
  let i = 1
  while (lengths[i] < d) i++
  const a = path[i-1], b = path[i], t = clamp((d-lengths[i-1])/(lengths[i]-lengths[i-1]))
  const [x,y,z] = a.map((v,k) => v + (b[k]-v)*t)
  move(g, local(bus, x, z), y, true)
  if (d < length) return
  g.phase = exit ? 'foot' : 'seated'
  g.elapsed = 0
  g.p.moving = false
  g.bell = false
  g.p.facing = exit ? 'back' : 'right'
  if (exit) {
    g.trips++; g.board = false
    if (g.to<g.preferred){
      const stops=lines[g.line].stops
      g.suspended=[['',g.line,stops[g.to].id,stops[g.preferred].id].join('!'),...g.itinerary]
      g.itinerary=[]
    }
    if(!g.itinerary.length) g.speed=1
  }
}

// Cross only when the *whole* lane will be clear at the time of occupancy,
// including the leading/trailing overhangs of the buses and a safety margin.
export function canCross(g: Game) {
  const way=g.waypoints[0]
  if(!crossingWindow(g.p,way,g.clock))return false
  const length=Math.max(.01,distance(g.p,way))
  for (let t=0;t<=length/3.45+.22;t+=.1) {
    const k=Math.min(1,t*3.45/length)
    const x=g.p.x+k*(way.x-g.p.x), z=g.p.z+k*(way.z-g.p.z)
    if(!sideStreetClear(x,z,g.clock+t))return false
    for (const v of Object.values(timetable(g.clock+t))) {
      if(afterRun(v)||v.code==='H2K'&&!nightService(g.hour)||Math.abs(v.y)>3)continue
      const c=Math.cos(v.yaw),s=Math.sin(v.yaw)
      if(Math.abs((x-v.x)*c-(z-v.z)*s)<7.5 && Math.abs((z-v.z)*c+(x-v.x)*s)<2.2)return false
    }
    if(z<-75)for(const cab of avenueTaxis(g.clock+t)){
      if(Math.abs(cab.z-z)<1.67 && Math.abs(cab.x-x)<4.2)return false
    }
    for (const c of taxis(g.clock+t)) {
      if (Math.abs(c.z-z) < 1.5 && Math.abs(c.x-x) < 3.9) return false
    }
  }
  return true
}

export const seafront: Record<string,Node> = {
  '尖東站 J':jTop,'行人隧道':jLower,'海濱升降機':liftBottom,'梳士巴利花園':southLift,
  '星光大道':shore,'海濱':{x:290.5,z:-128},'文化中心':culture,'天星碼頭':pier,
  '文利大廈':manley,'海防道':marketGate,'尖沙咀站 A1':a1,
}
export function advance(g: Game, dt: number, dx = 0, dz = 0, fast = false) {
  tick(g,dt,dx,dz,fast)
  if(g.plan&&!g.plan.paused){
    if(g.plan.stopSoon)cancel(g)
    checkDay(g)
  }
}
function tick(g:Game,dt:number,dx:number,dz:number,fast:boolean){
  advanceDay(g,dt,dt/g.speed)
  updateConsignment(g,dt,g.phase==='market')
  g.clock += dt
  g.time += dt
  // Move to or from shelter while the coach is stopped. Keep each passenger
  // in their own seat throughout a leg, even after a weather change or reload.
  if(g.coverProgress!==Number(g.rain)) {
    const bus=vehicleAt('h2',g.clock)
    if(bus.parked && bus.since<dwell-1)g.coverProgress=clamp(g.coverProgress+(g.rain?dt:-dt)/7)
  }
  g.elapsed += dt
  const p = g.p
  if (g.rail) {
    trackRail(g,dt,dx,dz,fast)
    return
  }
  if(g.sail){tickSail(g,dt);return}
  if(g.tram){tickTram(g,dt);return}
  if(g.phase==='market'){
    if(g.market.day!==g.day||stallHours(g.hour)!=='trading'||g.market.seconds>=finished)g.phase='foot'
    return
  }
  if (g.phase === 'foot') {
    if(g.itinerary.length) {
      const name=g.itinerary.shift()!
      if(name.startsWith('&')){
        const leg=parseSail(name)
        if(!leg||!startSail(g,leg.from,leg.seat))g.error='請先前往上層候船室'
        else if(g.express||g.autoPlay)skipWait(g)
      } else if(name.startsWith('~')){
        const leg=parseTram(name)
        if(!leg||!startTram(g,leg.from,leg.to,leg.upper))g.error='請先前往電車站'
      } else if(name===displayStop) {
        if(stallHours(g.hour)==='trading'&&g.market.day===g.day&&g.market.seconds<finished){
          g.phase='market'
          g.p.moving=false
        }
      } else if(name.startsWith('@')) {
        if(!stationEntry(g,name.slice(1)))g.error='請先前往站口'
      } else if(name.startsWith('!')){
        const [,route,a,b]=name.split('!')
        const line=route as Line
        if(!Object.hasOwn(lines,line)) g.error='行程已變更'
        else {
          const from=lines[line].stops.findIndex(s=>s.id===a),to=lines[line].stops.findIndex(s=>s.id===b)
          if(from<0 || from>=to) g.error='行程已變更'
          else {
            g.express=true
            book(g,line,from,to,g.seat,'walk')
          }
        }
      } else if(spots[name]||seafront[name]||ports.has(name)) go(g,spots[name]??seafront[name]??ports.get(name)!,false,name)
      else g.error='行程已變更'
      if(g.error) g.itinerary=[]
      return
    }
    const yaw = streetYaw(p,g.west,g.bay)
    const c = Math.cos(yaw), s = Math.sin(yaw)
    walk(p, c*dx+s*dz, c*dz-s*dx, fast, dt,g.hour)
    if (p.moving) {
      g.west = p.x<220 && p.z>11.8
      g.error = ''
    }
    return
  }
  if (g.phase === 'signal') {
    if (!canCross(g)) return
    g.phase = 'crossing'
  }
  if (g.phase === 'approach' || g.phase === 'crossing' || g.phase === 'lift' || g.phase === 'ramp') {
    // Check at the portico, including old tickets, saved walks and
    // changes of day. The public return path never needs an open gate.
    if(g.phase==='approach'&&needsGate(p,g.waypoints[0],g.hour)){
      const back=planWalk(p,ports.get(entryName)!)
      if(!back.length){cancel(g);g.error='請先回到通道再出發';return}
      g.destination=entryName
      g.waypoints=back
    }
    const next = g.waypoints[0], remaining = distance(p,next)
    if (g.phase === 'approach' && next.link === 'signal') {
      g.crossing = p.x
      g.phase = 'signal'
      p.moving = false
      return
    }
    if (next.link==='lift' || next.link==='ramp') g.phase = next.link
    const speed = g.phase==='lift' ? 1.52 : g.phase==='ramp' ? 2.35 : 3.45
    const t = remaining ? Math.min(1, speed*dt/remaining) : 1
    const y = next.y ?? ground
    move(g, t === 1 ? next : { x: p.x+(next.x-p.x)*t, z: p.z+(next.z-p.z)*t },
      t===1 ? y : p.y+(y-p.y)*t, g.phase!=='lift')
    if(g.phase==='crossing'&&t<1){
      const arm=activeArm(p,next,expoCrossings)
      if(arm===4||arm===8||arm===9)p.y=expoSurface(p,arm)
      else if(islandGreen(p,next,g.clock,0)!==undefined)p.y=islandSurface(p.x,p.z)??railSurface(p.x,p.z)
      else if(activeArm(p,next,wanCrossings)!==undefined)p.y=railSurface(p.x,p.z)
    }
    if (t < 1) return
    g.waypoints.shift()
    g.west = p.x<220 && p.z>11.8
    if (g.waypoints.length) { g.phase = 'approach'; return }
    p.moving = false
    g.phase = g.board ? 'queue' : 'foot'
    if (!g.board && !g.itinerary.length) g.speed=1
    if (g.board) {
      nextCoach(g)
      if(g.express)skipWait(g)
      g.express=false
      p.facing='front'
    }
    return
  }
  const bus = vehicleAt(g.line,g.clock)
  if (g.phase === 'queue') {
    if (g.pass !== bus.cycle || bus.index !== g.from || bus.since < boardStart || bus.doors < 1) return
    g.elapsed = 0
    g.phase = 'boarding'
  }
  if (g.phase === 'seated') {
    const seat = seats[g.seat]
    move(g, local(bus, seat.x, seat.z), bus.y+2.91+seat.x*Math.sin(bus.pitch), false)
    if (bus.index !== g.to || !bus.parked || bus.since < leaveStart) return
    g.elapsed = 0
    g.phase = 'leaving'
  }
  stairs(g, bus, g.phase === 'leaving')
}

export const facing = (face: Facing, yaw: number) => {
  const dirs: Facing[] = ['front', 'right', 'back', 'left']
  return dirs[(dirs.indexOf(face) - Math.round(yaw*2/Math.PI) + 4000) % 4]
}
