import { westApproach, westDrive, westStop } from './westLayout.ts'
import archive from '../../data/blocks/tst-canton-demo/tour-v1.json' with { type: 'json' }
import traffic from '../../data/blocks/tst-canton-demo/transport-v1/design-instances.json' with { type: 'json' }

import harbour from '../../data/blocks/tst-canton-demo/harbour-links.json' with { type: 'json' }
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
  length: number, brake: number, accel: number, peak: number }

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
  return { code, stops, legs, duration: legs[legs.length - 1].end,
    arrivals: stops.map((_, i) => legs[i].end) }
}

export type Service = ReturnType<typeof service>
export type Vehicle = Pose & { code: string, cycle: number, index: number, parked: boolean,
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
  const pos = travel(l, Math.min(t, l.end))
  return { ...pos, code: route.code, cycle, index, parked, since,
    meters: total + pos.meters, fraction: pos.meters / l.length, eta: Math.max(0, -since),
    doors: parked ? clamp(Math.min(since, dwell - since) / doorTime) : 0 }
}


export const eastTst: Station = { ...harbour.design.authoredN2.eastDoor, name: '尖東站', en: 'East Tsim Sha Tsui Station' }

// Staged 12 m radius left turn, joining the archived surface route rather than the underpass.
const bend = Array.from({ length: 25 }, (_,i) => {
  const a = i * Math.PI/48
  return { x: 218.5 + 12*Math.sin(a), z: -9 + 12*Math.cos(a) }
})
const offstage = { x: 230.5, z: -365 }
const initial = { x: -230, z: 3 }
export const tour = service('H2', [westStop, xiqu, peking, eastTst], [
  westApproach, [...westDrive, ...pull(xiqu,-1)], [...pull(xiqu,1), ...pull(peking,-1)],
  [...pull(peking,1), ...bend, ...pull(eastTst,-1)], [...pull(eastTst,1), offstage],
])
// After the playable interval the ordinary bus is scenery only.
export const localBus = service('271', [gateway, kmbPeking], [
  [initial, ...pull(gateway,-1)], [...pull(gateway,1), ...pull(kmbPeking,-1)],
  [...pull(kmbPeking,1), ...bend, {x:230.5,z:-436}],
])
// Idle outside the playable road until the next departure. All door, stair
// and passenger paths run at one second per simulated second on either service.
localBus.duration = tour.duration
export const localOffset = -42
export const timetable = (time: number) => ({
  h2: coach(tour, time), kmb: coach(localBus, time + localOffset),
})
