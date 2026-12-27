// Reprojected controls, in game metres. See north-walk.json for survey
// vertices and levels. The HKCEC door is on the older wacWalk bridge.
// Descend there to the H2 platform, never snap through to the driveway.
import {platforms} from './islandLayout.ts'
import {crossRoad} from './crossHarbourLayout.ts'
import {tamar} from './admiraltyLayout.ts'
import {clamp,gap,local,type Point} from './road.ts'
import type {Node} from './network.ts'

const p=(x:number,z:number,y=.22)=>({x,z,y})
const start=platforms[1].at(-1)!
export const harbourRefuge=crossRoad[3][1],lungHop=crossRoad[3][90]
const at=(q:typeof lungHop,v:number)=>({...local(q,0,v),y:.22})
const [south,tip,far,north]=[-8.28,-.89,.89,9.32].map(v=>at(harbourRefuge,v))
const [kerb,islet,near,opposite,second,after]=[22,15,8.62,-8.62,-14,-20.5].map(v=>at(lungHop,v))
// v0–5 is a separate spur to the forecourt. The first two warnings
// crossing Harbour Road share a short, raised central refuge.
const before=p(940.73,-28.6),turn=p(940.52,-24.94)
const gate=p(924,-36.6),end=p(923.6,-34.3),inlet=p(923.38,-28.45)
const a=p(921,8.76),b=p(915,8.76,3.26),c=p(906,38,3.26),d=p(903.5,45,6.6)
const e=p(881,56,6.6),f=p(884,71)
const landing=p(875,61,3.42),bend=p(878,66.68,3.42)
const g=p(883,98),h=p(881,106),i=p(877,135),j=p(872,141)
const k=p(839,226),l=p(836,233)
// Keep the promenade on the deck until it's clear of both H2 lanes.
// The second fork folds back down past the garden, joining the old path
// beside the pond. The two public access points are distinct nodes.
const toe=p(818,236),top=p(808.9,254.2,6.6),fork=p(805,260,6.6)
const head=p(781,273,6.6),water=p(755,271),wall=p(750.63,265.22)
const high=p(825,260,6.6),low=p(833,271),garden=p(821.6,276)
export const expoStairs:[Node,Node][]=[[a,b],[c,d],[e,landing],[bend,f]]
export const expoSlopes:[Node,Node][]=[[toe,top],[head,water],[high,low]]
export const expoCrossings:[Node,Node][]=[
  [end,inlet],[g,h],[i,j],[kerb,islet],[near,opposite],[second,after],[k,l],
  [before,turn],[south,tip],[far,north],
]
export const expoRoads=['港灣道','龍景街','龍匯道','龍合街','龍合街','龍合街','立法會道','港灣道','港灣道','港灣道']
export const expoLights=(i:number)=>i>=3&&i<=5
export const expoPaths:Node[][]=[
  [start,before],[turn,south],[tip,far],[gate,end],[inlet,north],[north,p(922.35,-5),p(924,8.76),a],
  [b,p(911.8,8.76,3.26),p(912,17,3.26),p(908.5,31,3.26),c],[d,p(902.43,48,6.6),p(896,50,6.6),e],
  [f,p(887,73.16),p(883,87),g],[h,p(880,125),i],[j,kerb],[islet,near],[opposite,second],
  [after,p(863,217),p(855,225),k],[l,p(823,230),toe],[top,p(807,258,6.6),fork],
  [fork,p(795,268,6.6),p(788,274,6.6),head],[water,wall],
  [fork,p(814,257.6,6.6),p(822.6,256.7,6.6),high],[low,p(835.9,275),p(832,276),garden,tamar],[landing,p(872,63.5,3.42),p(875,64.52,3.42),bend],
]
export const expoPorts:[string,Node][]=[
  ['會展車道旁',gate],['港灣道天橋',d],['分域碼頭街',h],['龍合街安全島',near],
  ['立法會道',l],['添馬公園平台',fork],['金鐘海濱',wall],
]
const sections=expoPaths.flatMap((way,id)=>way.slice(1).map((b,i)=>{
  const a=way[i],len=gap(a,b)
  return {a,len,u:(b.x-a.x)/len,v:(b.z-a.z)/len,r:id===2?.37:id===19?.88:1.16}
}))
export function expoWalkable(x:number,z:number,y:number){
  if(z< -39||z>284||x<749||x>943)return false
  for(const {a,len,u,v,r} of sections){
    if(Math.abs((a.y??.22)-y)>.012)continue
    const dx=x-a.x,dz=z-a.z,k=Math.min(len,Math.max(0,dx*u+dz*v))
    if((dx-k*u)**2+(dz-k*v)**2<r*r)return true
  }
  return false
}
export function expoYaw({x,z}:Point){
  if(x<746||x>944||z< -38||z>285||x>850&&z>245)return
  const sea=clamp((809-x)/40),bridge=clamp(1-Math.abs(z-52)/20)
  if(z<46)return -1.34+2.87*clamp((z+38)/21)-3.91*clamp((z-19)/27)
  return -1.51-1.09*bridge-.76*clamp(1-Math.abs(z-166)/42)-.38*clamp((z-226)/41)-2.44*sea
}
export function expoReserve({x,z}:Point){
  return x>743&&x<927&&z> -39&&z<295||x>=927&&x<=944&&z> -31&&z< -13
}

// The median is narrower than a full pavement. Return to kerb height
// before reaching it, even if the crossing was resumed from a save.
export function expoSurface(q:Point,arm:number){
  const small=arm!==4
  const axis=small?harbourRefuge:lungHop
  const v=Math.abs((q.x-axis.x)*Math.sin(axis.yaw)+(q.z-axis.z)*Math.cos(axis.yaw))
  const t=clamp(Math.max((v-5.85)/.089,small?(1.018-v)/.09:0))
  return .02+.2*t
}
