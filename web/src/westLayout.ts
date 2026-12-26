import type { Point, Pose, Station } from './transit.ts'
import { local, pull, waitPoint } from './road.ts'
import harbour from '../../data/blocks/tst-canton-demo/harbour-links.json' with { type: 'json' }

const { projectedDoors } = harbour.design
export const westStop: Station = {
  ...projectedDoors[0], name: '西九文化區', en: 'West Kowloon Cultural District',
}

const pi = Math.PI
function pose(x: number, z: number, yaw: number): Pose {
  return { x, z, yaw }
}
function samples(steps: number, point: (t: number) => Pose) {
  return Array.from({ length: steps + 1 }, (_, i) => point(i / steps))
}
export function arc(center: Point, radius: number, start: number, end: number) {
  return samples(Math.ceil(Math.abs(end - start) * radius / 1.3), t => {
    const a = start + (end - start) * t
    return pose(center.x + radius * Math.sin(a), center.z - radius * Math.cos(a), -a)
  })
}
function link(a: Pose, b: Pose, out: number, enter: number, steps: number) {
  const c = local(a, out, 0), d = local(b, -enter, 0)
  return samples(steps, t => {
    const s = 1 - t
    const value = (k: 'x' | 'z') => s*s*s*a[k] + 3*s*s*t*c[k] + 3*s*t*t*d[k] + t*t*t*b[k]
    const speed = (k: 'x' | 'z') => s*s*(c[k]-a[k]) + 2*s*t*(d[k]-c[k]) + t*t*(b[k]-d[k])
    return pose(value('x'), value('z'), Math.atan2(-speed('z'), speed('x')))
  }).slice(1)
}

// Pavement-to-pavement width 11.8. Keep the two lanes centred 5.8 apart even
// on the return bend. Only the inbound bus eases up to the waiting platform.
const lane = 2.9
const median = (u: number) => ({ ...local(westStop, u, 5.9), yaw: westStop.yaw })
const left = (s: Pose) => local(s, 0, -lane)
const radius = 23, start = 28.01
const elbow = local(westStop, start, radius + 5.9)
export const roundabout = { x: -249.2, z: 532.6 }
const dx = roundabout.x - elbow.x, dz = roundabout.z - elbow.z
const heading = pi * 2 + Math.atan2(dz, dx) + Math.asin(radius / Math.hypot(dx, dz))
const axis = { ...roundabout, yaw: -heading }
const outerBend = arc(elbow, radius, -westStop.yaw, heading)

// The route line in the archive doubles back on a small island. Use two
// tangent entry fillets and a larger 13 m loop so a 12 m coach can turn.
const ring = 13, fillet = 11
const tangent = Math.acos((fillet + lane) / (fillet + ring))
const reach = (fillet + ring) * Math.sin(tangent)
const throat = { ...local(axis, -reach, 0), yaw: axis.yaw }
const entry = (side: number) => samples(12, t => {
  const a = t * tangent
  return { ...local(axis, -reach + fillet * Math.sin(a), side * (lane + fillet * (1 - Math.cos(a)))),
    yaw: axis.yaw - side * a + (side > 0 ? pi : 0) }
})
const loop = arc(roundabout, ring, heading - tangent, heading + pi + tangent)
export const westRing = [...entry(-1), ...loop.slice(1, -1), ...entry(1).reverse()]
export const museumDrive = [
  median(-62), median(-42), median(-20), median(10), median(17),
  ...outerBend, throat,
]
const home = museumDrive.slice().reverse().map(q => ({ ...q, yaw: q.yaw + pi }))

// On Austin Road West, the Lin Cheung Road junction is
// between two different covered segments. Their limits are kept as vertices.
const begin = home.at(-1)!
const west = pose(-267.5, 409.4, -2.96)
const circle = pose(-284, 397.8, 1.36)
const east = pose(-267.8, 384.8, .45)
const straight = pose(-242.7, 315.5, 1.37)
const cover0 = pose(-225.27, 231.45, 1.43)
const cover1 = pose(-222.16, 209.4, 1.43)
const cover2 = pose(-219.96, 189.82, 1.51)
const cover3 = pose(-215, 99.24, 1.51)
export const tunnels = [[cover0, cover1], [cover2, cover3]]
const lastTurn = arc({ x: -194, z: 21.9 }, 16, -pi / 2, 0)
export const austinRoad = [
  begin, ...link(begin, west, 32, 21, 28),
  ...link(west, circle, 9, 9, 14), ...link(circle, east, 8, 8, 14),
  ...link(east, straight, 23, 25, 35), ...link(straight, cover0, 32, 32, 36),
  ...link(cover0, cover1, 7, 7, 10), ...link(cover1, cover2, 7, 7, 8),
  ...link(cover2, cover3, 30, 30, 36), ...link(cover3, lastTurn[0], 26, 26, 32),
  ...lastTurn.slice(1),
]
export const westApproach: Point[] = [
  ...museumDrive.slice(0, 2).map(left), ...pull(westStop, -1),
]
export const westDrive: Point[] = [
  ...pull(westStop, 1), ...outerBend.slice(1).map(left), ...westRing,
  ...home.slice(1).map(left), ...austinRoad.slice(1).map(left), { x: -177, z: 3 },
]

const point = (x: number, z: number): Point => ({ x, z })
const park = point(-174.7, 539)
export const westPath: Point[] = [
  waitPoint(westStop), local(westStop, 5, -3.6), local(westStop, 25, -3.6),
  local(westStop, 32, -5.8), park, point(-168.1, 522.6), point(-162.5, 505), point(-152.3, 500.6),
  point(-138, 481.3), point(-126.5, 465.8), point(-116, 451.5),
  point(-116, 439), point(-127.4, 430.1),
]
export const westPalacePath: Point[] = [
  park, point(-176.2, 546), point(-180, 557), point(-190, 567),
  point(-200, 574), point(-205.1, 576.5),
]
export const shorePath: Point[] = [point(-116, 416), point(-116, 519)]
export const galleryPath = [point(-127.4, 414), point(-127.4, 448), point(-126.5, 465.8)]
export const plazas = [
  [-127.4, 430, 5.6, 16.2], [-205.1, 577, 11.3, 3.5], [-162, 505, 7.2, 4.7],
  [-174.7, 539, 3, 4.6],
]
export const gamesWalk=[westPath[6],point(-158.23,502.9),point(-155.58,499.83),point(-155.58,489.22)]
export const footways: [Point[], number][] = [
  [westPath.slice(2), 3.2], [westPalacePath, 3.1], [shorePath, 5.35], [galleryPath, 3.9],[gamesWalk,1.72],
]
export const seats = [
  [-112,472,pi/2],[-112,487,pi/2],[-112,509,pi/2],[-112,427,pi/2],
  [-119,495,pi/2],[-133,455,0],[-144,481,.6],[-160,499,0],[-173,558,.15],[-192,575,pi/2],
]
const benches = seats.map(([x,z,yaw]) => {
  const a = { x,z,yaw }
  return { start:local(a,-1.12,0), end:local(a,1.12,0), bin:local(a,2.1,0) }
})

export function beside(p: Point, u: Point, v: Point) {
  const dx = v.x - u.x, dz = v.z - u.z
  const t = Math.min(1, Math.max(0, ((p.x-u.x)*dx + (p.z-u.z)*dz) / (dx*dx + dz*dz)))
  return Math.hypot(p.x-u.x-t*dx, p.z-u.z-t*dz)
}

export function westWalkable(x: number, z: number) {
  if (x < -217 || x > -111.55 || z < 410 || z > 581) return false
  const c = Math.cos(westStop.yaw), s = Math.sin(westStop.yaw)
  const dx = x - westStop.x, dz = z - westStop.z
  const along = c*dx - s*dz, depth = -s*dx - c*dz
  if (along > -33.7 && along < 27.75 && depth > .37 && depth < 6.47) {
    if ((along<-7.61 || along>3.61) && depth<.76) return false
    if (Math.abs(along - 1.8) < .76 && depth < 1.08) return false
    if (Math.abs(along + 8) < 2.75 && depth > 5.15) return false
    return true
  }
  if (benches.some(({start,end,bin}) => beside({x,z},start,end)<.67 || Math.hypot(x-bin.x,z-bin.z)<.79))
    return false
  if (Math.abs(x+121.52)<.43 && Math.abs(z-12*Math.round(z/12))<.43) return false
  if (plazas.some(([a, b, w, d]) => Math.abs(x-a) < w-.31 && Math.abs(z-b) < d-.31)) return true
  return footways.some(([path, r]) => path.some((q, i) => i && beside({ x, z }, path[i-1], q) < r - .31))
}
