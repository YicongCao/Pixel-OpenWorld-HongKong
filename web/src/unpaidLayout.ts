import harbour from '../../data/blocks/tst-canton-demo/harbour-links.json' with {type:'json'}
import { clamp, gap, type Point } from './road.ts'

// Game coordinates only. The J ramp already lands east of the survey start.
// Round the acute hairpin at the fork, leaving space for both tunnel walls.
const route = harbour.design.unpaidCandidates.middleRoad
export const unpaidPath = [
  [236,-191], [236,-195.2], route[5], route[6], [213.45,-206.8], [208.2,-206.6],
  ...route.slice(9),
].map(([x,z])=>({x,z,y:-4.1}))

// Stations along the centre line. Local -X points towards TST, +Z towards
// the camera. The same mitres define the floor, walking strip and crowd lanes.
const axes = unpaidPath.slice(1).map((p,i)=>{
  const q=unpaidPath[i]
  return { ...q, yaw:Math.atan2(p.z-q.z,q.x-p.x), length:gap(q,p) }
})
let length=0
export const spans = axes.map((p,i)=>{
  const at=length
  length+=p.length
  return { ...p, at, c:Math.cos(p.yaw), s:Math.sin(p.yaw),
    start:Math.tan((p.yaw-(axes[i-1]?.yaw??p.yaw))/2),
    end:Math.tan((p.yaw-(axes[i+1]?.yaw??p.yaw))/2) }
})
export const unpaidLength=length
export function corridorPose(distance:number, side=0) {
  const a=spans.find(a=>distance<=a.at+a.length) ?? spans[spans.length-1]
  const along=clamp((distance-a.at)/a.length)*(a.length+side*(a.end-a.start))+side*a.start
  return { x:a.x-along*a.c+side*a.s, z:a.z+along*a.s+side*a.c, yaw:a.yaw }
}

function measure(x:number,z:number) {
  for (const a of spans) {
    const u=x-a.x,v=z-a.z
    const side=u*a.s+v*a.c
    if (Math.abs(side)>1.44) continue
    const t=(v*a.s-u*a.c-side*a.start)/(a.length+side*(a.end-a.start))
    if (t>=-1e-7 && t<=1+1e-7) return a.at+clamp(t)*a.length
  }
  return -1
}

export function unpaidWalkable(x:number,z:number) {
  // No widening into the adjacent sloped J landing before leaving its cutaway.
  if (x>230 && z>=-192.2 && x<235.6) return false
  return measure(x,z)>=0
}
export function inUnpaid(p:Point & {y?:number}) {
  if(p.y!==undefined && Math.abs(p.y-unpaidPath[0].y)>0.05)return false
  return (p.z < -192.2 || p.x<230) && unpaidWalkable(p.x,p.z)
}
export function unpaidYaw(x:number,z:number) {
  const d=measure(x,z)
  if (d<0) return 0
  const a=corridorPose(d-4.7),b=corridorPose(d+4.7)
  const t=clamp((d-1.2)/5.2)
  return Math.atan2(b.z-a.z,a.x-b.x)*t*t*(3-2*t)
}
