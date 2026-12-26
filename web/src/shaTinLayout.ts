import {clamp, local, type Point} from './road.ts'

// Station, Phase 1, civic terrace and Lek Yuen Bridge share a near-straight
// pedestrian axis. Heights are stage levels, not survey elevations.
export const shtA3 = {x:-3960.78,z:-1542.84,y:6.6}
export const shaTinAxis = {...shtA3,yaw:.703}
const node=(u:number,v:number,y:number)=>({...local(shaTinAxis,u,v),y})
export const newTown = node(37.89,.98,6.6)
export const townHall = node(94.26,5.92,6.6)
export const shaTinPark = node(173.72,13.38,.22)
export const shaTinPaths = [
  [shtA3,node(23.67,.5,6.6),newTown,node(43.84,1.77,6.6)],
  [node(48.55,1.84,3.4),node(57.1,3.78,3.4),node(64.46,6.57,3.4),node(75.66,5.78,3.4)],
  [node(85.47,5.84,6.6),townHall,node(100.7,11.24,6.6),node(118.97,14,6.6),
    node(119.9,23.05,6.6),node(127.33,23.43,6.6)],
  [node(137.41,23.32,.22),node(140.89,28.03,.22),node(159.81,13.3,.22),shaTinPark],
]
export const shaTinRamps=shaTinPaths.slice(1).map((path,i):[typeof shtA3,typeof shtA3]=>
  [shaTinPaths[i].at(-1)!,path[0]])

export function shaTinWalkable(x:number,z:number,y=.22) {
  if(x<-3963||x>-3815||z<-1650||z>-1540)return false
  return shaTinPaths.some(path=>Math.abs(y-path[0].y)<.02 && path.some((b,i)=>{
    if(!i)return false
    const a=path[i-1],dx=b.x-a.x,dz=b.z-a.z
    const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))
    return Math.hypot(x-a.x-t*dx,z-a.z-t*dz)<1.49
  }))
}
export function shaTinYaw(p:Point) {
  const u=(p.x-shtA3.x)*Math.cos(shaTinAxis.yaw)-(p.z-shtA3.z)*Math.sin(shaTinAxis.yaw)
  return shaTinAxis.yaw+.83*clamp((12-u)/12)-.32*clamp((u-70)/20)+.42*clamp((u-95)/23)-1.55*clamp((u-139)/29)
}
