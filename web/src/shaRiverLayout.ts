import { clamp, gap, local, type Point } from './road.ts'
import { shaTinAxis, shaTinPark, shaTinYaw } from './shaTinLayout.ts'
import type { Node } from './network.ts'

// Origin at the existing station A3. +u crosses towards Tai Chung Kiu
// Road; -v follows the river downstream. See sha-river.json for HKPD.
const c=Math.cos(shaTinAxis.yaw),s=Math.sin(shaTinAxis.yaw)
export function riverUV(p:Point){
  const x=p.x-shaTinAxis.x,z=p.z-shaTinAxis.z
  return {u:x*c-z*s,v:x*s+z*c}
}
const at=(u:number,v:number,y=.22)=>({...local(shaTinAxis,u,v),y})
export const bridgeV=13.38
const axis=(u:number,y:number)=>at(u,bridgeV,y)
// Bound the sloping portions by level landings. Stairs and gentle grades
// are separate links; the paths below the bridge never join its deck.
export const lekProfile=[
  [175.52,.22],[180.16,2.96],[186.4,2.96],[207.6,4.91],
  [216.1,4.91],[224.6,4.91],[245.8,2.96],[256.25,2.96],
]
export const lekSpine=lekProfile.map(([u,y])=>axis(u,y))
const [west,head,climb,rise,centre,fall,drop,east]=lekSpine
const upper=at(256.25,9.6,2.96),lower=at(256.25,3.67)
const bank=at(173.72,-18.46),promenade=at(252.68,-22.61)
export const shaRiverPaths=[
  [shaTinPark,west],[shaTinPark,at(173.72,2.19),at(173.72,-8.29),bank],
  [head,climb],[rise,centre,fall],[drop,east,upper],
  [lower,at(256.25,1.56),at(252.68,1.56),at(252.68,-17.94),promenade],
]
export const shaRiverRamps=[[west,head],[climb,rise],[fall,drop],[upper,lower]] satisfies [Node,Node][]
export const shaRiverPorts:[string,Node][]=[
  ['城門河畔',bank],['瀝源橋',centre],['大涌橋路河畔',promenade],
]
function segment(a:typeof west,b:typeof west){
  const d=gap(a,b)
  return {a,d,dx:(b.x-a.x)/d,dz:(b.z-a.z)/d}
}
const lanes=shaRiverPaths.flatMap(path=>path.slice(1).map((b,i)=>segment(path[i],b)))
const grades=shaRiverRamps.map(([a,b])=>segment(a,b))
export function shaRiverWalkable(x:number,z:number,y=.22){
  if(x< -3850||x> -3749||z< -1731||z> -1637)return false
  // Round caps at level ends should not extend into a stair at the
  // wrong elevation. Stair traversal belongs to the game's ramp link.
  for(const {a,d,dx,dz} of grades){
    const u=x-a.x,v=z-a.z,t=u*dx+v*dz
    if(t>.01&&t<d-.01&&Math.abs(u*dz-v*dx)<1.14)return false
  }
  for(const {a,d,dx,dz} of lanes){
    if(Math.abs(a.y-y)>.019)continue
    const u=x-a.x,v=z-a.z,t=d*clamp((u*dx+v*dz)/d)
    if((u-t*dx)**2+(v-t*dz)**2<1.06**2)return true
  }
  return false
}

const blend=(t:number)=>clamp(t)**2*(3-2*clamp(t))
export function shaRiverYaw(p:Node){
  const {u,v}=riverUV(p)
  if(u<169||u>260||v>18||v< -25)return
  const base=shaTinYaw(p)
  const exit=blend((u-227)/28)
  return base+1.52*blend((u-175)/24)+1.27*exit+(1.76*exit-.93)*blend((7-v)/24)
}
