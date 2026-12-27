// Staged from hung-hom-walk.json. Keep the two cautionary crossings and
// covered fork. Shift the western pavement inland of the live H2 curve.
import { eastPaths } from './eastLinksLayout.ts'
import { crossPaths } from './crossHarbourLayout.ts'
import { clamp,gap } from './road.ts'
import type { Node } from './network.ts'

const street=(x:number,z:number,y=.22)=>({x,z,y})
const from=(p:Node)=>street(p.x,p.z,p.y)
const deck=(x:number,z:number)=>street(x,z,6.82)
const hotel=street(45,-512),refuge=street(39,-512),corner=street(28.8,-512)
export const museumArms=[[hotel,refuge],[refuge,corner]] satisfies [Node,Node][]
export const hungStairs=[
  [street(-38,-507),deck(-51,-504)],
  [street(-89.65,-531.85),deck(-76.7,-528.66)],
] satisfies [Node,Node][]
const [[foot,head],[stop,landing]]=hungStairs
const branch=deck(-74,-528)
export const hungPaths=[
  [from(eastPaths[5][0]),street(56,-497),street(50,-505),hotel],
  [corner,street(14,-516),street(-1,-515),street(-24,-510.5),foot],
  [head,deck(-53.55,-503.41),deck(-58,-510),deck(-66,-520),branch],
  [branch,deck(-71,-542),deck(-67,-558),from(crossPaths[3][1])],
  [stop,street(-91.93,-532.41),from(eastPaths[0][1])],
  [landing,branch],
]
export const hungPorts:[string,Node][]=[['科學館徑',foot],['暢運道天橋',branch]]
const lanes=hungPaths.flatMap(path=>path.slice(1).map((b,i)=>{
  const a=path[i],d=gap(a,b)
  return {a,d,u:(b.x-a.x)/d,v:(b.z-a.z)/d}
}))
export function hungWalkable(x:number,z:number,y:number){
  if(z> -481||z< -574||x< -94||x>67)return false
  if(Math.abs(y-.22)<.02&&Math.hypot(x-refuge.x,z-refuge.z)<1.08)return true
  for(const {a,d,u,v} of lanes){
    if(Math.abs(a.y-y)>.02)continue
    const dx=x-a.x,dz=z-a.z,k=Math.min(d,Math.max(0,dx*u+dz*v))
    if((dx-k*u)**2+(dz-k*v)**2<1.23**2)return true
  }
  return false
}
export function hungYaw({x,z,y=.22}:Node){
  if(z> -482||z< -572||x< -92||x>66)return
  if(x>=-52&&z> -520)return -1.02-(Math.PI-1.02)*clamp((62-x)/22)
  if(x< -52&&x> -87&&z> -537&&y>.23)
    return Math.PI-.54*clamp((-x-52)/22)-1.35*clamp((-z-528)/9)
  if(y>6.7&&x> -77&&x< -60&&z<= -537)
    return 1.25-.46*clamp((-z-559)/13)
}
