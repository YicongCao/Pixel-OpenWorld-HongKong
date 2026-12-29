import {wacA3} from './wanChaiLayout.ts'
import {wacD} from './wanMarketLayout.ts'
import {mokD3} from './argyleLayout.ts'
import {mokE2} from './mongKokLayout.ts'
import {disA} from './resortLayout.ts'
import {airA,airD} from './airportLayout.ts'
import {hokA,kowD1} from './cityTerminalsLayout.ts'
import { ocpA } from './southLayout.ts'
import {mkkB} from './princeLayout.ts'
import { shtA3 } from './shaTinLayout.ts'
import { crossPorts } from './crossHarbourLayout.ts'
import {cenA,admA,cabC,wacA5} from './islandRailLayout.ts'
import {ausF} from './austinLayout.ts'
import type { Game } from './journey.ts'
import { a1, jLower, manley, marketGate, jTop, passageY } from './harbourLayout.ts'
import { jordanPath } from './jordanLayout.ts'
import { unpaidPath } from './unpaidLayout.ts'
import { mokE1, ymtC, nathanMarket } from './nathanLayout.ts'
import { arrivalOnly, legDestination, edgeOf, chooseRail, enterRail, stations, tickRail, type RailTrip } from './rail.ts'
import { distance, type Node } from './network.ts'
import { ground } from './walk.ts'

export const tstSouth = unpaidPath.at(-1)!
const b1 = jordanPath[0]
export const portals: Record<string, {station:RailTrip['id'], point:Node, name:string}> = {
  'DIS-A':{station:'DIS',point:disA,name:'迪士尼站 A'},
  'AIR-A':{station:'AIR',point:airA,name:'機場站 A'},
  'AIR-D':{station:'AIR',point:airD,name:'機場站 D'},
  'KOW-D1':{station:'KOW',point:kowD1,name:'九龍站 D1'},
  'HOK-A':{station:'HOK',point:hokA,name:'香港站 A'},
  'OCP-A':{station:'OCP',point:ocpA,name:'海洋公園站 A'},
  'MKK-B':{station:'MKK',point:mkkB,name:'旺角東站 B'},
  'SHT-A3':{station:'SHT',point:shtA3,name:'沙田站 A3'},
  'HUH-D1':{station:'HUH',point:crossPorts[1][1],name:'紅磡站 D1'},
  'CEN-A':{station:'CEN',point:cenA,name:'中環站 A'},
  'ADM-A':{station:'ADM',point:admA,name:'金鐘站 A'},
  'WAC-A5':{station:'WAC',point:wacA5,name:'灣仔站 A5'},
  'WAC-A3':{station:'WAC',point:wacA3,name:'灣仔站 A3'},
  'WAC-D':{station:'WAC',point:wacD,name:'灣仔站 D'},
  'CAB-C':{station:'CAB',point:cabC,name:'銅鑼灣站 C'},
  F:{station:'AUS',point:ausF,name:'柯士甸站 F'},
  C:{station:'YMT',point:ymtC,name:'油麻地站 C'},
  E1:{station:'MOK',point:mokE1,name:'旺角站 E1'},
  'MOK-E2':{station:'MOK',point:mokE2,name:'旺角站 E2'},
  'MOK-D3':{station:'MOK',point:mokD3,name:'旺角站 D3'},
  A1:{station:'TST',point:a1,name:'尖沙咀站 A1'},
  B1:{station:'JOR',point:b1,name:'佐敦站 B1'},
  J:{station:'ETS',point:jLower,name:'尖東站 J'},
  L:{station:'TST',point:tstSouth,name:'尖沙咀站 · 中間道通道'},
}
export function nearbyEntrance(g:Game) {
  return Object.keys(portals).find(id=>id!=='AIR-A'&&distance(g.p,portals[id].point)<2.25)
}
export const spots:Record<string,Node>={
  '旺角站 E1':mokE1,'油麻地站 C':ymtC,'油麻地街市':nathanMarket.at(-1)!,
  '尖東站 J':jTop,'行人隧道':jLower,'尖沙咀站':tstSouth,'佐敦德成街':jordanPath.at(-1)!,
  '佐敦站 B1':b1,'尖沙咀站 A1':a1,'廣東道':marketGate,'文利大廈':manley,
}
export const jordanTrip=['尖東站 J','行人隧道','尖沙咀站','@L','>JOR','^B1','佐敦德成街']
export const returnTrip=['佐敦站 B1','@B1','>TST','^A1','廣東道','文利大廈']

export function stationEntry(g:Game, entrance:string) {
  const portal=portals[entrance]
  if(g.phase!=='foot'|| !portal || entrance==='AIR-A' || distance(g.p,portal.point)>2.3) return false
  g.rail=enterRail(portal.station)
  g.phase='rail'
  g.entrance=entrance
  g.elapsed=0
  g.p.moving=false
  g.error=''
  return true
}

// Airport trains set down on L6. The return platform is on L5, reached by
// walking through the public terminal. Exiting a fresh L5 entry stays on L5.
export function stationExits(r:RailTrip){
  if(r.id==='AIR')return [arrivalOnly(r)?'AIR-A':'AIR-D']
  return Object.keys(portals).filter(id=>portals[id].station===r.id)
}

export function stationExit(g:Game,id:string) {
  const r=g.rail, portal=portals[id]
  if(!r || !portal || !stationExits(r).includes(id) || !['exit','hall'].includes(r.phase)) return false
  const {x,z,y=ground}=portal.point
  Object.assign(g.p,{x,z,y,moving:false,facing:'front'})
  g.phase='foot'
  g.rail=null
  g.entrance=''
  g.elapsed=0
  g.west=false
  g.board=false
  if(!g.itinerary.length) g.speed=1
  return true
}

export function trackRail(g:Game,dt:number,dx:number,dz:number,fast:boolean) {
  const r=g.rail!
  const oldTrips=r.trips
  tickRail(r,dt,dx,dz,fast)
  if(oldTrips!==r.trips) {g.rides++;g.elapsed=0}
  if(r.phase==='exit') {
    const exit=stationExits(r)[0]
    stationExit(g,exit)
  } else if(r.phase==='hall' && g.itinerary.length && g.elapsed>1.9) {
    const command=g.itinerary.shift()!
    if(command.startsWith('>')) {
      chooseRail(r,command.slice(1))
      if(g.rail?.phase!=='hall')return
    } else if(command.startsWith('^')&&stationExit(g,command.slice(1)))return
    g.itinerary=[]
    g.error='接駁已改動，請重新選擇'
  }
}

export const railMessage=(r:RailTrip)=>{
  const dest=stations[edgeOf(r)?.to??r.to].name
  const terminus=stations[r.to].name
  switch(r.phase) {
    case 'hall': return r.id==='AIR'?(arrivalOnly(r)?'機場站 · 離港層':'機場站 · 抵港層'):stations[r.id].name+'站 · 閘外'
    case 'transfer': return stations[r.id].name+'站 · 轉車'
    case 'queue': case 'gateIn': return (r.id==='AIR'?'月台 · 往':'入閘 · 往')+terminus
    case 'down': case 'toPlatform': return '前往月台'
    case 'platform': case 'waiting': return '候車 · 往'+stations[legDestination(r)].name
    case 'boarding': return '上車'
    case 'seated': return (edgeOf(r)?.to===r.id?'到站　':'下一站　')+dest
    case 'leaving': return dest+'站 · 落車'
    default: return r.id==='AIR'?'前往離港大堂':dest+'站 · 出閘'
  }
}

export const safePoint=(id:string)=>portals[id]?.point ?? {...jLower,y:passageY}
