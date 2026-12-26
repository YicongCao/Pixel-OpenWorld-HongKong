import { shops } from './haiphongLayout.ts'
import { nathanCentre, nathanSlope } from './nathanLayout.ts'
import { clamp, gap, local, pull, waitPoint, type Point, type Pose, type Station } from './road.ts'
import { austinRoad, beside, galleryPath, westApproach } from './westLayout.ts'

const pi = Math.PI
const point = (x: number, z: number): Point => ({ x, z })
const pose = (x: number, z: number, yaw: number): Pose => ({ x, z, yaw })
function north(id: string, name: string, en: string, x: number): Station {
  return { id, name, en, x, z: nathanCentre(x) + 5.9, yaw: pi - Math.atan(nathanSlope(x)) }
}

export const earlyStops: Station[] = [
  { id: 'CTB:003445', name: '半島酒店', en: 'The Peninsula', x: 205, z: -74.5, yaw: pi },
  north('CTB:003150', '栢麗購物大道', "Park Lane Shopper's Boulevard", -114.12),
  north('CTB:001817', '九龍中央郵政局', 'Kowloon Central Post Office', -471.52),
  north('CTB:001553', '雅蘭中心', 'Grand Plaza', -930.87),
  { id: 'CTB:003533', name: '環球貿易廣場', en: 'International Commerce Centre', x: -306.5, z: 368.3, yaw: -.55 },
]
const [, park, post, grand, icc] = earlyStops
const northbound = (x: number) => point(x, nathanCentre(x) + 2.9)

function link(a: Pose, b: Pose, start: number, end: number, steps = Math.ceil(gap(a, b) / 2)) {
  const c = local(a, start, 0), d = local(b, -end, 0)
  return Array.from({ length: steps }, (_, i) => {
    const t = (i + 1) / steps, u = 1 - t
    const f = (k:'x'|'z') => u*u*u*a[k] + 3*t*u*u*c[k] + 3*t*t*u*d[k] + t*t*t*b[k]
    const df = (k:'x'|'z') => u*u*(c[k]-a[k]) + 2*u*t*(d[k]-c[k]) + t*t*(b[k]-d[k])
    return pose(f('x'), f('z'), Math.atan2(-df('z'), df('x')))
  })
}
function turn(x: number, z: number, r: number, a: number, b: number) {
  return Array.from({ length: 17 }, (_, i) => {
    const t = a + (b - a) * i / 16
    return point(x + r * Math.cos(t), z + r * Math.sin(t))
  })
}

const hankow = pose(73, -97.45, pi)
const onHaiphong = (u: number) => ({ ...local(shops, u, 4.95), yaw: shops.yaw })
const hotel = [
  ...turn(179, -66, 10, -pi/2, -pi), ...turn(160, -53, 9, 0, pi/2),
  ...turn(154, -54, 10, pi/2, pi), ...turn(134, -87.45, 10, 0, -pi/2),
  hankow, ...link(hankow, onHaiphong(30), 6.9, 7.4, 16), onHaiphong(59.3),
  ...link(onHaiphong(59.3), { ...northbound(53), yaw: pi - Math.atan(nathanSlope(53)) }, 8.4, 8.3, 19),
]

// Reference line through Argyle Street, Cherry Street and Nga Cheung Road.
// Use tangent spans at junctions so lane markings and the coach share a curve.
export const atICC = (u: number, v: number): Pose => ({ ...local(icc, u, v), yaw: icc.yaw })
const bends: [Pose, number, number][] = [
  [pose(-996.8, -171, -pi/2), 7.6, 7.25],
  [pose(-995.4, -53.5, -1.56), 36, 41],
  [pose(-997.8, -31, -1.66), 8, 10],
  [pose(-1005, 66, -pi/2), 39, 37],
  [pose(-992, 131, -1.39), 22, 21],
  [pose(-977.2, 200, -1.31), 21, 25],
  [pose(-949, 219.4, .085), 14, 14],
  [pose(-840, 201.4, .052), 36, 40],
  [pose(-798, 201.7, -.083), 15, 14],
  [pose(-654, 215.4, -.016), 45, 47],
  [pose(-591, 216.4, -.14), 22, 21],
  [pose(-499, 261.9, -.39), 36, 29],
  [pose(-480.3, 261.5, .44), 6.5, 6.4],
  [pose(-463.8, 257.6, -.38), 6.8, 6.1],
  [pose(-456.7, 270.4, -1.45), 4.9, 5.9],
  [pose(-446.2, 285, -.55), 6.3, 5.7],
  [atICC(-56, 3), 42, 35],
]
export const kowloonLane: Pose[] = [{ ...northbound(-984), yaw: grand.yaw }]
for (const [to, start, end] of bends) {
  kowloonLane.push(...link(kowloonLane.at(-1)!, to, start, end))
}

// An at-grade junction. The flyover and the roundabout have separate decks.
const exit = atICC(28.01, 3)
const island = pose(-261.5, 395.3, -1.26)
const inbound = (p: Pose) => ({ ...local(p, 0, 2.9), yaw: p.yaw - pi })
export const iccLink = [
  exit, ...link(exit, island, 9, 9, 18), ...link(island, inbound(austinRoad[20]), 6.5, 5.4, 14),
]
export const earlyVia: Point[][] = [
  [point(221,-76)],
  [...hotel, ...pull(park, -1)],
  [...pull(park, 1), ...[-200, -365].map(northbound), ...pull(post, -1)],
  [...pull(post, 1), ...[-546, -630].map(northbound), ...pull(grand, -1)],
  [...pull(grand, 1), ...kowloonLane, ...pull(icc, -1)],
  [...pull(icc, 1), ...iccLink.slice(1), ...austinRoad.slice(1,20).reverse().map(inbound), ...westApproach],
]

// A bridge over the interchange, on the southbound carriageway only.
// The level crossing below, and the overhead ramps, do not share an edge.
export function driveHeight(x: number, z: number, yaw: number) {
  if (z < 160 || z > 254 || x < -850 || x > -652 || Math.cos(yaw) < .5) return 0
  const t = clamp(Math.min(x + 850, -652 - x) / 80)
  return 6.6 * t*t*(3-2*t)
}

// Explicit vertical links only. A projected crossing in the game plan never
// connects the interchange below the bridge to the pedestrians above it.
type Node = Point & { y?: number }
const ground = .22
export const sky = 12.22, terrace = 4.22
const node = (x: number, z: number, y = ground) => ({ x, z, y })
const court = (u: number, v: number, y = ground) => ({ ...local(icc, u, v), y })
const stairs = court(-11.3, -9.5), foyer = court(11.5, -9.5, sky)
const upper = node(-227, 369.1, sky), lower = node(-204.2, 371.2)
const rise = node(-201.7, 377), podium = node(-195.6, 396, terrace)
const down = node(-146.4, 396, terrace), garden = node(-137.3, 396)
const iccWalk = [court(-34, -3.4), court(-13.5, -3.4), court(0, -3.4), court(29, -3.4)]
export const kowloonRamps: [Node, Node][] = [
  [stairs, foyer], [upper, lower], [rise, podium], [down, garden],
]
export const kowloonPaths: Node[][] = [
  iccWalk, [waitPoint(icc), iccWalk[2]], [iccWalk[1], court(-13.5,-9.5), stairs],
  [foyer, node(-260, 366.1, sky), upper],
  [lower, node(-201.7,371.43), rise],
  [podium, down],
  [garden, node(-127.4, 396), galleryPath[0]],
]

export function kowloonWalkable(x: number, z: number, y = ground) {
  if (x < -342 || x > -125 || z < 336 || z > 416) return false
  const dx = x - icc.x, dz = z - icc.z, c = Math.cos(icc.yaw), s = Math.sin(icc.yaw)
  const u = dx*c - dz*s, v = -dx*s - dz*c
  if (Math.abs(y-ground)<.02 && u>=-35 && u<=29.1 && v>.39 && v<5.38) {
    if (Math.hypot(u-1.65,v-.54)<.52) return false
    if (v<.77 && (u<-7.1 || u>3.5)) return false
    return true
  }
  return kowloonPaths.some((line, i) => i >= 2 && Math.abs(y-(line[0].y ?? ground)) < .02 &&
    line.some((q,j) => j>0 && beside({x,z}, line[j-1], q)<(i === 3 ? 2.05 : 1.43)))
}

export function kowloonYaw(x: number, z: number) {
  if (x < -278) return icc.yaw * clamp((-x - 278) / 14)
  if (x < -211) return -.09
  if (x < -188) return -.09 - .83 * Math.max(0,1-Math.abs(x+203)/10)
  return pi/2 * clamp((z - 396) / 16)
}
