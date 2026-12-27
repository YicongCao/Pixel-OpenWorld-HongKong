import {motorLeg} from './motorLeg.ts'
import data from '../../data/blocks/tst-canton-demo/airport-bus.json' with {type:'json'}
import { airPoint,airportAxis } from './airportLayout.ts'
import { flyoverAt,flyoverHeight,flyingDistance } from './flyoverLayout.ts'
import { nathanCentre,nathanSlope } from './nathanLayout.ts'
import { clamp,dock,dwell,frontDoor,gap,local,waitPoint,type Point,type Pose,type Station } from './road.ts'

// The route measure s refers to the OSM trace, while the distance odometer
// follows the actual driven, rounded kerb approaches. The airport bus bay
// already has its own local axes, and the last two poles use Nathan Road's.
const ease=(u:number)=>{const t=clamp(u);return t*t*(3-2*t)}
const blend=(p:Point,q:Point,u:number)=>({x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u})
export const gtcCentre=105.4
export const flightCalls=data.stops.map((q,i)=>i===0?gtcCentre:q.s-frontDoor)
const approach=flightCalls.map((s,i):Pose=>{
  if(!i)return {...airPoint(93.4,-13.966,0),yaw:airportAxis.yaw}
  if(i<6){
    const a=flyoverAt(s-9),b=flyoverAt(s+9)
    return {...flyoverAt(s),yaw:Math.atan2(a.z-b.z,b.x-a.x)}
  }
  const x=flyoverAt(s).x
  return {x,z:nathanCentre(x)-4.4,yaw:-Math.atan(nathanSlope(x))}
})
export const flightStops:Station[]=approach.map((p,i)=>{
  const a=data.stops[i],name=a.name.split(',')[0].replace(' (地面運輸中心)','巴士總站')
  return {...local(p,frontDoor,-dock),yaw:p.yaw,id:'td:BUS:stop:'+a.id,name,en:a.en.split(',')[0]}
})

function curb(s:number){
  const u=s-12
  if(u<61.09){
    const arc=(61.09-u)/5.3
    if(arc>Math.PI)return airPoint(61.09+(arc-Math.PI)*5.3,-.25,0)
    return airPoint(61.09-5.3*Math.sin(arc),-5.55-5.3*Math.cos(arc),0)
  }
  if(s<161)return airPoint(u,-10.85-3.116*ease((u-61.09)/22.29),0)
  // Pull away from the terminal island before the first left turn. Tangents
  // match both the straight bay and the existing road on the far side.
  function cubic(a:number,b:number,p:number,q:number,d:number,e:number){
    const h=b-a,t=(s-a)/h
    return p+(q-p)*ease(t)+h*t*(t-1)*((t-1)*d+t*e)
  }
  if(s<180)return airPoint(cubic(161,180,149,161.54,1,0),
    cubic(161,180,-13.966,-26.55,0,-1),0)
  const t=flyoverAt(210)
  const x=cubic(180,210,airPoint(161.54,-26.55,0).x,t.x,-Math.sin(.16),Math.cos(t.yaw))
  const z=cubic(180,210,airPoint(161.54,-26.55,0).z,t.z,-Math.cos(.16),-Math.sin(t.yaw))
  return {x,z}
}

export function flightPath(s:number):Point{
  if(s<210)return curb(s)
  const raw=flyoverAt(s)
  let p:Point=raw
  if(s>14165){
    p=blend(raw,{x:raw.x,z:nathanCentre(raw.x)-2.9},ease((s-14165)/45))
  }
  for(let i=1;i<approach.length;i++){
    const d=s-flightCalls[i],r=Math.abs(d)
    if(r>=34)continue
    // Board and alight on a straight even where an imported polyline bends.
    // Preserve a longer pull-in on Nathan Road to clear the existing kerb.
    return blend(local(approach[i],d,0),p,ease((r-8.5)/25.5))
  }
  return p
}
export function flightPose(s:number){
  const p=flightPath(s),a=flightPath(s-2.55),b=flightPath(s+2.55)
  return {x:p.x,z:p.z,yaw:Math.atan2(a.z-b.z,b.x-a.x),y:flyoverHeight(s),
    pitch:Math.atan2(flyoverHeight(s+3)-flyoverHeight(s-3),6)}
}
export const flightPavements=flightStops.map((q,i)=>{
  const limits=i===0?[-7.4,4.9]:i===6?[-21,39.67]:[-12.63,7.26]
  return [local(q,limits[0],-1.8),waitPoint(q),local(q,limits[1],-1.8)]
})

export function atFlightStop(p:Point) {
  return flightStops.findIndex((q,i)=>Math.abs(p.x-q.x)<(i===6?43:19)&&Math.abs(p.z-q.z)<19)
}
export function flightWalkable(x:number,z:number){
  const i=atFlightStop({x,z})
  if(i<0)return false
  const a=flightStops[i],u=x-a.x,v=z-a.z,c=Math.cos(a.yaw),s=Math.sin(a.yaw)
  const [start,,end]=flightPavements[i]
  const along=u*c-v*s,across=u*s+v*c
  const door=Math.min(Math.abs(along),Math.abs(along+4.35))<1.03
  return across<(door?-.48:-.97)&&across> -3.794&&along>=-gap(start,a)-.015&&along<=gap(end,a)+.015
}

const speedLimit=(s:number)=>s<78?3.6:s<210?7.1:s<515?11:s<1030?16:s<1495?9.4:
      s<2480?18.55:s<6440?22.14:s<6970?14:s<11990?21.86:s<12560?15.7:s<14110?11.3:7.65
function schedule(){
  const legs:ReturnType<typeof motorLeg>[]=[]
  const boundaries=[0,...flightCalls,flyingDistance]
  for(const [i,s] of boundaries.slice(1).entries()){
    legs.push(motorLeg(boundaries[i],s,i?legs[i-1].end+dwell:0,flightPath,flightPose,speedLimit))
  }
  return {code:'A21',stops:flightStops,legs,arrivals:flightStops.map((_,i)=>legs[i].end),
    duration:legs.at(-1)!.end,offset:0}
}
export const flight=schedule()
