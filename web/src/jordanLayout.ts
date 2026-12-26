import type { Point } from './road.ts'

// B1 forecourt → Tak Hing Street → Tak Shing Street. Surveyed references and
// the two frontage set-backs are documented separately in jordan.md.
export const jordanPath: Point[] = [
  { x:-304.03, z:-193.36 }, { x:-304.03, z:-203.5 },
  { x:-227.45, z:-203.5 }, { x:-227.45, z:-216 },
  { x:-218.45, z:-216 }, { x:-218.45, z:-223.45 },
]
export const jordanCafe: Point = { x:-227.45, z:-232.5 }

export function jordanWalkable(x:number,z:number) {
  if (z > -185 || z < -247 || x < -305.45 || x > -217.81) return false
  const exit = x <= -302.93 && z >= -218
  const avenue = Math.abs(z + 203.5) <= 1.09 && x <= -226.51
  const north = Math.abs(x + 227.45) <= 0.94
  const south = Math.abs(x + 218.45) <= 0.64
  const crossing = Math.abs(z + 216) <= 1.19 && x >= -228 && x <= -218
  return exit || avenue || north || south || crossing
}

const ramp = (t:number) => Math.max(0, Math.min(t,1))
export function jordanYaw(x:number,z:number) {
  const station = ramp((-x-292.4)/11.1)
  const street = ramp((x+240)/12.55) * ramp((-z-203.5)/9)
  const cafe = ramp((-z-218)/11.5) * ramp((-x-219)/7.5)
  return Math.PI/2 * (station - street + 2*cafe)
}

// Buildings facing away from the lens are the near side of that street.
// Always retain the pavement, curb, lamps and fixed street returns.
export function jordanVisible(name:string,x:number,z:number,yaw:number) {
  if (x < -394 || x > -141 || z > -112 || z < -318) return false
  if (name.startsWith('Jordan · West')) return x>-291 && Math.cos(yaw)<0.27 && z>-205
  if (name.startsWith('Jordan · North')) {
    if (name.includes('PRUDENTIAL HOTEL') && Math.cos(yaw)>0.15) return false
    return Math.sin(yaw)>-0.29
  }
  if (name.startsWith('Jordan · South')) return Math.sin(yaw)<0.29
  if (name.startsWith('Jordan · East')) return x>-299 && (z>-206 || Math.abs(Math.cos(yaw))<0.54)
  return true
}
