import { flightPavements, flightStops } from './flyoverService.ts'
import { clamp, local, waitPoint, type Point, type Pose, type Station } from './road.ts'

export type BbiNode=Point & {y:number}
export type BbiLink=[BbiNode,BbiNode]
export const bbiEast=flightStops[2]
export const bbiWest:Station={
  id:'td:BUS:stop:10239',name:'青嶼幹線巴士轉乘站',en:'Lantau Link Bus-Bus Interchange',
  x:-2885.97,z:5484.48,yaw:-1.382,
}
export const bbiFloor=.22, bbiSubway=-4.2
export const bbiAt=(q:Pose,u:number,v:number,y=bbiFloor):BbiNode=>({...local(q,u,v),y})
export function bbiRelative(p:Point,q:Pose) {
  const dx=p.x-q.x,dz=p.z-q.z,c=Math.cos(q.yaw),s=Math.sin(q.yaw)
  return {u:dx*c-dz*s,v:dx*s+dz*c}
}

const east=(u:number,v:number,y=bbiFloor)=>bbiAt(bbiEast,u,v,y)
const west=(u:number,v:number,y=bbiFloor)=>bbiAt(bbiWest,u,v,y)
const platform=(p:Point):BbiNode=>({...p,y:bbiFloor})
const descend=(p:BbiNode):BbiNode=>({...p,y:bbiSubway})

// OSM 447055339 is a lit pedestrian tunnel with separate stair and lift
// approaches. Keep the holes clear of the existing curved A21 pavement.
export const bbiRamps:BbiLink[]=[
  [east(-21.12,-10.631),east(-28.67,-10.631,bbiSubway)],
  [west(16.967,-6.111),west(24.517,-6.111,bbiSubway)],
]
const eastLift=east(-34.446,-10.631),westLift=west(30.439,-6.111)
export const bbiLifts:BbiLink[]=[[eastLift,descend(eastLift)],[westLift,descend(westLift)]]
export const bbiEnds=[east(-30.231,-10.631,bbiSubway),west(26.217,-6.111,bbiSubway)]
const [a,b]=bbiEnds
export const bbiAxis={...a,yaw:Math.atan2(a.z-b.z,b.x-a.x)}
export const bbiLength=Math.hypot(a.x-b.x,a.z-b.z)
const eJunction=east(-17.842,-5.719),eStair=east(-19.724,-10.631)
const wJunction=west(13.537,-2.394),wLift=west(30.439,-2.801)
const [start,board,end]=flightPavements[2].map(platform)
const returnBay=platform(waitPoint(bbiWest))

// Each end of the stairs and the lifts belongs to its own level. Only
// bbiRamps and bbiLifts connect floors, even when their projections cross.
export const bbiPaths:BbiNode[][]=[
  [end,board,start,east(-15.28,-2.975),eJunction,east(-18.879,-8.381),eStair,bbiRamps[0][0]],
  [eJunction,east(-21.301,-6.247),east(-26.498,-6.658),east(-31.286,-6.774),east(-34.446,-6.994),eastLift],
  [eStair,east(-19.573,-13.53),east(-26.331,-13.53)],
  [west(-14.877,-1.8),returnBay,west(6.848,-1.8),west(10.826,-2.073),wJunction,
    west(15.121,-3.734),west(15.617,-6.111),bbiRamps[1][0]],
  [wJunction,west(24.12,-2.662),wLift,westLift],
  [wLift,west(34.168,-2.93),west(36.12,-5.633)],
  [bbiRamps[0][1],a,bbiLifts[0][1]],
  [bbiRamps[1][1],b,bbiLifts[1][1]],
  [a,b],
]

const radii=[1.028,.991,.784,1.033,1.024,.942,.874,.874,1.359]
const corridors=bbiPaths.flatMap((walk,i)=>walk.slice(1).map((end,j)=>{
  const p=walk[j],dx=end.x-p.x,dz=end.z-p.z
  return {p,dx,dz,len2:dx*dx+dz*dz,r2:radii[i]**2}
}))
const inBBI=(x:number,z:number)=>x> -2962&&x< -2848&&z>5458&&z<5545
export const bbiBelow=(p:Point & {y?:number})=>inBBI(p.x,p.z)&&(p.y??bbiFloor)<.12

export function bbiWalkable(x:number,z:number,y=bbiFloor){
  if(!inBBI(x,z))return false
  if(Math.abs(y-bbiFloor)<.021){
    const {u,v}=bbiRelative({x,z},bbiWest)
    if(u>=-15.28&&u<=8.581&&v>=-3.751&&v<=(u< -11.7?-1.371:u>7.055?-.913:-.523))return true
  }
  return corridors.some(({p,dx,dz,len2,r2})=>{
    if(Math.abs(y-p.y)>.021)return false
    const t=clamp(((x-p.x)*dx+(z-p.z)*dz)/len2)
    return (x-p.x-t*dx)**2+(z-p.z-t*dz)**2<=r2
  })
}

export function bbiYaw(p:Point & {y?:number}){
  if(!inBBI(p.x,p.z))return
  const side=p.x<-2900?bbiEast:bbiWest
  const y=p.y??bbiFloor
  if(y>bbiFloor+.12||y<bbiSubway-.1)return
  const u=clamp((bbiFloor-y)/(bbiFloor-bbiSubway)),t=u*u*(3-2*u)
  return side.yaw+(bbiAxis.yaw-side.yaw)*t
}
