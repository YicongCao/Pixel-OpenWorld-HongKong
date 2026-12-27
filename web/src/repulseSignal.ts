import {gap} from './road.ts'
import {southCrossings} from './southLayout.ts'
import {coach,h3,h4,type Service} from './transit.ts'

const [a,b]=southCrossings[1]
const crossingTime=gap(a,b)/3.45+.32

// 3DPN 270009076. The two stop positions are staggered. H3 accelerates
// away from its berth here, whereas H4 brakes on its way into the bay.
// Solve BOTH ends of the swept interval on the tangent near the stop,
// using the actual path and velocity profile rather than cruising speed.
function passage(route:Service,id:string){
  const i=route.stops.findIndex(s=>s.id===id),station=route.stops[i]
  const c=Math.cos(station.yaw),s=Math.sin(station.yaw)
  const departing=(a.x-station.x)*c-(a.z-station.z)*s>0
  const leg=route.legs[departing?i+1:i]
  function at(u:number){
    let lo=departing?leg.start:Math.max(leg.start,leg.end-12)
    let hi=departing?Math.min(leg.end,leg.start+12):leg.end
    while(hi-lo>.001){
      const t=(lo+hi)/2,p=coach(route,t)
      if((p.x-a.x)*c-(p.z-a.z)*s<u)lo=t
      else hi=t
    }
    return (lo+hi)/2
  }
  // Covers the projected corners of canCross's 7.5 x 2.2 half-extents
  // even during pull-in/out. Stopped coaches do not straddle this arm.
  return {route,enter:at(-8.5)-1.2,leave:at(8.5)+.8}
}
const passes=[passage(h3,'CTB:002252'),passage(h4,'CTB:002241')]

// Game timing only. A lamp and any pedestrian requesting a walk share
// the same uninterrupted interval. Discard slivers too short to cross.
export function repulseGreen(clock:number,duration=0){
  let start=Math.floor(clock/28)*28,end=start+16
  if(clock+duration>=end)return false
  for(const {route,enter,leave} of passes){
    const origin=Math.round((clock+route.offset-enter)/route.duration)*route.duration-route.offset
    if(clock<origin+enter)end=Math.min(end,origin+enter)
    else if(clock<=origin+leave)return false
    else start=Math.max(start,origin+leave)
  }
  return end-start>crossingTime&&clock+duration<end
}
