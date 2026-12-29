import { clamp, gap, local, type Point } from './road.ts'
import { shaTinAxis } from './shaTinLayout.ts'
import { lekSpine, riverUV } from './shaRiverLayout.ts'
import type { Node } from './network.ts'

// Stage anchors in the Sha Tin frame. +v follows the upstream side of
// the river. The original 64 survey links (including the signed subway)
// are archived in taiwai-walk.json. Only grade/kerb links change layers.
export type Anchor=[number,number,number?]
const at=([u,v,y=.22]:Anchor)=>({...local(shaTinAxis,u,v),y})
export const taiProfile:Anchor[][]=[
  [[256.25,13.38,2.96],[256.25,18,2.96]],
  [[256.25,24],[256.25,26.5],[252.8,26.5],[252.8,96.5],[240.5,115],[226.4,139],
    [214.17,164.98],[201.37,191.59],[181.835,182.535],[162.3,173.48],[140.23,220.12]],
  [[120.68,227.02,-2.1],[110.72,239.52,-2.1],[112.19,247.61,-2.1]],
  [[119,253.77,.94],[120.53,254.5,.94]],
  [[124,256.5],[124,260]],
  [[121,264],[115.01,269.08],[106.54,287.37],[95.59,310.27],[77.35,347.45],
    [66.31,372.2],[45.46,422.86],[24.53,485.18],[14.58,490.41],[6.08,492.91],
    [7.16,496.85],[5.14,506.345],[3.12,515.84],[-7.86,514.22],[-16.65,508.88]],
  [[-20,512.35],[-21,522.1]],
  [[-23,526.3],[-29.28,552.61],[-42.49,605.25],[-39.56,605.93]],
]
export const taiPaths=taiProfile.map(row=>row.map(at))
taiPaths[0][0]=lekSpine.at(-1)!
const link=(n:number):[Node,Node]=>[taiPaths[n].at(-1)!,taiPaths[n+1][0]]
export const taiRamps=[0,1,2,3].map(link)
export const taiCrossings=[4,5,6].map(link)
export const taiRoads=['獅子山隧道公路支路','村南道','村南道']
export const taiPorts:[string,Node][]=[
  ['大涌橋路步道',taiPaths[1][3]],['大涌橋',taiPaths[1][8]],['獅子山隧道公路行人隧道',taiPaths[2][1]],
  ['文禮路',taiPaths[5][4]],['城河道天橋',taiPaths[5][11]],['大圍站 A 外',taiPaths[7][3]],
]

function axis(a:Point,b:Point,y=.22){
  const d=gap(a,b)
  return {a,d,dx:(b.x-a.x)/d,dz:(b.z-a.z)/d,y}
}
const roads=taiPaths.flatMap(path=>path.slice(1).map((b,i)=>axis(path[i],b,b.y)))
const reserved=[...taiRamps,...taiCrossings].map(([a,b])=>axis(a,b))
export function taiWalkable(x:number,z:number,y=.22){
  if(x< -3800||x> -3530||z< -1702||z> -1048)return false
  for(const {a,d,dx,dz} of reserved){
    const u=x-a.x,v=z-a.z,t=u*dx+v*dz
    if(t>.01&&t<d-.01&&Math.abs(u*dz-v*dx)<1.24)return false
  }
  for(const {a,d,dx,dz,y:level} of roads){
    if(Math.abs(y-level)>.019)continue
    const u=x-a.x,v=z-a.z,t=d*clamp((u*dx+v*dz)/d)
    if((u-t*dx)**2+(v-t*dz)**2<1.04**2)return true
  }
  return false
}

const blend=(x:number)=>clamp(x)**2*(3-2*clamp(x))
export function taiYaw(p:Node){
  const {u,v}=riverUV(p)
  if(v<13.4||v>611||v<40&&u<251||u< -48||u>260)return
  // Turn across the water at the two bridge abutments. Heading is a
  // function of position so a saved return walk sees the same skyline.
  const east=1.34+.23*blend((v-19)/18)-.47*blend((v-76)/32)
  const cross=blend((v-165)/24)*blend((u-175)/22)
  const west=blend((200-u)/26)
  const street=blend((v-215)/19)-blend((v-242)/25)
  return shaTinAxis.yaw+(east-1.54*cross)*(1-west)+
    west*(-.44+1.58*blend((v-173)/26)-.31*street+.19*blend((v-389)/78)-
      1.72*blend((v-469)/24)+1.71*blend((v-507)/27)+1.75*blend((v-576)/23))
}
