import type {Node} from './network.ts'
import {clamp,local,type Point,type Pose} from './road.ts'
import {starBoard} from './starVesselLayout.ts'

// © OpenStreetMap contributors, ODbL. Geofabrik 2026-12-25, way 224759247
// reversed, projected onto the game axes. Keep berth edits out of this list.
export const surveyedTstCentral:Point[]=[
  [259.59,74.84],[263.80,71.59],[270.03,73.25],[276.89,79.56],
  [302.74,103.32],[327.61,129.45],[346.46,156.56],[361.64,185.79],
  [378.24,229.14],[409.56,328.64],[427.10,367.10],[453,403.89],
  [477.86,426.72],[502.46,443.60],[517.41,450.15],[526.46,450.83],
].map(([x,z])=>({x,z}))

// The old promenade ends at Z=84. Translate the berth seaward to clear it
// with an unscaled 36 m ferry. +u points towards Central, +v into the pier.
export const tstBerth:Pose={x:267.04,z:104.60,yaw:-.83}
export const tstSide=1
export const tstUpper=5.22
export const tstAt=(u:number,v:number,y=tstUpper)=>({...local(tstBerth,u,v),y})
export function tstUV(p:Point){
  const x=p.x-tstBerth.x,z=p.z-tstBerth.z,c=Math.cos(tstBerth.yaw),s=Math.sin(tstBerth.yaw)
  return {u:x*c-z*s,v:x*s+z*c}
}

const land=(x:number,z:number,y=.22)=>({x,z,y})
export const tstEntrance=land(265,46)
export const tstFoot=land(253.84,53.85),tstLanding=land(246.75,58.20,tstUpper)
export const tstLobby=tstAt(-17.2,13.48)
export const tstWait=tstAt(11.36,10.71)
export const tstGate=tstAt(8.48,9.18)
const door=starBoard(tstSide)
export const tstDoor=tstAt(door.x,door.z,door.y-.65)
export const tstHinge=tstAt(0,7.95,tstDoor.y)

// 3DPN 240022617 and 240022611. Keep the height change along the stair,
// then lengthen the approach gallery to meet the relocated berth.
export const tstPaths:Node[][]=[
  [tstEntrance,land(255.11,46),land(255.11,50.17),land(256.45,52.24),tstFoot],
  [tstLanding,land(246.75,96.7,tstUpper),tstAt(-19.45,13.48),tstLobby],
  [tstLobby,tstAt(-12.13,13.48),tstAt(10.68,13.48),tstWait],
]
export const tstRamps:[Node,Node][]=[[tstFoot,tstLanding]]

// Board by the far ramp. Disembark by the near one and bypass the turnstiles.
// Neither set of red treads belongs to the free walking graph.
const platform=tstAt(0,9.18,tstDoor.y)
export const tstBoard=[tstWait,tstAt(11.36,9.18),tstGate,tstAt(1.54,9.18,tstDoor.y),platform,tstHinge,tstDoor]
export const tstExit=[tstDoor,tstHinge,platform,tstAt(-1.54,9.18,tstDoor.y),tstAt(-8.48,9.18),
  tstAt(-15.41,9.18),tstAt(-17.2,11.81),tstLobby]

const aisles=tstPaths.flatMap((path,k)=>path.slice(1).map((b,i)=>{
  const a=path[i],dx=b.x-a.x,dz=b.z-a.z
  return {a,dx,dz,len:dx*dx+dz*dz,y:a.y??.22,narrow:k===2&&i<2}
}))
export function tstWalkable(x:number,z:number,y=.22){
  if(x<239||x>277||z<44.8||z>128)return false
  return aisles.some(({a,dx,dz,len,y:h,narrow})=>{
    if(Math.abs(y-h)>.014)return false
    const p=x-a.x,q=z-a.z,t=clamp((p*dx+q*dz)/len)
    const width=narrow&&Math.abs(tstUV({x,z}).u+12.13)<1.35?.414:.894
    return (p-t*dx)**2+(q-t*dz)**2<width*width
  })
}

const ease=(f:number)=>{const t=clamp(f);return t*t*(3-2*t)}
export function tstYaw(p:Node){
  const {x,z}=p
  if(x<237||x>283||z<41||z>132)return
  // The existing forecourt looks south along +X. Look across the gallery
  // from the outside, turning with the pier to frame the moored vessel.
  if((p.y??.22)<.4&&x<245.6)return
  const front=ease((x-245.6)/8)*ease((283-x)/10)*ease((z-41)/5)*ease((54-z)/5)
  const turn=ease((z-89)/13)
  return -Math.PI/2-1.39*front+(tstBerth.yaw+Math.PI/2)*turn
}
