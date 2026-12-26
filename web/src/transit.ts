import archive from '../../data/blocks/tst-canton-demo/tour-v1.json' with { type: 'json' }
import traffic from '../../data/blocks/tst-canton-demo/transport-v1/design-instances.json' with { type: 'json' }

export type Point = { x: number, z: number }
export type Pose = Point & { yaw: number }
export type Station = Pose & { id: string, name: string, en: string }
export const clamp = (t: number) => Math.max(0, Math.min(1, t))
export const gap = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.z - a.z)
export function local(p: Pose, x: number, z: number): Point {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw)
  return { x: p.x + c*x + s*z, z: p.z - s*x + c*z }
}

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
export const frontDoor = 4.99
export const middleDoor = 0.64
export const dock = 1.5
export const doorTime = 0.65
export const dwell = 14.5
export const cruise = 7.65
export const berth = (p: Station) => ({ ...local(p, -frontDoor, dock), yaw: p.yaw })
export const waitPoint = (p: Station) => local(p, 0, -1.8)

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
  const pos = travel(l, parked ? l.end : t)
  return { ...pos, code: route.code, cycle, index, parked, since,
    meters: total + pos.meters, fraction: pos.meters / l.length, eta: Math.max(0, -since),
    doors: parked ? clamp(Math.min(since, dwell - since) / doorTime) : 0 }
}

// Ease away from the kerb slowly: the front mirror on approach and the rear
// corner on departure sweep inward as the body yaws. Distances are measured
// from the docked centre in each stop's local axes, including on bends.
export function pull(p: Station, dir: -1 | 1) {
  const pts = [[7,0],[10,0.021],[13,0.058],[16,0.129],[19,0.238],
    [22,0.428],[25,0.726],[28,1.115],[31,1.43],[33,1.5]]
    .map(([distance, z]) => local(p, dir * distance - frontDoor, dock + z))
  return dir === 1 ? pts : pts.reverse()
}

function cantonLine(code: string, a: Station, b: Station) {
  return service(code, [a, b], [
    [{ x: -230, z: 3 }, ...pull(a,-1)],
    [...pull(a,1), ...pull(b,-1)],
    [...pull(b,1), { x: 242, z: 3 }],
  ])
}

export const tour = cantonLine('H2', xiqu, peking)
export const localBus = cantonLine('271', gateway, kmbPeking)
export const timetable = (time: number) => ({
  h2: coach(tour, time), kmb: coach(localBus, time * localBus.duration / tour.duration + localBus.duration / 2),
})
