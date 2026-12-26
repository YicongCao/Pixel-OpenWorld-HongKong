import { clamp, type Point } from './road.ts'
import { nathanCentre } from './nathanLayout.ts'
import type { Node } from './network.ts'

const pt=(x:number,z:number):Point=>({x,z})
const nathan=(x:number)=>pt(x,nathanCentre(x)-7.8)
export const mokE2=pt(-950.01,-200.86)

// The west end of Nelson Street is a pedestrian approach. The stairwell
// faces east. Cross Sai Yeung Choi on the north arm, not through the bank.
const bank=pt(-949,-207.65), west=pt(-953.78,-206)
const nw=pt(-956.4,-213.66), ne=pt(-956.4,-221.65)
const sw=pt(-949,-213.66), se=pt(-949,-221.65), syc=pt(-930.7,-221.65)
const shantung=pt(-914.7,-209.3),w=pt(-914.7,-213.66),e=pt(-914.7,-221.65)
const women=pt(-932,-243.66), lanes=[-239.16,-243.66,-248.16]
const north=lanes.map(z=>pt(-956.4,z)), south=lanes.map(z=>pt(-949,z)), foot=lanes.map(z=>pt(-914.7,z))
const nb=pt(-956.4,-251.98), drug=pt(-949,-251.05), pc=pt(-949,-259.43)
const fw=pt(-956.4,-265.85), fe=pt(-956.4,-273.89), gw=pt(-949,-265.85), ge=pt(-949,-273.89)
const hw=pt(-915.7,-265.85), he=pt(-915.7,-273.89), kicks=pt(-932.5,-273.89)
const court=pt(-959.62,-274.84)
// 3DPN paired escalators 240022688/9 and 240022705/6. Horizontal positions
// follow the ascending runs. Use relative heights, not absolute HKPD levels.
const g0=pt(-961.92,-275.13),g1={x:-967.84,z:-277.18,y:3.82}
const l1={x:-974.8,z:-280.91,y:3.82},l2={x:-977.85,z:-283.68,y:6.12}
const deck={x:-964.01,z:-284.36,y:6.12}

export const mongKokRamps:[Node,Node][]=[[g0,g1],[l1,l2]]
export const mongKokCrossings:[Node,Node][]=[
  [nw,ne],[ne,se],[w,e],[fw,fe],[gw,ge],[hw,he],[fw,gw],[fe,ge],
]
export const mongKokPaths:Node[][]=[
  [nathan(-949.2),pt(-953.78,-196.43),west,nw],[west,bank,sw,w],
  [mokE2,pt(-950.01,-202.74),bank],
  [nathan(-914.7),shantung,w],[se,syc,e,...foot,hw],
  [ne,...north,nb,fw],[se,...south,drug,pc,gw],
  [north[0],south[0],foot[0]],[north[2],south[2],foot[2]],
  [north[1],south[1],women,foot[1]],
  [gw,hw],[ge,kicks,he],[fe,court,g0],
  [g1,{x:-968.94,z:-277.99,y:3.82},{x:-974.27,z:-280.85,y:3.82},l1],
  [l2,{x:-978.21,z:-284.86,y:6.12},{x:-978.21,z:-286.08,y:6.12},{x:-976.81,z:-286.08,y:6.12},{x:-970,z:-284.76,y:6.12},deck],
]
export const mongKokPorts:[string,Node][]=[
  ['銀行中心廣場',bank],['西洋菜南街',syc],['山東街',shantung],['女人街',women],
  ['龍豐 Mall',drug],['NB 1906',nb],['旺角電腦中心',pc],['波鞋街',kicks],
  ['THE FOREST',court],['空中花園',deck],
]
const edges=(paths:Node[][])=>paths.flatMap(path=>path.slice(1).map((b,i)=>{
  const a=path[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),y=a.y??.22
  return {a,dx:dx/len,dz:dz/len,len,y,slope:((b.y??.22)-y)/len}
}))
const crossings=edges(mongKokCrossings)
const lanesAndSteps=[...edges(mongKokPaths),...crossings,...edges(mongKokRamps)]
export function mongKokCrossingAt(x:number,z:number) {
  if(x< -958||x> -913||z> -211||z< -276)return -1
  return crossings.findIndex(({a,dx,dz,len})=>{
    const u=x-a.x,v=z-a.z,t=u*dx+v*dz
    return t>1.2&&t<len-1.2&&Math.abs(v*dx-u*dz)<1.25
  })
}
export function mongKokWalkable(x:number,z:number,y=.22) {
  if(x< -980||x> -913||z> -195||z< -287)return false
  return lanesAndSteps.some(({a,dx,dz,len,slope,y:h})=>{
    const u=x-a.x,v=z-a.z,t=Math.min(len,Math.max(0,u*dx+v*dz))
    const r=slope?.48:h>.3?.68:.91
    return Math.abs(h+t*slope-y)<.035&&(u-t*dx)**2+(v-t*dz)**2<r*r
  })
}

// Stay square to the display windows in the middle of each block. Ease
// around the stairwell and the two corners where the cross streets meet.
const smooth=(k:number)=>{const t=clamp(k);return t*t*(3-2*t)}
export function mongKokYaw({x,z}:Node) {
  if(x< -981||x> -912||z> -195.91||z< -287)return
  const row=smooth((-x-940)/8)
  const north=1.28*smooth((-x-950)/6.5),south=1.28*smooth((x+954)/5)
  const front=(north-south)*row+1.12*smooth((x+924)/9)
  const approach=-2.9*row*(1-smooth((-z-202)/10))
  const forest=smooth((-z-268)/9)*smooth((-x-950)/10)
  const bend=-.123*smooth((x+940)/5)*(1-smooth((x+930)/6))*(1-smooth(Math.abs(z+213.66)/4))
  return smooth((-z-197.1)/4)*(approach+front*(1-smooth((z+212)/10))*(1-forest)+forest*.69+bend)
}

// One-way through traffic, separated from the pedestrianised bazaar and
// the delivery bay. The renderer and approach controller share these poses.
export function mongKokTraffic(time:number) {
  const run=(start:number,speed:number)=>(start+time*speed)%156
  return [
    {x:-855-run(75,5.2),z:-217.65,yaw:Math.PI},
    {x:-855-run(139,5.2),z:-217.65,yaw:Math.PI},
    {x:-1011+run(64,5.8),z:-269.87,yaw:0},
    {x:-1011+run(116,5.8),z:-269.87,yaw:0},
    {x:-1011+run(12,5.8),z:-269.87,yaw:0},
  ]
}
export function mongKokClear(x:number,z:number,time:number,padding=0) {
  return !mongKokTraffic(time).some(v=>Math.abs(v.x-x)<3.95+padding&&Math.abs(v.z-z)<1.7+padding)
}
