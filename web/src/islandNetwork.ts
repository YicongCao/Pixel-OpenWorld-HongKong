import { type Point,waitPoint } from './road.ts'
import { crossPorts, crossPaths, crossRamps, crossStops, crossWalkable, crossYaw } from './crossHarbourLayout.ts'
import { admiraltyPaths, admiraltyRamps, admiraltyWalkable, admiraltyYaw, tamar } from './admiraltyLayout.ts'
import { islandPorts, islandPaths, islandRamps, islandWalkable, islandYaw } from './islandLayout.ts'
import { admA, cabC, cenA, wacA5 } from './islandRailLayout.ts'

export const [interchange,elizabeth,hkcec,star]=crossStops
export const nextPaths=[...crossPaths,...admiraltyPaths,...islandPaths]
export const nextRamps=[...crossRamps,...admiraltyRamps,...islandRamps]
export const newPlaces:[string, Point & {y?:number}][]=[
  ...crossPorts, ...islandPorts,
  ['銅鑼灣站 C',cabC],['灣仔站 A5',wacA5],['金鐘站 A',admA],['中環站 A',cenA],
  ['添馬公園',tamar],
  ...crossStops.slice(1).map(s=>[s.name,waitPoint(s)] as [string,Point]),
]
export function nextWalkable(x:number,z:number,y:number) {
  if(z<-545 && x<0)return crossWalkable(x,z,y)
  if(x<430||x>1230)return false
  return admiraltyWalkable(x,z,y)||islandWalkable(x,z,y)
}
export function nextYaw(p:Point & {y:number}) {
  if(p.z<-540 && p.x<0)return crossYaw(p)
  if(p.x<430)return
  if(p.z>260 && p.z<348 && p.x>800 && p.x<960)return admiraltyYaw(p)
  return islandYaw(p)
}
