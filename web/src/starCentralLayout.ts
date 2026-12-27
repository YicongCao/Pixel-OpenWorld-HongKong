import { cenWalk, pier7 } from './islandLayout.ts'
import type { Node } from './network.ts'
import { clamp,local } from './road.ts'
import { starBoard } from './starVesselLayout.ts'

// Existing plaza origin. In pier coordinates, +u runs towards the clock
// tower and +v inland. OSM 224759247 uses the west face of pier 1483823681.
export const pierFrame={...pier7,yaw:1.04}
const at=(u:number,v:number,y=3.62)=>({...local(pierFrame,u,v),y})
const gangway=-27.4
export const centralBerth={...local(pierFrame,-5.32,gangway),yaw:pierFrame.yaw-Math.PI/2}
export const centralSide=-1
const entry=starBoard(centralSide)
export const centralDoor={...local(centralBerth,entry.x,entry.z),y:entry.y-.65}
export const centralHinge=at(2.63,gangway)
export const centralGate=at(5.35,gangway)
export const centralWait=at(8,gangway)

// Ground and the elevated walkway each have their own stair to the upper
// saloon. Neither intersects the street-to-skywalk stair in islandLayout.
const foot=at(.15,-4.68,.22),rise=at(5.78,-4.68)
const head=at(15.31,-5.13,6.6),drop=at(10.55,-5.13)
const landing=at(8,-5.13)
export const centralLobby=at(8,-9.4)
export const centralPaths:Node[][]=[
  [pier7,at(-1.14,-2.36,.22),at(-1.14,-4.68,.22),foot],
  [cenWalk[0],at(16.56,-2.91,6.6),at(16.56,-5.13,6.6),head],[rise,landing,drop],
  [landing,centralLobby,at(9.8,-12),at(9.8,-21.4),centralWait],
]
export const centralRamps:[Node,Node][]=[[foot,rise],[head,drop]]

// Only the sailing controller traverses these paths, after the barrier
// retracts. The inbound passenger stream bypasses the outbound turnstiles.
export const centralBoard=[centralWait,centralGate,centralHinge,centralDoor]
export const centralExit=[centralDoor,centralHinge,centralGate,at(6.36,-25.76),
  at(6.36,-12),centralLobby]

export function pierUV(p:Node){
  const dx=p.x-pierFrame.x,dz=p.z-pierFrame.z,s=Math.sin(pierFrame.yaw),c=Math.cos(pierFrame.yaw)
  return {u:dx*c-dz*s,v:dx*s+dz*c}
}
export function centralWalkable(x:number,z:number,y=.22){
  if(x<509||x>558||z<426||z>469)return false
  return centralPaths.some((path,k)=>Math.abs(y-(path[0].y??.22))<.01&&path.some((p,i)=>{
    if(i===0)return false
    const q=path[i-1],dx=p.x-q.x,dz=p.z-q.z
    const t=clamp(((x-q.x)*dx+(z-q.z)*dz)/(dx*dx+dz*dz))
    const radius=k===3&&i===3?.52:1
    return (q.x+dx*t-x)**2+(q.z+dz*t-z)**2<radius*radius
  }))
}

export function centralYaw(p:Node){
  const {u,v}=pierUV(p)
  if(v>1.5||v< -45||u< -8||u>18)return
  const mix=clamp((-v+.2)/6.4),k=clamp((u-5)/4)
  return pierFrame.yaw+.43*(1-mix)-1.34*(k+(1-k)*clamp((-v-6)/8))*mix*mix*(3-2*mix)
}
