import {taiCrossings,taiRoads} from './taiWaiLayout.ts'
import {chaterCrossings,chaterRoads,chaterGreen} from './chaterLayout.ts'
import {expoCrossings,expoRoads} from './expoLayout.ts'
import {expoGreen} from './expoTraffic.ts'
import {lockClear,lockCrossings,lockGreen,lockRoads} from './lockhartLayout.ts'
import {southCrossings} from './southLayout.ts'
import {deepGreen} from './deepWaterSignal.ts'
import {repulseGreen} from './repulseSignal.ts'
import {museumArms} from './hungHomLayout.ts'
import {islandGreen,islandWalkable} from './tramIsland.ts'
import {modyCrossings,modyGreen} from './modyWalkLayout.ts'
import {driveCrossing} from './resortLayout.ts'
import { wanCrossings } from './wanChaiLayout.ts'
import { wanMarketCrossings,wanMarketClear } from './wanMarketLayout.ts'
import { wanCanCross } from './wanTramLayout.ts'
import {sspCrossings,sspRoads,sspGreen} from './sspLayout.ts'
import {princeCrossings,princeRoads,princeGreen} from './princeLayout.ts'
import { mongKokClear, mongKokCrossings } from './mongKokLayout.ts'
import { gap, type Point } from './road.ts'
import type { Node } from './network.ts'
import type { Facing } from './walk.ts'

type Crossing=[Node,Node]
const signals=(pairs:Crossing[],names:string[])=>pairs.map(([a,b],i)=>{
  const len=gap(a,b)
  return {a,b,len,x:(b.x-a.x)/len,z:(b.z-a.z)/len,name:names[i]}
})
const mongKok=signals(mongKokCrossings,
  ['西洋菜南街','奶路臣街','西洋菜南街','花園街','花園街','花園街','奶路臣街','奶路臣街'])
const tram=signals(wanCrossings,wanCrossings.map(()=>'莊士敦道'))
const queen=signals(wanMarketCrossings,['皇后大道東'])
const drive=signals([driveCrossing],['迪欣路'])
const mody=signals(modyCrossings,['麼地里','麼地里'])
// Southern crossings are already graph edges in network.ts.
const south=signals(southCrossings,['赤柱村道','淺水灣道','香島道'])
const museum=signals(museumArms,['科學館道','科學館道'])
const lockhart=signals(lockCrossings,lockRoads)
const expo=signals(expoCrossings,expoRoads)
const chater=signals(chaterCrossings,chaterRoads)
const prince=signals(princeCrossings,princeRoads)
const ssp=signals(sspCrossings,sspRoads)
const tai=signals(taiCrossings,taiRoads)
const all=[...tai,...ssp,...prince,...chater,...expo,...lockhart,...museum,...mody,...mongKok,...tram,...queen,...drive]
export const sideCrossings=all.map(({a,b})=>[a,b] as Crossing)

function district(x:number,z:number){
  if(x< -3000)return tai
  if(x< -987&&x> -1245&&z< -204&&z> -363)return prince
  if(x< -1231&&x> -1570&&z> -203&&z<30)return ssp
  if(x>2300)return south
  if(x>714&&x<942&&z>316&&z<633)return chater
  if(x>800&&x<950&&z> -40&&z<240)return expo
  if(x>985&&x<1122&&z> -471&&z< -126)return lockhart
  if(x>26&&x<48&&z> -515&&z< -509)return museum
  if(x>97&&x<119&&z> -432&&z< -402)return mody
  if(x< -1970&&x> -1985&&z>5802&&z<5830)return drive
  if(x>1080&&x<1160&&z> -130&&z<61)return tram
  if(x>1230&&x<1260&&z> -52&&z< -30)return queen
  if(x< -900&&x> -980&&z< -201&&z> -290)return mongKok
}

// Protect only the interior of a crossing, leaving its two pavements free
// for manual turns and for the route planner to attach a starting position.
export function inCrossing(x:number,z:number) {
  if(x>1080&&x<1160&&islandWalkable(x,z,.22))return false
  return !!district(x,z)?.some(s=>{
    const u=x-s.a.x,v=z-s.a.z,d=u*s.x+v*s.z
    return d>1.15&&d<s.len-1.15&&Math.abs(v*s.x-u*s.z)<1.87
  })
}

// At a corner either arm can be selected by facing it. Direction is in
// world coordinates after journey.ts has applied the street camera yaw.
export function crossingFrom(p:Node & {facing:Facing}){
  const list=district(p.x,p.z)
  if(!list)return
  const dx=Number(p.facing==='right')-Number(p.facing==='left')
  const dz=Number(p.facing==='front')-Number(p.facing==='back')
  let best=-Infinity,arm
  for(const s of list)for(const a of [s.a,s.b]){
    const d=gap(a,p)
    if(d>1.86||Math.abs((a.y??.22)-(p.y??.22))>.14)continue
    const score=(a===s.a?1:-1)*(dx*s.x+dz*s.z)-d*.27
    if(score>best){best=score;arm={target:a===s.a?s.b:s.a,name:s.name}}
  }
  return arm
}

export function activeArm(p:Point,end:Point,arms:Crossing[]) {
  const index=arms.findIndex(([a,b])=>{
    const start=gap(a,end)<.01?b:gap(b,end)<.01?a:undefined
    return start&&gap(start,p)+gap(p,end)-gap(start,end)<.01
  })
  return index<0?undefined:index
}

export function crossingWindow(p:Point,target:Point,time:number) {
  if(district(p.x,p.z)===ssp){
    const i=activeArm(p,target,sspCrossings)
    return i===undefined||sspGreen(i,time,gap(p,target)/3.45+.32)
  }
  if(district(p.x,p.z)===prince){
    const i=activeArm(p,target,princeCrossings)
    return i===undefined||princeGreen(i,time,gap(p,target)/3.45+.32)
  }
  if(district(p.x,p.z)===chater){
    const i=activeArm(p,target,chaterCrossings)
    return i===undefined||chaterGreen(i,time)&&chaterGreen(i,time+gap(p,target)/3.45+.32)
  }
  if(district(p.x,p.z)===expo){
    const i=activeArm(p,target,expoCrossings)
    return i===undefined||expoGreen(i,time,gap(p,target)/3.45+.32)
  }
  if(district(p.x,p.z)===lockhart){
    const i=activeArm(p,target,lockCrossings)
    return i===undefined||lockGreen(i,time)&&lockGreen(i,time+gap(p,target)/3.45+.32)
  }
  if(p.x>2300){
    const arm=activeArm(p,target,southCrossings)
    if(arm===1)return repulseGreen(time,gap(p,target)/3.45+.32)
    if(arm===2)return deepGreen(time)&&deepGreen(time+gap(p,target)/3.45+.32)
  }
  if(district(p.x,p.z)===mody&&activeArm(p,target,modyCrossings)!==undefined)
    return modyGreen(time)&&modyGreen(time+gap(p,target)/3.45+.32)
  if(district(p.x,p.z)!==tram)return true
  const island=islandGreen(p,target,time,gap(p,target)/3.45+.32)
  if(island!==undefined)return island
  const arm=activeArm(p,target,wanCrossings)
  return arm===undefined||wanCanCross(target.z,time,gap(p,target)/3.45+.32)
}

export function sideStreetClear(x:number,z:number,time:number) {
  const list=district(x,z)
  if(list===lockhart)return lockClear(x,z,time,.61)
  if(list===queen)return wanMarketClear(x,z,time)
  if(list===mongKok)return mongKokClear(x,z,time,.67)
  return true
}
