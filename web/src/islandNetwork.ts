import {taiPaths,taiRamps,taiPorts,taiWalkable,taiYaw} from './taiWaiLayout.ts'
import {airLakePorts} from './airLakeAccess.ts'
import {chaterPaths,chaterPorts,chaterStairs,chaterWalkable,chaterYaw} from './chaterLayout.ts'
import {expoPaths,expoPorts,expoStairs,expoSlopes,expoWalkable,expoYaw} from './expoLayout.ts'
import {lockPaths,lockPorts,lockWalkable,lockYaw} from './lockhartLayout.ts'
import {hungPaths,hungPorts,hungStairs,hungWalkable,hungYaw} from './hungHomLayout.ts'
import {modyPaths,modyStairs,modyWalkable,modyYaw} from './modyWalkLayout.ts'
import {shuttleFootways,shuttlePorts,shuttleWalkable} from './resortDriveWalk.ts'
import {bbiPaths,bbiRamps,bbiWalkable,bbiYaw} from './lantauBBILayout.ts'
import { flightPavements,flightWalkable,flightStops,atFlightStop } from './flyoverService.ts'
import { wanPaths,wanPorts,wanRamps,wanWalkable,wanYaw } from './wanChaiLayout.ts'
import { wanMarketPaths,wanMarketPorts,wanMarketRamps,wanMarketWalkable,wanMarketYaw } from './wanMarketLayout.ts'
import { mokD3,waiFung,argylePaths,argyleWalkable,argyleYaw } from './argyleLayout.ts'
import {sspPaths,sspPorts,sspWalkable,sspYaw} from './sspLayout.ts'
import {princePaths,princeRamps,princeWalkable,princeYaw,princePorts} from './princeLayout.ts'
import { mokE2,mongKokPaths,mongKokRamps,mongKokWalkable,mongKokPorts,mongKokYaw } from './mongKokLayout.ts'
import { disA,disWalk,disHub,disLake,resortPaths,resortRamps,resortWalkable,resortYaw } from './resortLayout.ts'
import { airA,airD,airBus,airWindow,airArrivals,airDepartures,airKerb,
  airportPaths,airportRamps,airportWalkable,airportYaw } from './airportLayout.ts'
import {hokA,kowD1,plaza,terminalPaths,terminalWalkable,terminalYaw} from './cityTerminalsLayout.ts'
import { ocpA,southPaths,southRamps,southPorts,southWalkable,southYaw,southStops } from './southLayout.ts'
import { eastPorts,eastPaths,eastRamps,eastWalkable,eastYaw } from './eastLinksLayout.ts'
import {shaRiverPaths,shaRiverRamps,shaRiverWalkable,shaRiverYaw,shaRiverPorts} from './shaRiverLayout.ts'
import { shtA3,newTown,shaTinPark,townHall,shaTinPaths,shaTinRamps,shaTinWalkable,shaTinYaw } from './shaTinLayout.ts'
import { type Point,waitPoint } from './road.ts'
import { crossPorts, crossPaths, crossRamps, crossStops, crossWalkable, crossYaw } from './crossHarbourLayout.ts'
import { admiraltyPaths, admiraltyRamps, admiraltyWalkable, admiraltyYaw, tamar } from './admiraltyLayout.ts'
import { islandPorts, islandPaths, islandRamps, islandWalkable, islandYaw } from './islandLayout.ts'
import { admA, cabC, cenA, wacA5 } from './islandRailLayout.ts'

export const [interchange,elizabeth,hkcec,star]=crossStops
export const nextPaths=[...bbiPaths,...shuttleFootways,...flightPavements,...wanPaths,...chaterPaths,...expoPaths,...lockPaths,...wanMarketPaths,...argylePaths,...mongKokPaths,...princePaths,...sspPaths,...resortPaths,...airportPaths,...terminalPaths,...southPaths,...eastPaths,...hungPaths,...modyPaths,...shaTinPaths,...shaRiverPaths,...taiPaths,...crossPaths,...admiraltyPaths,...islandPaths]
export const nextRamps=[...bbiRamps,...chaterStairs,...expoStairs,...expoSlopes,...wanRamps,...wanMarketRamps,...mongKokRamps,...princeRamps,...resortRamps,...airportRamps,...southRamps,...eastRamps,...hungStairs,...modyStairs,...shaTinRamps,...shaRiverRamps,...taiRamps,...crossRamps,...admiraltyRamps,...islandRamps]
export const newPlaces:[string, Point & {y?:number}][]=[
  ...wanPorts,...chaterPorts,...expoPorts,...lockPorts,...wanMarketPorts,...shuttlePorts,
  ['旺角站 D3',mokD3],['惠豐中心',waiFung],
  ['旺角站 E2',mokE2],...mongKokPorts,...princePorts,...sspPorts,
  ['迪士尼站 A',disA],['迎樂路廣場',disWalk],['迪士尼公共運輸交匯處',disHub],['迪欣湖',disLake],...airLakePorts,
  ['機場站 A',airA],['機場站 D',airD],['T1 抵港大堂',airArrivals],['T1 離港大堂',airDepartures],
  ['T1 觀景窗',airWindow],['T1 落客區',airKerb],['機場巴士總站',airBus],
  ['香港站 A',hokA],['九龍站 D1',kowD1],['圓方中庭',plaza],
  ['海洋公園站 A',ocpA],...southPorts,
  ...southStops.map((s,i)=>[s.name+(i===1||i===2?' · 往赤柱':i>6?' · 往海洋公園':'')+'站',waitPoint(s)] as [string,Point]),
  ...eastPorts,...hungPorts, ...crossPorts, ...islandPorts,
  ['沙田站 A3',shtA3],['新城市廣場',newTown],['沙田大會堂',townHall],['沙田公園',shaTinPark],...shaRiverPorts,...taiPorts,
  ['銅鑼灣站 C',cabC],['灣仔站 A5',wacA5],['金鐘站 A',admA],['中環站 A',cenA],
  ['添馬公園',tamar],
  ...crossStops.slice(1).map(s=>[s.name,waitPoint(s)] as [string,Point]),
]
export function nextWalkable(x:number,z:number,y:number) {
  if(Math.abs(y-.22)<.02&&flightWalkable(x,z))return true
  if(bbiWalkable(x,z,y)||shuttleWalkable(x,z,y))return true
  if(z>9800)return airportWalkable(x,z,y)
  if(z>5000)return resortWalkable(x,z,y)
  if(sspWalkable(x,z,y))return true
  if(princeWalkable(x,z,y))return true
  if(argyleWalkable(x,z,y)||mongKokWalkable(x,z,y)||terminalWalkable(x,z,y))return true
  if(chaterWalkable(x,z,y)||expoWalkable(x,z,y)||lockWalkable(x,z,y)||wanWalkable(x,z,y)||wanMarketWalkable(x,z,y))return true
  if(x>2300)return southWalkable(x,z,y)
  if(x<-3000)return shaTinWalkable(x,z,y)||shaRiverWalkable(x,z,y)||taiWalkable(x,z,y)
  if(modyWalkable(x,z,y))return true
  if(hungWalkable(x,z,y)||eastWalkable(x,z,y))return true
  if(z<-545 && x<0)return crossWalkable(x,z,y)
  if(x<430||x>1230)return false
  return admiraltyWalkable(x,z,y)||islandWalkable(x,z,y)
}
export function nextYaw(p:Point & {y:number}) {
  const subway=bbiYaw(p)
  if(subway!==undefined)return subway
  if(Math.abs(p.y-.22)<.021){
    const stop=atFlightStop(p)
    if(stop>0&&stop<7)return flightStops[stop].yaw
  }
  if(p.z>9800)return airportYaw(p)
  if(p.z>5000)return resortYaw(p)
  if(p.x>2300)return southYaw(p)
  if(p.x<-3000)return taiYaw(p)??shaRiverYaw(p)??shaTinYaw(p)
  const market=sspYaw(p)??princeYaw(p)??argyleYaw(p)??mongKokYaw(p)
  if(market!==undefined)return market
  if(p.x>1086&&p.x<1278){
    const down=wanMarketYaw(p)
    if(down!==undefined&&(p.x>=1145||p.y<.21))return down
    const johnston=wanYaw(p)
    if(johnston!==undefined)return johnston
  }
  const chater=chaterYaw(p)
  if(chater!==undefined)return chater
  const expo=expoYaw(p)
  if(expo!==undefined)return expo
  const lockhart=lockYaw(p)
  if(lockhart!==undefined)return lockhart
  const sky=terminalYaw(p,islandYaw(p))
  if(sky!==undefined)return sky
  const east=modyYaw(p)??hungYaw(p)??eastYaw(p)
  if(east!==undefined)return east
  if(p.z<-540 && p.x<0)return crossYaw(p)
  if(p.x<430)return
  if(p.z>260 && p.z<348 && p.x>800 && p.x<960)return admiraltyYaw(p)
  return islandYaw(p)
}
