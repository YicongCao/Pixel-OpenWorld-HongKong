import { cabC, cenA, wacA5 } from './islandRailLayout.ts'
import { crossStops } from './crossHarbourLayout.ts'
import { clamp, local, waitPoint, type Point } from './road.ts'

// Each chain has a single level. Even a bridge directly above a pavement
// connects only at a named pair of landings, never by a 2D intersection.
export type IslandNode = Point & { y?: number }
const [ , causeway, wanChai, central ] = crossStops
const floor=(x:number,z:number):IslandNode=>({x,z})
const deck=(x:number,z:number,y=6.6):IslandNode=>({x,z,y})
const percival=floor(983.51,-462.7)
export const pier7=floor(542,463)
const cabTurn=local(causeway,-14,-1.8)
export const cabWalk=[cabTurn,local(causeway,-14,-25.6),percival,
  floor(987.52,-464.16),floor(1004.82,-467.93),floor(1010.38,-477),
  floor(1007.7,-488.59),cabC]

// Split the old compressed Jaffe Road crossing into two kerbs. The
// uninterrupted visual path still guides the existing shoppers.
const corner=(k:number)=>floor(cabWalk[3].x+17.3*k,cabWalk[3].z-3.77*k)
export const jaffe:[IslandNode,IslandNode]=[corner(.082),corner(.412)]
const cabFoot=[...cabWalk.slice(0,4),jaffe[0]],cabShops=[jaffe[1],...cabWalk.slice(4)]

// Harbour Road is on the north side of Central Plaza. Stay on the south
// kerb until the stair, then cross it on the overhead public walkway.
const wacTurn=local(wanChai,12,-1.8), wacStair=local(wanChai,12,-6.2)
const wacJunction={...local(wanChai,26,-6.2),y:6.6}
const wacTop={...local(wanChai,22.885,-6.2),y:6.6}
const hkcec=deck(919,-40), obrien=deck(1044,-34)
export const wacWalk=[hkcec,wacJunction,deck(979,-37),deck(1006,-35),
  obrien,deck(1064,-32),deck(1091,-29),wacA5]

// The pier, Central elevated walkway and Exchange Square are intentionally
// separate from the higher shopping terrace at the IFC branch.
const pierTurn=local(central,20,-1.8), pierTop=deck(550,450), pierLanding=deck(548.37,452.65)
const exchange=deck(650,573), upper=deck(639,567,10.8), mall=deck(615,555,10.8)
const down=deck(707,612.5), city=floor(715.8,624.2)
// Reserve level landings where the public walkway turns across the stair.
const wacToe=local(wanChai,14.12,-6.2)
const pierToe=floor(543.15,461.13)
const mallToe=deck(647.01,571.37), cityToe=floor(714.74,622.79)
export const cenWalk=[pierTop,deck(579,467),deck(653,504),deck(663,515),deck(669,539),
  deck(666,552),exchange,deck(646,589),deck(653,595),deck(668,579),
  deck(684,594),deck(696,603),down]
const stops=[causeway,wanChai,central]
export const platforms=stops.map((s,i)=>{
  const waiting=waitPoint(s), turn=[cabTurn,wacTurn,pierTurn][i]
  return [local(s,-38,-1.8),...(i?[waiting,turn]:[turn,waiting]),local(s,34,-1.8)]
})
export const wacApproach=[wacTurn,wacStair],terrace=[upper,mall]
export const paving:IslandNode[][]=[
  cabFoot,cabShops,wacApproach,wacWalk,[pierTurn,pier7],cenWalk,terrace,[city,floor(715.8,630.14),cenA],
  [wacStair,wacToe],[pier7,pierToe],[cityToe,city],
]
// Three links are on top of a main deck and require a break in its handrail.
export const landings=[[wacJunction,wacTop],[pierTop,pierLanding],[exchange,mallToe]]
const paths=[...paving,...landings]
export const islandPaths:IslandNode[][]=[...platforms,...paths]
export const islandRamps:[IslandNode,IslandNode][]=[
  [wacToe,wacTop],[pierToe,pierLanding],[mallToe,upper],[down,cityToe],
]
export const islandPorts:[string,IslandNode][]=[
  ['波斯富街',percival],['會展港灣道入口',hkcec],['柯布連道天橋',obrien],
  ['中環7號碼頭',pier7],['國際金融中心平台',mall],['中環行人天橋',exchange],
]

export function islandWalkable(x:number,z:number,y=.22) {
  if(x<509||x>1108||z< -492||z>633) return false
  if([cabC,cenA,wacA5].some(p=>x>p.x+.35 && Math.abs(z-p.z)<3.7))return false
  if(Math.abs(y-.22)<.01) for(const s of stops) {
    const c=Math.cos(s.yaw),b=Math.sin(s.yaw)
    const u=(x-s.x)*c-(z-s.z)*b,v=(x-s.x)*b+(z-s.z)*c
    if(u>=-38.5&&u<=34.5&&v>=-3.82&&v<=(u>=-7.6&&u<=.7?-.31:-.73))
      return Math.hypot(u-1.6,v+.56)>.37
  }
  return paths.some(path=>Math.abs((path[0].y??.22)-y)<.01 && path.some((p,i)=>{
    if(!i)return false
    const q=path[i-1],dx=p.x-q.x,dz=p.z-q.z
    const u=clamp(((x-q.x)*dx+(z-q.z)*dz)/(dx*dx+dz*dz))
    return (x-q.x-u*dx)**2+(z-q.z-u*dz)**2 < 1.45**2
  }))
}

export function islandYaw({x,z}:IslandNode) {
  if(z< -300)return -.95-.62*clamp((x-983)/26)
  if(z<150)return 1.07-2.4*clamp((x-919)/24)+.91*clamp((x-947)/32)-1.15*clamp((x-1060)/37)
  return 1.03-1.39*clamp((x-548)/37)+1.63*clamp((z-502)/49)-2.84*clamp((x-652)/60)
}

// All top-level modules carry a centre for cheap range and foreground cuts.
// Canopies have their own batch, so removing a roof never removes its bridge.
export function islandVisible(name:string,x:number,z:number,yaw:number,y=.22) {
  const [,kind,sx,sz]=name.split(' · ')
  const dx=Number(sx)-x,dz=Number(sz)-z, d=dx*dx+dz*dz
  if(d>120**2)return false
  if(x>1084&&z> -58&&z<10){
    if(kind==='station'&&x>1090&&y<6&&Number(sx)>1100)return false
    if(kind==='deck'&&Number(sx)>1075&&y<5.96)return false
    if(kind==='wall'&&Number(sx)>1078&&Math.abs(dx)<42&&
      dx*Math.sin(yaw)+dz*Math.cos(yaw)>0)return false
  }
  if(kind==='roof')return d>35**2
  if(kind==='deck' && y<2.5 && d<29**2 && dz*Math.cos(yaw)+dx*Math.sin(yaw)>0)return false
  if(kind!=='wall')return true
  const near=dx*Math.sin(yaw)+dz*Math.cos(yaw)
  const along=Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))
  // The convention centre spans 65 m along Z. Its south-west corner
  // enters the framing well before the centre reaches the bus stop.
  if(name.endsWith(' · HKCEC')){
    const halfSpan=32.5*Math.abs(Math.sin(yaw))+11*Math.abs(Math.cos(yaw))
    return near<2.5||near>55||along>halfSpan+17
  }
  return d>54**2||near<2.5||along>23
}
