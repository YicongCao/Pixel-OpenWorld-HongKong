import {coach,h3,h4,type Service} from './transit.ts'
import {southCrossings,southStops} from './southLayout.ts'

// The normal pedestrian phase is interrupted by actual service approaches.
// Find each coach's pass once, using route time, not a saved arrival constant.
function passage(route:Service,leg:number,sign:number){
  const start=southCrossings[2][0],{yaw}=southStops[1]
  const c=Math.cos(yaw),s=Math.sin(yaw)
  let {start:a,end:b}=route.legs[leg]
  while(b-a>.001){
    const t=(a+b)/2,p=coach(route,t)
    if(((p.x-start.x)*c-(p.z-start.z)*s)*sign<0)a=t
    else b=t
  }
  return {route,time:(a+b)*.5}
}
const passes=[passage(h3,2,1),passage(h4,3,-1)]
export function deepGreen(clock:number){
  const t=clock-28*Math.floor(clock/28)
  if(t>=16)return false
  for(const {route,time} of passes){
    const d=clock+route.offset-time
    const near=d-Math.round(d/route.duration)*route.duration
    // Each red interval is longer than the time to cross. Checking both
    // endpoints of a proposed crossing therefore cannot miss an interruption.
    if(near>=-3.9&&near<=3.1)return false
  }
  return true
}
