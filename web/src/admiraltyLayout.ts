import { admA } from './islandRailLayout.ts'
import { type Point, clamp } from './road.ts'

type Node=Point & {y?:number}
const landing=(x:number,z:number)=>({x,z,y:6.6})
const rise={x:934.4,z:330.2}, gate=landing(921.9,320.4)
const over=landing(908.74,306.83), drop=landing(883.6,309.6), park={x:867,z:305}
export const tamar={x:815.4,z:274.5}
export const admiraltyPaths:Node[][]=[
  [admA,{x:936.04,z:330.9},rise],
  [gate,over,landing(901.1,310.7),drop],
  [park,{x:850,z:292},{x:832.8,z:277.4},tamar],
]
export const admiraltyRamps:[Node,Node][]=[[rise,gate],[drop,park]]

export function admiraltyWalkable(x:number,z:number,y=.22) {
  if(x<813 || x>943 || z<272 || z>334) return false
  return admiraltyPaths.some(path=>Math.abs(y-(path[0].y??.22))<.01 && path.some((p,i)=>{
    if(!i) return false
    const a=path[i-1],dx=p.x-a.x,dz=p.z-a.z
    const f=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))
    return Math.hypot(x-a.x-dx*f,z-a.z-dz*f)<1.52
  }))
}
export const admiraltyYaw=(p:Point)=>-.51-clamp((p.x-903)/34)*1.061-clamp((877-p.x)/43)*1.44
