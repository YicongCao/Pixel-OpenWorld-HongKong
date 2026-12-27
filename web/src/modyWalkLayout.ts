// See data/blocks/tst-canton-demo/mody-walk.json. The two game kerbs and the
// Salisbury carriageway are already staged. Retain turn order and the measured
// stair rise, stretching the approaches so the deck spans those live lanes.
import { nightStops } from './eastLinksLayout.ts'
import { clamp,gap,local,type Point } from './road.ts'
import type { Node } from './network.ts'

const stop=nightStops[1]
export const onMody=(u:number,v:number)=>({...local(stop,u,v),y:.22})
const level=(x:number,z:number,y=.22)=>({x,z,y})
export const landingHeight=6.44
export const atLobby=onMody(-24,-9.9)
const island=onMody(45,-6),west=onMody(39,-6),east=onMody(51,-6)
export const modyCrossings:[Node,Node][]=[[west,island],[island,east]]
export const modyGreen=(clock:number)=>(clock+3)%17<8
export const modyStairs=[
  [level(215.8,-385.6),level(215.8,-371.6,landingHeight)],
  [level(242.4,-385.6),level(242.4,-371.6,landingHeight)],
] satisfies [Node,Node][]
const [[street,top],[sea,opposite]]=modyStairs
export const modyDeck=[top,level(top.x,-368,top.y),level(opposite.x,-368,top.y),opposite]
export const modyAccess=[
  [onMody(-24,-3.21),atLobby],
  [onMody(26,-3.21),onMody(31,-3.21),onMody(36,-6),west],
  [east,onMody(51,-30),onMody(100,-30),level(201,-388.3),level(215.8,-388.3),street],
]
export const modyShore=[sea,level(242.4,-388.1),level(246.1,-388.1),level(247.1,-360),level(243,-355)]
export const modyPaths=[...modyAccess,modyDeck,modyShore]
export const modyGate=street
const segments=modyPaths.flatMap(path=>path.slice(1).map((b,i)=>{
  const a=path[i],length=gap(a,b)
  return {a,dx:(b.x-a.x)/length,dz:(b.z-a.z)/length,length,r:path===modyDeck?1.41:path===modyAccess[0] ? .84:1.28}
}))
export function modyWalkable(x:number,z:number,y:number) {
  if(z> -345||z< -486||x<54||x>253)return false
  for(const {a,dx,dz,length,r} of segments){
    if(Math.abs(y-a.y)>.014)continue
    const u=x-a.x,v=z-a.z,t=Math.min(length,Math.max(0,u*dx+v*dz))
    if((u-dx*t)**2+(v-dz*t)**2<r*r)return true
  }
  return Math.abs(y-.22)<.014&&Math.hypot(x-island.x,z-island.z)<1.06
}
export function modyYaw(p:Point) {
  const {x,z}=p
  if(z> -344||z< -490||x<52||x>254)return
  if(x>206&&z> -398){
    if(x<220&&z< -378)return -1.46
    return -Math.PI/2+1.43*clamp((z+378)/10)*clamp((-z-350)/14)
  }
  if(x>108&&z> -445&&z< -369){
    const c=Math.cos(stop.yaw),s=Math.sin(stop.yaw)
    const u=(x-stop.x)*c-(z-stop.z)*s
    return stop.yaw-1.49*clamp((u-45)/7)-1.44*clamp((u-51)/15)+2.49*clamp((x-154)/51)
  }
  if(x>91&&x<=108&&z< -390&&z> -437)return stop.yaw
}
