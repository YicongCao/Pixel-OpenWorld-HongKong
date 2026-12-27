import {tstYaw} from './starTstLayout.ts'
import {centralYaw} from './starCentralLayout.ts'
import {piers,sailNames} from './starTrip.ts'
import {tramIslands,islandYaw} from './tramIsland.ts'
import {tramNames} from './tramRide.ts'
import {peking} from './transit.ts'
import {westIndoorYaw,ausPublic,wekHall,wekBridge,elementsOne,elementsTwo} from './westWalkLayout.ts'
import {gamesWalk} from './westLayout.ts'
import {newPlaces,nextYaw} from './islandNetwork.ts'
import {atSouthPole} from './eastLinksLayout.ts'
import {ausF,austinWalkable,austinCross} from './austinLayout.ts'
import {kowloonRamps,kowloonYaw} from './kowloonDriveLayout.ts'
import {grand,icc,nearNathan,peninsula} from './cityLayout.ts'
import {nathanYaw,ymtC,mokE1,nathanMarket} from './nathanLayout.ts'
import {waitPoint} from './road.ts'
import { unpaidPath, unpaidWalkable, unpaidYaw } from './unpaidLayout.ts'
import { jordanPath,jordanCafe,jordanYaw } from './jordanLayout.ts'
import { westPath, westPalacePath, westStop } from './westLayout.ts'
import { haiphongPath, haiphongWalkable } from './haiphongLayout.ts'
import { clamp, gap, type Point } from './road.ts'
import harbour from '../../data/blocks/tst-canton-demo/harbour-links.json' with {type:'json'}

const location = (values: number[]) => ({x:values[0], z:values[1]})
export const jTop = location(harbour.design.authoredN2.jRampTop)
export const southLift = location(harbour.design.authoredN2.southLift)
export const passageY = -4.1
export const jLower = {x:236, z:jTop.z, y:passageY}
export const liftBottom = {...southLift, y:passageY}
export const a1 = haiphongPath[haiphongPath.length-1]
export const pier = {x:265,z:46}
export const shore = {x:290.5,z:-189.63}
export const clockTower = {x:271,z:6}
export const culture = {x:243,z:-40}
export const benches = [21,-46,-93,-156,-234]
export const promenadeLanes = [46,6,-128,-189.63]
export const marketGate = {x:26.0655,z:-2.8}
export const manley = {x:4.5,z:-2.8}
export const northTrees = [-21,-38,-56,-68,-83,-105,-125,-166,-179,-200,-252,-266,-286]
export const southTrees = [63,31,17,-14,-29,-52,-64,-90,-102,-113,-143,-164,-214,-225,-245,-272,-290]
const trees = [...northTrees.map(z=>({x:226.5,z})),...southTrees.map(z=>({x:240.3,z}))]
export const ports = new Map([
  ['草地球場邊',gamesWalk.at(-1)!],['柯士甸站 F',ausF],['圓方 · 天橋',kowloonRamps[0][1]],['藝術廣場平台',kowloonRamps[2][1]],
  ['半島酒店',waitPoint(peninsula)],['油麻地站 C',ymtC],['油麻地街市',nathanMarket.at(-1)!],
  ['旺角站 E1',mokE1],['雅蘭中心',waitPoint(grand)],['環球貿易廣場',waitPoint(icc)],
  ['西九文化區站',westPath[0]],['藝術公園',westPath[6]],['香港故宮文化博物館',westPalacePath.at(-1)!],['M+ 前地',westPath.at(-1)!],
  ['佐敦站 B1',jordanPath[0]],['德成街 · 鍋心',jordanPath.at(-1)!],['德成街 · 咖啡店',jordanCafe],
  ['尖沙咀站 · 中間道通道',unpaidPath.at(-1)!],['尖東站 J · 地面',jTop],['尖東站 J · 地下',jLower],['海濱長廊',shore],['文化中心',culture],
  ['鐘樓',clockTower],['天星碼頭',pier],['海防道',marketGate],['尖沙咀站 A1',a1],['文利大廈',manley],...newPlaces,
  ['北京道站',waitPoint(peking)],['柯士甸站 C',ausPublic.at(-2)!],['香港西九龍站 A',wekHall[0]],
  ['香港西九龍站 M',wekBridge[4]],['圓方 · 西九龍站入口',elementsOne[0]],['圓方 · 金區',elementsTwo.at(-3)!],
  ...piers.map((p,i):[string,typeof p]=>[sailNames[i],p]),
  ...tramIslands.map((s,i):[string,typeof s.wait]=>[tramNames[i],s.wait]),
])

export function subWalkable(x:number,z:number) {
  return unpaidWalkable(x,z) || x >= 235.6 && x <= 254.3 && z>=-192.2 && z<=-188.65
}
export function harbourWalkable(x:number, z:number) {
  if (haiphongWalkable(x,z)) return true
  if(x>=224 && x<=243 && Math.abs(z-21.6)<1.45) return true
  const north = x>=220.9 && x<=226.94 && z>=-296 && (z<=-1.6 || (z>=12.4 && z<=67))
  const south = x>=239.85 && x<=245.55 && z>=-296 && z<=69
  if (north || south) {
    if (trees.some(p=>Math.abs(x-p.x)<.9 && Math.abs(z-p.z)<.88)) return false
    if (south && atSouthPole(x,z)) return false
    if (north && x>226.25 && Math.abs(z+235.01)<.85) return false
    if (Math.abs(z+191)<2.45 && x<222.6) return false
    return true
  }
  if (x>=245 && x<=295.3 && promenadeLanes.some(c=>Math.abs(z-c)<=2.06)) return true
  return x>=286.78 && x<=295.3 && z>=-296 && z<=69 &&
    !benches.some(c=>Math.abs(x-287.1)<.78 && Math.abs(z-c)<1.58)
}

export function streetYaw(p:Point & {y:number}, west:boolean, bay=false) {
  const next=tstYaw(p)??centralYaw(p)??islandYaw(p)??westIndoorYaw(p)??nextYaw(p)
  if(next!==undefined)return next
  if(p.x<-165&&p.z>5&&p.z<25)return Math.PI
  if (p.y<0) return unpaidYaw(p.x,p.z)
  if (p.x<-124 && p.z>335 && p.z<411)return kowloonYaw(p.x,p.z)
  if(p.x>181 && p.x<220 && p.z<-68 && p.z>-75)return Math.PI
  if(nearNathan(p)&&p.x<220) return nathanYaw(p.x,p.z)
  if (p.x<-180 && p.z<-150) return jordanYaw(p.x,p.z)
  if (p.z>370) {
    if (p.z>554) return -Math.PI
    if (p.x<-170) return westStop.yaw
    if (p.x>-137) return bay ? -Math.PI/2 : Math.PI/2
    return 0
  }
  if (p.x>239) return p.x>=285 && !bay ? Math.PI/2 : -Math.PI/2
  if (p.x>=220) return Math.PI/2
  if (p.x>19 && p.x<80 && p.z<-19.5) {
    return -1.25*clamp((-p.z-19.5)/16) - 1.96*clamp((-p.z-119)/17)
  }
  return west ? Math.PI : 0
}
export const linkNearby = (p:Point & {y:number}) =>
  p.y<0 ? gap(p,liftBottom)<3.3 ? southLift : gap(p,jLower)<3.3 ? jTop : undefined :
    gap(p,southLift)<2.8 ? liftBottom : gap(p,jTop)<2.8 ? jLower : undefined

// Only these three entrances lead to the cutaway below the Kowloon
// waterfront. An escalator on a different street also uses phase 'ramp'.
export function harbourBelow(p:Point & {y:number},phase:string){
  const {x,y,z}=p
  if(phase==='ramp'){
    if(x>=jTop.x-.01&&x<=jLower.x+.01&&Math.abs(z-jTop.z)<.01)return true
    if(x>=austinCross[0].x-.01&&x<=austinCross[1].x+.01&&Math.abs(z-austinCross[0].z)<.01)return true
  }
  if(phase==='lift'&&gap(p,southLift)<.01)return true
  return Math.abs(y-passageY)<.01&&(subWalkable(x,z)||austinWalkable(x,z,y))
}
