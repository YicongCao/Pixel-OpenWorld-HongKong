import { lines } from './transit.ts'
import { airPoint } from './airportLayout.ts'
import { clamp } from './road.ts'

const pi=Math.PI

// Rest in the loading bay, with a quadratic acceleration profile over the
// last few metres. Before and after that travel at constant approach speed.
function dwell(t:number,wait:number,speed:number) {
  const d=Math.max(0,Math.abs(t)-wait)
  return (t<0?-1:1)*speed*(d<5?.1*d*d:d-2.5)
}
const open=(t:number,wait:number)=>clamp((wait-Math.abs(t)-.48)*1.18)
// The inbound service lane runs opposite the boarding side. Follow the
// left hairpin of way 770978288 at low speed, with a slightly wider radius
// for the full-size 12 m bus, then ease in alongside the pavement.
function coachPose(t:number){
  const before=-t-16
  const r=5.3,speed=3.46,arc=pi*r/speed
  if(before>=3+arc){
    const d=before-3-arc
    const distance=speed*d+(d<2.5?d*d:5*(d-1.25))
    return {busX:61.09+distance,busZ:-.25,busYaw:pi}
  }
  if(before>=3){
    const a=pi*(before-3)/arc
    return {busX:61.09-r*Math.sin(a),busZ:-5.55-r*Math.cos(a),busYaw:a}
  }
  const x=before>0?76.45-6.78*before+(6.78-speed)*before*before/6:93.4+dwell(t,11,6.78)
  const u=clamp((x-61.09)/29.75)
  return {busX:x,busZ:-10.85-2.77*u*u*(3-2*u),busYaw:Math.atan(2.77*6*u*(1-u)/29.75)}
}
export function airportMotion(time:number) {
  const busTime=((time+22)%72+72)%72-36
  const vanTime=(time+18)%58-29
  return {busTime,vanTime,...coachPose(busTime),vanX:-14-dwell(vanTime,8,6.05),
    busDoors:open(busTime,11),vanDoor:open(vanTime,8)}
}

// Both the glass-side sound field and the meshes follow this one clock.
export function apronMotion(time:number) {
  const t=(time+8)%118
  const u=clamp(Math.min(t-5,113-t)/46)
  return {planeZ:101.8+14.9*u*u*(3-2*u),haul:4*u*(1-u),baggageX:time*3.69%114-42}
}

// Keep the environmental A11 out of the A21 boarding window over the
// entire service cycle. Reuse the same feeder time for actors and sound.
export function feederTime(clock:number) {
  const line=lines.a21
  return 14+(clock+line.offset-line.arrivals[0])*17*72/line.duration-36
}
export function groundBuses(clock:number){
  return [feederTime(clock)].map(t=>{
    const {busX,busZ,busTime,busDoors}=airportMotion(t)
    const before=coachPose(busTime-.05)
    const speed=Math.hypot(before.busX-busX,before.busZ-busZ)*20
    return {...airPoint(busX,busZ,0),speed,doors:busDoors}
  })
}
