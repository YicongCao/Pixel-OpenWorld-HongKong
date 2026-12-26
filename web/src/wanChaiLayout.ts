import { clamp,type Point } from './road.ts'
import { wacWalk, islandYaw } from './islandLayout.ts'
import { wanAtOffset,wanRailSlope,wanRailX,tramCrossings } from './wanTramLayout.ts'
import { leeTungMouth,taiYuenMouth } from './wanMarketLayout.ts'
import type { Node } from './network.ts'

const ground=(x:number,z:number)=>({x,y:.22,z})
const upper=(x:number,z:number)=>({x,y:6.6,z})
export const wacA3=ground(1125.72,-27.71)
const junction=wacWalk[6]
const liftTop=upper(1091,-23.69),liftBase=ground(liftTop.x,liftTop.z)
const stairHead=upper(1093.75,-34.319),stairFoot=ground(1109.31,-34.319)
const climbHead=upper(1093.75,-37.484),climbFoot=ground(1112.83,-37.484)
const stairCross=ground(1116.41,-34.319),west=ground(1116.41,-24.859)
const forecourt=ground(1128.186,-27.71)
export const wanLift:[Node,Node]=[liftBase,liftTop]
export const wanRamps:[Node,Node][]=[[stairHead,stairFoot],[climbHead,climbFoot]]

// Pavement distances are perpendicular to the two-track centreline. The
// only links through the rails are the four explicitly signalled crossings.
export const pavementDistance=7.764
export function pavement(z:number,side:number){
  return ground(wanAtOffset(z,side*pavementDistance),z)
}
const trackStops=[79.5,75.8,72,68.7,65.8,63.33,60.58,58,55,52.5,49.25,
  45,42.81,38,32.57,27,21.96,15.32,11.03,6.36,2,-1,-6.81,-12,-16.96,
  -20.5,-24.35,-27.71,-30,-33.2,-37.6,-44,-56,-64.18,-73.33,-86,-94,-95.59,
  -97.7,-99.5,-101.88,-104,-107,-110.64,-114.56,-118,-122.4,-129]
export const johnstonNorth=trackStops.filter(z=>z<=55).map(z=>pavement(z,-1))
export const johnstonSouth=trackStops.map(z=>pavement(z,1))
const north=(z:number)=>johnstonNorth.find(p=>p.z===z)!
const south=(z:number)=>johnstonSouth.find(p=>p.z===z)!
export const wanCrossings:[Node,Node][]=tramCrossings.map(z=>[north(z),south(z)])
const courtTurn=ground(1124.63,21.81),gate=ground(1121.49,21.6)
const stands=ground(1106.03,42.23),wing=ground(1121.74,42.686)
const practice=ground(1106.08,20.533),back=ground(1091.17,19.981)
export const courtWalk=[north(21.96),courtTurn,gate,practice,back,ground(1089.938,41.52),stands,wing,north(42.81)]
export const wooCheong=south(65.8)
export const wanPaths:Node[][]=[
  [junction,liftTop],[junction,upper(1091,stairHead.z),stairHead],
  [upper(1091,stairHead.z),upper(1091,climbHead.z),climbHead],
  [liftBase,ground(1094.04,-24.52),ground(1112.77,-24.94),west,north(-24.35)],
  [stairFoot,stairCross,ground(1116.41,-28.94),west],
  [climbFoot,ground(1116.41,-37.484),stairCross],
  [stairCross,north(-33.2)],
  [wacA3,forecourt,north(-27.71)],
  johnstonNorth,johnstonSouth,courtWalk,
  [south(-16.96),taiYuenMouth],[south(15.32),leeTungMouth],
]
export const wanPorts:[string,Node][]=[
  ['灣仔站 A3',wacA3],['柯布連道升降機',liftTop],['柯布連道',stairCross],
  ['修頓遊樂場',practice],['修頓看台',stands],['修頓場館',north(-12)],
  ['和昌大押',wooCheong],['盧押道',north(38)],['莊士敦道',south(-24.35)],
  ['汕頭街',south(32.57)],['菲林明道',north(-122.4)],['灣仔道',south(-104)],
]
const edges=wanPaths.flatMap(path=>path.slice(1).map((b,i)=>{
  const a=path[i],dx=b.x-a.x,dz=b.z-a.z
  return {a,dx,dz,len:dx*dx+dz*dz,y:a.y??.22}
}))
export function wanWalkable(x:number,z:number,y=.22){
  if(x<1087||x>1154||z< -130.2||z>80.8)return false
  return edges.some(({a,dx,dz,len,y:h})=>{
    if(Math.abs(y-h)>.014)return false
    const u=x-a.x,v=z-a.z,t=clamp((u*dx+v*dz)/len)
    return (u-dx*t)**2+(v-dz*t)**2<.894**2
  })
}

const ease=(f:number)=>{const t=clamp(f);return t*t*(3-2*t)}
export function wanYaw(p:Point & {y?:number}){
  const {x,z}=p,y=p.y??.22
  if(x<1086||x>1153.8||z>81||z< -131||y<0)return
  if(y>5.81&&z> -32&&z< -26)return islandYaw(p)
  const dx=x-wanRailX(z),face=Math.atan(wanRailSlope(z))
  if(z>3&&z<46&&dx< -8.62) {
    const back=1.39*ease((1106-x)/15)
    const side=ease((z-24)/17)
    return (1.38+back)*(1-side)+(.04+back)*side
  }
  const north=-1.738+face
  // Look across the tracks until a named frontage fills the street.
  const building=dx<0?ease((z+24.21)/9)*ease((1-z)/8):ease((z-49.56)/12)
  const turn=ease((dx+6.38)/12.76)
  const street=north+3.23*(turn+(1-2*turn)*building)
  if(z> -45&&z< -19&&x<1128.45){
    const base=.086+1.448*ease((x-1117.1)/7)
    const angle=base+(-1.51-base)*ease((y-.21)/6.35)
    if(x<1103&&z> -28.337){
      const align=ease((z+28.337)/4.46)*ease((1103-x)/7)
      return angle+((y>4?-4.02:2.263)-angle)*align
    }
    return angle+(north-angle)*ease((x-1125.73)/2.61)
  }
  return street
}

export function railSurface(x:number,z:number){
  const d=Math.abs(x-wanRailX(z))/Math.hypot(1,wanRailSlope(z))
  return .027+.193*ease((d-6.214)/.419)
}

export function inLeeGallery(p:Node){
  return p.x>1134&&p.x<1185&&(p.y??.22)<.11&&p.z>10&&p.z<48
}
// Pull up gradually to include the historical lettering over the second
// balcony without changing the inspection zoom or the approach to the bend.
export function pawnView(p:Point){
  return ease((13-Math.hypot(p.x-wooCheong.x,p.z-wooCheong.z))/8)
}
