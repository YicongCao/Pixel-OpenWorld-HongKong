import type { Point } from './road.ts'

export const setback=2.52
export const aisleFraction=.34

// The camera trails the seated player in the aisle. Only cut an intervening
// upper-deck sprite for that shot. The seat stays occupied in the simulation.
export function inShot(seat:Point,x:number,z:number){
  const along=(seat.x-x)/setback
  if(along<=0||along>=1.08)return false
  const axis=seat.z*(1-along*(1-aisleFraction))
  return Math.abs(z-axis)<.44
}
