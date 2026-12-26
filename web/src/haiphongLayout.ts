import type { Point } from './road.ts'

// The legacy Canton corner is about 22 scene metres north of the survey.
// Ease back onto the measured park-side footway before reaching Hankow Road.
export const haiphongPath: Point[] = [
  { x: 26.0655, z: -19.5 }, { x: 26.0655, z: -26.5 },
  { x: 55.36, z: -77.4 }, { x: 57.54, z: -99.39 }, { x: 60.49, z: -129.17 },
  { x: 61.83, z: -142.54 }, { x: 56.3, z: -143.24 }, { x: 56.86, z: -141.5 },
]

function section(from: Point, to: Point, crossing: number) {
  const dx = to.x - from.x, dz = to.z - from.z, length = Math.hypot(dx, dz)
  const c = dx / length, s = -dz / length
  return { ...from, length, c, s, yaw: Math.atan2(s, c), crossing }
}
export const market = section(haiphongPath[1], haiphongPath[2], 53)
export const shops = section(haiphongPath[2], haiphongPath[5], 64.4)
// Longitudinal displacement of each edge at the shared, mitred corner.
export const mitre = Math.tan((shops.yaw - market.yaw) / 2)

export function haiphongWalkable(x: number, z: number) {
  if (z > -19.5) return false
  if (z >= -26.5 && Math.abs(x - haiphongPath[0].x) <= 1.32) return true
  for (const part of [market, shops]) {
    const dx = x - part.x, dz = z - part.z
    const t = dx * part.c - dz * part.s, side = dx * part.s + dz * part.c
    if (part === market ? t < -0.7 || t > part.length + side * mitre + 0.01
      : t < -side * mitre - 0.01 || t > 66.3) continue
    // Turn into the MTR forecourt only after passing the first stair nosing.
    if (part === shops && t >= 63.76 && side >= -8.35 && side <= 0.91) return true
    if (side >= -1.36 && side <= 0.91) return true
    if (side >= 9.02 && side <= 10.34 && (part !== market || t >= 1)) return true
    if (Math.abs(t - part.crossing) <= 1.3 && side >= 0 && side <= 9.6) return true
  }
  return false
}

// The sightseeing coach now turns over the marked crossing at Nathan Road.
// Keep the two footways distinct until the carriageway is clear.
export const shopLandings = [0,9.6].map(d=>({
  x:shops.x+shops.c*shops.crossing+shops.s*d,
  z:shops.z-shops.s*shops.crossing+shops.c*d,
}))
export function shopGate(p:Point) {
  const side=shopLandings.findIndex(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.85)
  return side<0?undefined:shopLandings[1-side]
}
export function shopRoad(x:number,z:number) {
  const dx=x-shopLandings[0].x,dz=z-shopLandings[0].z
  const side=dx*shops.s+dz*shops.c
  return Math.abs(dx*shops.c-dz*shops.s)<=1.61 && side>.91 && side<9.02
}
