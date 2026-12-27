import type {Node} from './network.ts'
import {clamp, gap, local, type Point} from './road.ts'
import {johnstonSouth, wanCrossings} from './wanChaiLayout.ts'
import {tramDoor, tramStops, wanCanCross} from './wanTramLayout.ts'

// Ground level is shared with the pavements. The rails are never part of
// these walkable strips, including where two islands face the same crossing.
export const islandLane=-2.526
export const islandEdge=-3.56
const [luard,obrien,,fleming]=wanCrossings
const swatow=johnstonSouth.find(p=>p.z===38)!
const gates=[luard[0],obrien[0],fleming[0],obrien[1],swatow]

export const tramIslands=tramStops.map((stop,i)=>{
  const gate=gates[i],rear=stop.id==='41E'||stop.id==='45E'
  const start=stop.id==='58W'?4.55:rear?-stop.rear+.39:stop.front-.39
  const at=(u:number)=>({...local(stop,u,islandLane),y:.22})
  const wait=at(-tramDoor),exit=at(tramDoor),mouth=at(start)
  const path=rear?[mouth,wait,exit]:[mouth,exit,wait]
  return {gate,wait,exit,path}
})

export const islandCrossings:[Node,Node][]=tramIslands.map(s=>[s.gate,s.path[0]])

// O'Brien Road has facing islands. At Luard and Fleming use the footway
// first. A diagonal to the opposite kerb would cut across unmarked rails.
islandCrossings.push([tramIslands[1].path[0],tramIslands[3].path[0]])

// Each partial approach shares the old full crossing's phase. This also
// recognises a saved crossing after it has progressed beyond its start.
export function islandGreen(p:Point,target:Point,clock:number,duration:number){
  for(const [a,b] of islandCrossings){
    const start=gap(a,target)<.01?b:gap(b,target)<.01?a:undefined
    if(!start||gap(start,p)+gap(p,target)-gap(a,b)>.01)continue
    if(a===swatow)return duration>=0
    return wanCanCross(a===tramIslands[1].path[0]?obrien[0].z:a.z,clock,duration)
  }
}

const beds=tramStops.map((s,i)=>{
  const cos=Math.cos(s.yaw),sin=Math.sin(s.yaw)
  const {path}=tramIslands[i]
  return {s,cos,sin,lo:Math.min(...path.map(p=>(p.x-s.x)*cos-(p.z-s.z)*sin)),
    hi:Math.max(...path.map(p=>(p.x-s.x)*cos-(p.z-s.z)*sin))}
})

function onIsland(x:number,z:number,y:number){
  if(x<1123||x>1143||z< -129||z>47||Math.abs(y-.22)>.014)return
  return beds.find(({s,cos,sin,lo,hi})=>{
    const u=(x-s.x)*cos-(z-s.z)*sin,v=(x-s.x)*sin+(z-s.z)*cos
    // Keep the boarding queue (v=-1.946) and the back of the lightboxes free.
    return u>=lo-.132&&u<=hi+.132&&v>=-2.84&&v<=-2.456
  })
}

export function islandWalkable(x:number,z:number,y=.22){
  return onIsland(x,z,y)!==undefined
}

// The normal camera turns across this street to show Southorn Stadium.
// At a stop, keep the player's side facing the camera even when the car fills
// the frame. The pavement, all crossing interiors and bridge keep their yaw.
export function islandYaw(p:Node){
  const stop=onIsland(p.x,p.z,p.y??.22)?.s
  if(stop)return stop.yaw+stop.dir*(Math.PI-.28)
}

// The crossing movement handles the short ascent to the kerb. The island
// itself stays on one level so a route may be restarted anywhere on it.
export function islandSurface(x:number,z:number){
  for(const {s,cos,sin} of beds){
    const u=(x-s.x)*cos-(z-s.z)*sin,v=(x-s.x)*sin+(z-s.z)*cos
    if(s.id==='58W'&&u>3&&u<5.8&&v<=islandLane&&v> -6.7)return .22
    const inset=Math.min(s.rear+u,s.front-u,v-islandEdge,-1.16-v)
    if(inset>-.165)return .027+.193*clamp((inset+.165)/.33)
  }
}
