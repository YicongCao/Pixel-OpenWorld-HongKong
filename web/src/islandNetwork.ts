import { ocpA,southPaths,southRamps,southPorts,southWalkable,southYaw,southStops } from './southLayout.ts'
import { eastPorts,eastPaths,eastRamps,eastWalkable,eastYaw } from './eastLinksLayout.ts'
import { shtA3,newTown,shaTinPark,townHall,shaTinPaths,shaTinRamps,shaTinWalkable,shaTinYaw } from './shaTinLayout.ts'
import { type Point,waitPoint } from './road.ts'
import { crossPorts, crossPaths, crossRamps, crossStops, crossWalkable, crossYaw } from './crossHarbourLayout.ts'
import { admiraltyPaths, admiraltyRamps, admiraltyWalkable, admiraltyYaw, tamar } from './admiraltyLayout.ts'
import { islandPorts, islandPaths, islandRamps, islandWalkable, islandYaw } from './islandLayout.ts'
import { admA, cabC, cenA, wacA5 } from './islandRailLayout.ts'

export const [interchange,elizabeth,hkcec,star]=crossStops
export const nextPaths=[...southPaths,...eastPaths,...shaTinPaths,...crossPaths,...admiraltyPaths,...islandPaths]
export const nextRamps=[...southRamps,...eastRamps,...shaTinRamps,...crossRamps,...admiraltyRamps,...islandRamps]
export const newPlaces:[string, Point & {y?:number}][]=[
  ['海洋公園站 A',ocpA],...southPorts,
  ...southStops.map((s,i)=>[s.name+(i===1||i===2?' · 往赤柱':i>6?' · 往海洋公園':'')+'站',waitPoint(s)] as [string,Point]),
  ...eastPorts, ...crossPorts, ...islandPorts,
  ['沙田站 A3',shtA3],['新城市廣場',newTown],['沙田大會堂',townHall],['沙田公園',shaTinPark],
  ['銅鑼灣站 C',cabC],['灣仔站 A5',wacA5],['金鐘站 A',admA],['中環站 A',cenA],
  ['添馬公園',tamar],
  ...crossStops.slice(1).map(s=>[s.name,waitPoint(s)] as [string,Point]),
]
export function nextWalkable(x:number,z:number,y:number) {
  if(x>2300)return southWalkable(x,z,y)
  if(x<-3000)return shaTinWalkable(x,z,y)
  if(eastWalkable(x,z,y))return true
  if(z<-545 && x<0)return crossWalkable(x,z,y)
  if(x<430||x>1230)return false
  return admiraltyWalkable(x,z,y)||islandWalkable(x,z,y)
}
export function nextYaw(p:Point & {y:number}) {
  if(p.x>2300)return southYaw(p)
  if(p.x<-3000)return shaTinYaw(p)
  const east=eastYaw(p)
  if(east!==undefined)return east
  if(p.z<-540 && p.x<0)return crossYaw(p)
  if(p.x<430)return
  if(p.z>260 && p.z<348 && p.x>800 && p.x<960)return admiraltyYaw(p)
  return islandYaw(p)
}
