// Control points in game metres, following lockhart-walk.json vertices
// 0,14,33–50,65–66,81–82,94–95,109–115,126–130. The floor stays at street
// level under the viaduct. The original HKPD heights are not game levels.
import {cabWalk,jaffe} from './islandLayout.ts'
import {johnstonNorth,pavement} from './wanChaiLayout.ts'
import {clamp,gap,local,type Pose,type Point} from './road.ts'
import type {Node} from './network.ts'

const pos=(x:number,z:number)=>({x,z,y:.22})
const floor=({x,z}:Point)=>pos(x,z)
const side=6.4
// The long curve straightens past Marsh Road. Integrate the changing slope
// to keep street walls, vehicles, paving and the walk on the same normals.
export function lockAxis(z:number,v=0):Pose {
  const t=clamp((z+355)/48)
  const slope=.225-.088*t
  const x=1013+.225*(z+466)-.088*(24*t*t+Math.max(0,z+307))
  const yaw=Math.atan2(-1,slope)
  return {...local({x,z,yaw},0,v),yaw}
}
// Apply after seeded parcel selection so the remainder of the waterfront
// keeps its existing lots. The new corners own the full street depth.
export function lockhartReserve(p:Point) {
  return p.z> -452&&p.z< -166&&Math.abs(p.x-lockAxis(p.z).x)<32
}
export const canal=lockAxis(-404)
const under=(u:number,v:number)=>floor(local(canal,u,v))
const south=(z:number)=>floor(lockAxis(z,-side))
const north=(z:number)=>floor(lockAxis(z,side))
const street=(z:number,half:number)=>[south(z-half),south(z+half)] as const
const [marsh,afterMarsh]=street(-331,4.88)
const [tonno,afterTonno]=street(-251,5.42)
const [stewart,afterStewart]=street(-196,4.97)
const [east,inlet,across,outlet,west,afterWest]=[
  under(-14.5,side),under(-6.48,side),under(0,side),under(0,-side),under(6.48,-side),under(14.5,-side),
]
// Retain both refuge landings on Hennessy Road and the long walk round
// the island tip before crossing the Johnston slip. No diagonal over rails.
const near=pos(1086,-189),isle=pos(1092.16,-189),isleEnd=pos(1095.42,-189)
const tip=pos(1101.56,-189),slip=pos(1101.56,-181.42),outer=pos(1101.56,-176)
const thomson=pos(1112.35,-129),finish=floor(johnstonNorth.at(-1)!)
export const lockCrossings:[Node,Node][]=[
  jaffe,[east,inlet],[across,outlet],[west,afterWest],
  [marsh,afterMarsh],[tonno,afterTonno],[stewart,afterStewart],
  [near,isle],[isleEnd,tip],[slip,outer],[thomson,finish],
]
export const lockRoads=['謝斐道','堅拿道東','駱克道','堅拿道西','馬師道','杜老誌道','史釗域道',
  '軒尼詩道','軒尼詩道','莊士敦道','譚臣道']
export const controlled=(i:number)=>i>=4&&i<=8
const offset=[0,0,0,0,3,12,7,20,20,0,0]
export const lockPhase=(i:number,clock:number)=>((clock+offset[i])%28+28)%28
export const lockGreen=(i:number,clock:number)=>!controlled(i)||lockPhase(i,clock)<14
const turn=floor(cabWalk[4]),first=north(-440),goods=south(-293)
const court=pos(1080.12,-190.37)
export const lockPaths=[
  [turn,north(-455),first,north(-426),east],
  [inlet,across],[outlet,west],
  [afterWest,south(-378),south(-361),south(-346),marsh],
  [afterMarsh,south(-315),goods,south(-272),tonno],
  [afterTonno,south(-236),south(-222),stewart],
  [afterStewart,court,near],[isle,isleEnd],[tip,slip],
  [outer,pavement(-166,-1),pavement(-154,-1),pos(1112.36,-147),thomson],
]
export const lockPorts:[string,Node][]=[
  ['駱克道',first],['堅拿道天橋底',outlet],['馬師道',afterMarsh],
  ['杜老誌道',afterTonno],['史釗域道',afterStewart],['軒尼詩道安全島',isleEnd],['譚臣道',thomson],
]
const sections=lockPaths.flatMap(path=>path.slice(1).map((b,i)=>{
  const a=path[i],len=gap(a,b)
  return {a,len,u:(b.x-a.x)/len,v:(b.z-a.z)/len,r:a.z>= -176?.9:1.23}
}))
export function lockWalkable(x:number,z:number,y:number){
  if(z< -470||z> -127||x<1002||x>1122||Math.abs(y-.22)>.014)return false
  for(const {a,len,u,v,r} of sections){
    const dx=x-a.x,dz=z-a.z,k=Math.min(len,Math.max(0,dx*u+dz*v))
    if((dx-k*u)**2+(dz-k*v)**2<r*r)return true
  }
  return false
}
export function lockYaw({x,z}:Point){
  if(x<1001||x>1123||z< -467||z> -128)return
  if(z< -208){
    const bridge=clamp(1-Math.abs(z+412)/19)
    return lockAxis(z).yaw-.327*bridge
  }
  const swing=clamp((z+208)/17)*clamp((1102-x)/21)
  return -1.436+1.326*swing
}

// Game traffic. The kerbside delivery bay is on the opposite carriageway.
// Keep the through lane north of the loading bay, even at the two ends.
export function lockCar(i:number,clock:number){
  const u=((clock+i*9)%45)*6.48
  const z=-182-u
  // Follow the bend clear of the station-C approach beyond Percival.
  const t=clamp((-z-452)/19)
  const q=lockAxis(z,2.16-4.32*t*t*(3-2*t))
  return {...q,yaw:q.yaw+Math.PI+Math.atan(4.32*6*t*(1-t)/19)}
}
export function lockClear(x:number,z:number,time:number,margin=0){
  if(x<1017||x>1036||z< -411||z> -398)return true
  for(let i=0;i<5;i++){
    const p=lockCar(i,time),u=x-p.x,v=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    if(Math.abs(u*c-v*s)<3.53+margin&&Math.abs(u*s+v*c)<1.61+margin)return false
  }
  return true
}

// Hennessy approaching the stop line. The second car queues one length
// further back, with a short delay on release. Recycle out of the junction.
export function junctionCar(i:number,clock:number){
  const lane=i%2,behind=Math.floor(i/2),start=-194.32-6.673*behind
  const u=(lockPhase(7,clock)+28-14.25)%28
  const t=Math.max(0,u-.87*behind-.731*lane)
  const travel=t<4?t*t:16+8*(t-4)
  const approach=Math.max(0,24-u+.55*behind+.823*lane)
  const from=approach<4?approach*approach:16+8*(approach-4)
  return {x:lane?1098.54:1089.16,z:start+(u<13?travel:-from),yaw:-Math.PI/2}
}
