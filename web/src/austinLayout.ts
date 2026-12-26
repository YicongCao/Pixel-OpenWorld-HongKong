import { clamp, type Point } from './road.ts'

// Exit F opens into the public pedestrian subway at S level. Only the last
// segment meets the surface. F and Austin Road West never share a walk node.
export const ausF={x:-213.68,z:12.82,y:-4.1}
export const austinPath:(Point & {y?:number})[]=[
  ausF, {x:-213.68,z:10.4,y:ausF.y}, {x:-206,z:10.4,y:ausF.y},
  {x:-190,z:14.6,y:ausF.y}, {x:-176,z:14.6}, {x:-170,z:14.6},
]
export const austinCross=[austinPath[3],austinPath[4]] as const
export function austinWalkable(x:number,z:number,y=0.22) {
  if(Math.abs(y-0.22)<0.01) return x>=-176 && x<=-170 && Math.abs(z-14.6)<=1.02
  if(Math.abs(y-ausF.y)>0.01 || x < -215.06 || x > -190) return false
  if(Math.abs(x-ausF.x)<1.32 && z>10.4 && z<13.32) return true
  const center=10.4+4.2*clamp((x+206)/16)
  return Math.abs(z-center)<=1.26
}
