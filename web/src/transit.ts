import { r8a,r8b } from './resortDriveService.ts'
import { flight } from './flyoverService.ts'
import { h3Stops,h4Stops,h3Via,h4Via,southHeight } from './southLayout.ts'
import { h1Stops,h1Via,nightStops,nightVia,eastHeight } from './eastLinksLayout.ts'
import { eastTst,crossStops,crossVia,crossHeight } from './crossHarbourLayout.ts'
import { north2, south2, viaNathan } from './locals.ts'
import { earlyStops,earlyVia,driveHeight } from './kowloonDriveLayout.ts'
import { westDrive, westStop } from './westLayout.ts'
import archive from '../../data/blocks/tst-canton-demo/tour-v1.json' with { type: 'json' }
import traffic from '../../data/blocks/tst-canton-demo/transport-v1/design-instances.json' with { type: 'json' }

export { eastTst }
import { berth, clamp, cruise, doorTime, dwell, gap, pull, type Station, type Pose, type Point } from './road.ts'
export * from './road.ts'

// World coordinates of the kerb directly opposite the front door.
const canton = archive.reference.h2Inbound.map(({ citybusId, name }, i) => ({
  id: 'CTB:' + citybusId, name, en: ['Xiqu Centre', 'Peking Road'][i],
  x: archive.design.doorX[i], z: 0, yaw: 0,
}))
export const [xiqu, peking] = canton
export const gateway = { x: traffic.stop.position[0] - 1.65, z: 0, yaw: 0, name: '港威酒店',
  en: 'Gateway Hotel', id: 'td:BUS:stop:13364' }
// The two providers use distinct IDs. Their boarding positions are staged separately.
export const kmbPeking = { x: peking.x + 9, z: 0, yaw: 0, name: '北京道', en: 'Peking Road', id: 'td:BUS:stop:1278' }
export const crossings = archive.design.crossings.map(c => c.gameX)
type Leg = { path: Point[], lengths: number[], start: number, end: number,
  length: number, brake: number, accel: number, peak: number,
  sample?:(t:number)=>Pose & {y:number,pitch:number,s:number,speed:number,meters:number} }

// Integrate a trapezoidal velocity profile by arc length. Endpoints are stopped
// at the platform; a short hop gets a triangular acceleration profile.
function leg(path: Point[], start: number): Leg {
  const lengths = [0]
  for (let i = 1; i < path.length; i++) {
    const d = gap(path[i - 1], path[i])
    if (d < 0.001) throw new Error('Duplicate vehicle waypoint')
    lengths.push(lengths[i - 1] + d)
  }
  const length = lengths[lengths.length - 1]
  const accel = 1.82
  const peak = Math.min(cruise, Math.sqrt(length * accel))
  const brake = peak / accel
  return { path, lengths, start, end: start + length / peak + brake, length, brake, accel, peak }
}

function atDistance({ path, lengths }: Leg, meters: number) {
  let i = 1
  while (i < path.length - 1 && lengths[i] < meters) i++
  const a = path[i - 1], b = path[i]
  const t = clamp((meters - lengths[i - 1]) / (lengths[i] - lengths[i - 1]))
  return { x: a.x + (b.x - a.x)*t, z: a.z + (b.z - a.z)*t }
}

function travel(l: Leg, t: number) {
  const elapsed = t - l.start, remaining = l.end - t
  const meters = elapsed < l.brake ? l.accel * elapsed ** 2 / 2 :
    remaining < l.brake ? l.length - l.accel * remaining ** 2 / 2 : l.peak * (elapsed - l.brake / 2)
  const p = atDistance(l, meters)
  const a = atDistance(l, meters - 2.4), b = atDistance(l, meters + 2.4)
  return { ...p, yaw: Math.atan2(a.z - b.z, b.x - a.x), meters,
    speed: Math.max(0, Math.min(l.peak, l.accel * Math.min(elapsed, remaining))) }
}

export function service(code: string, stops: Station[], via: Point[][]) {
  const legs: Leg[] = []
  for (let i = 0; i <= stops.length; i++) {
    const start = i === 0 ? [] : [berth(stops[i - 1])]
    const end = i === stops.length ? [] : [berth(stops[i])]
    legs.push(leg([...start, ...via[i], ...end], i ? legs[i - 1].end + dwell : 0))
  }
  return { code, stops, legs, offset:0, duration: legs[legs.length - 1].end,
    arrivals: stops.map((_, i) => legs[i].end) }
}

export type Service = ReturnType<typeof service>
export type Vehicle = Pose & { s?:number, code: string, y:number, pitch:number, cycle: number, index: number, parked: boolean,
  since: number, speed: number, meters: number, doors: number, eta: number, fraction: number }

export function coach(route: Service, time: number): Vehicle {
  const cycle = Math.floor(time / route.duration)
  const t = time - route.duration*cycle
  let index = 0, total = 0
  while (index < route.stops.length && t >= route.legs[index + 1].start) {
    total += route.legs[index++].length
  }
  const l = route.legs[index], since = t - l.end
  const parked = since >= 0 && index < route.stops.length
  const express=l.sample?.(t)
  const pos = express ?? travel(l, Math.min(t,l.end))
  const sample=(d:number)=>{
    const x=pos.x+Math.cos(pos.yaw)*d,z=pos.z-Math.sin(pos.yaw)*d
    if(route.code==='H3'||route.code==='H4')return southHeight(x,z,pos.yaw)
    if(route.code==='H1')return eastHeight(x,z,pos.yaw)
    if(route.code==='H2K')return crossHeight(x,z,pos.yaw)
    return driveHeight(x,z,pos.yaw)+crossHeight(x,z,pos.yaw)
  }
  const y=express?.y??(route.code.startsWith('H')?sample(0):0)
  const pitch=express?.pitch??(y!==0?Math.atan2(sample(3)-sample(-3),6):0)
  return { ...pos, y, pitch, code: route.code, cycle, index, parked, since,
    meters: total + pos.meters, fraction: pos.meters / l.length, eta: Math.max(0, -since),
    doors: parked ? clamp(Math.min(since, dwell - since) / doorTime) : 0 }
}




// Staged 12 m radius left turn, joining the archived surface route rather than the underpass.
const bend = Array.from({ length: 25 }, (_,i) => {
  const a = i * Math.PI/48
  return { x: 218.5 + 12*Math.sin(a), z: -9 + 12*Math.cos(a) }
})
const initial = { x: -262, z: 3 }
export const tour = service('H2', [...earlyStops, westStop, xiqu, peking, eastTst, ...crossStops], [
  ...earlyVia, [...westDrive, ...pull(xiqu,-1)], [...pull(xiqu,1), ...pull(peking,-1)],
  [...pull(peking,1), ...bend, ...pull(eastTst,-1)], ...crossVia,
])
// After the playable interval the ordinary bus is scenery only.
export const localBus = service('271', [gateway, kmbPeking], [
  [initial, ...pull(gateway,-1)], [...pull(gateway,1), ...pull(kmbPeking,-1)],
  [...pull(kmbPeking,1), ...bend, {x:230.5,z:-436}],
])
// Idle outside the playable road until the next departure. All door, stair
// and passenger paths run at one second per simulated second on either service.
export const n2 = service('2N',north2,viaNathan(north2))
export const s2 = service('2S',south2,viaNathan(south2))
export const localOffset = -42 + 32/cruise
localBus.offset = localOffset
n2.offset = -tour.arrivals[earlyStops.length-2]-20
s2.offset = -84
export const h1=service('H1',h1Stops,h1Via)
export const night=service('H2K',nightStops,nightVia)
// All runs use the same cycle. Stagger shared bays on Salisbury Road and
// the southbound tunnel approach. A service is offstage between runs.
export const h3=service('H3',h3Stops,h3Via)
export const h4=service('H4',h4Stops,h4Via)
h3.offset=-45
h4.offset=-1008
h1.offset=-241
night.offset=-320
export const lines = { h2:tour, kmb:localBus, n2, s2, h1, h2k:night, h3, h4, a21:flight,r8a,r8b }
export type Line = keyof typeof lines
// 8221/1 in TD's complete RSTOP table. Other lines here are open sub-sections.
export function stopUse(route:Service,index:number){
  const present=Number.isInteger(index)&&index>=0&&index<route.stops.length
  return {board:present&&((route!==tour && route!==h3 && route!==flight && route!==r8a && route!==r8b)||index<route.stops.length-1),
    alight:present&&((route!==tour && route!==h4 && route!==flight && route!==r8a && route!==r8b)||index>0)}
}
export const validRide=(route:Service,from:number,to:number)=>
  from<to && stopUse(route,from).board && stopUse(route,to).alight
export const services = Object.keys(lines) as Line[]
export const title = (line:Line)=>({h2:'H2',kmb:'271',n2:'2',s2:'2',h1:'H1',h2k:'H2K',h3:'H3',h4:'H4',a21:'A21',r8a:'R8',r8b:'R8'})[line]
export const isExpress=(line:Line)=>line==='a21'||line==='r8a'||line==='r8b'
export const openTop = (line:Line)=>line.startsWith('h')
export const afterRun=(v:Vehicle)=>!v.parked&&v.since>=0
export const nightService=(hour:number)=>hour>=18||hour<6
for (const line of services) {
  if(lines[line].duration>tour.duration)throw new Error('Increase the shared service cycle')
  lines[line].duration=tour.duration
}
export const vehicleAt = (line:Line,time:number)=>coach(lines[line],time+lines[line].offset)
export const timetable = (time: number) => ({
  r8a:vehicleAt('r8a',time),r8b:vehicleAt('r8b',time),a21:vehicleAt('a21',time),h3:vehicleAt('h3',time),h4:vehicleAt('h4',time),h1:vehicleAt('h1',time),h2k:vehicleAt('h2k',time),h2:vehicleAt('h2',time),kmb:vehicleAt('kmb',time),n2:vehicleAt('n2',time),s2:vehicleAt('s2',time),
})
