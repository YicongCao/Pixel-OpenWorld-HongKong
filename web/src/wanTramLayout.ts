// Johnston Road. Averaged paired OSM rails, smoothed in the game's local metres.
// Hermite tangents keep the road, grooves, trolley poles and stop islands aligned.
import { clamp, gap, local, type Pose } from './road.ts'

type Direction = -1 | 1
const axis = [
  [-176,1108.60,.427], [-111,1136.26,.425], [-104,1138.81,.284],
  [-96,1139.96,-.01], [-94,1139.89,-.044], [-24.35,1136.80,-.045],
  [16,1134.86,-.05], [43,1133.48,-.052], [49.25,1133.076,-.09],
  [59,1131.20,-.331], [67,1127.56,-.627], [75,1121.31,-.923], [112,1086.93,-.929],
]
function profile(z:number, slope:boolean) {
  let i=1
  while (i<axis.length-1 && axis[i][0]<z) i++
  const [a,x,u]=axis[i-1], [b,y,v]=axis[i], dz=b-a, t=(z-a)/dz
  const p=3*(y-x)/dz-2*u-v, q=u+v-2*(y-x)/dz
  return slope ? u+t*(2*p+3*q*t) : x+dz*t*(u+t*(p+q*t))
}
export const wanRailX = (z:number) => profile(z,false)
export const wanRailSlope = (z:number) => profile(z,true)
export const wanAtOffset = (z:number,d:number) => wanRailX(z)+d*Math.hypot(1,wanRailSlope(z))
export const trackOffset = 1.34
export const tramDoor = 3.42
export const halfWheelbase = 1.428
export const tramDwell = 10
export const tramPeriod = 90
export const tramCrossings = [49.25,-24.35,-95.59,-114.56]

export function onTrack(z:number,dir:Direction) {
  const slope=wanRailSlope(z)
  return {x:wanRailX(z)+dir*trackOffset*Math.hypot(1,slope), z, yaw:Math.atan2(-dir,dir*slope)}
}

// The rigid body follows the chord between the two axles, not the tangent
// at the centre. A tangent pose would put the rear flange 8 cm off the rail.
export function tramPose(z:number,dir:Direction) {
  const dz=halfWheelbase/Math.hypot(1,wanRailSlope(z))
  const a=wanAtOffset(z-dz,dir*trackOffset), b=wanAtOffset(z+dz,dir*trackOffset)
  return {x:(a+b)/2,z,yaw:Math.atan2(-2*dir*dz,dir*(b-a))}
}

function stop(id:string, name:string, en:string, z:number, rear:number, front:number) {
  const dir:Direction = id.endsWith('E') ? -1 : 1
  return {id,name,en,...tramPose(z,dir),dir,rear,front}
}
// Car-centred positions. Distances to island ends measured along the rail.
// 45E moved 1.6 m beyond the mapped point to clear the first H092 crossing.
export const tramStops = [
  stop('41E','盧押道','Luard Road',37.97,8.1,5.8),
  stop('43E','柯布連道',"O'Brien Road",-16.22,8.2,5.4),
  stop('45E','菲林明道','Fleming Road',-122.4,4.49,6.2),
  stop('56W','柯布連道',"O'Brien Road",-33.2,6,6),
  stop('58W','汕頭街','Swatow Street',32.57,5.6,5.4),
]
export type TramStop = typeof tramStops[number]

const modulo = (time:number) => (time%tramPeriod+tramPeriod)%tramPeriod
const easeSeconds = 4.8
// Arc length in the two running directions differs on the bends. Sample each
// independently, including the stop coordinates, so a door cannot drift.
function service(dir:Direction, offset:number) {
  const stops=tramStops.filter(s=>s.dir===dir), start=dir===-1?105:-169, end=dir===-1?-169:105
  const bounds=[start,...stops.map(s=>s.z),end]
  const legs=bounds.slice(1).map((z,i)=>{
    const from=bounds[i], steps=Math.ceil(Math.abs(z-from)*2)
    const length=[0]
    let p=onTrack(from,dir)
    for(let j=1;j<=steps;j++){
      const next=onTrack(from+(z-from)*j/steps,dir)
      length.push(length[j-1]+gap(p,next))
      p=next
    }
    function at(s:number) {
      let a=0,b=steps
      while (a+1<b) {
        const m=(a+b)>>1
        if(length[m]<s)a=m
        else b=m
      }
      const fraction=clamp((s-length[a])/(length[b]-length[a]))
      return from+(z-from)*(a+fraction)/steps
    }
    return {at, distance:length[steps], station:stops[i]}
  })
  const total=legs.reduce((sum,l)=>sum+l.distance,0)
  const cruise=total/(tramPeriod-stops.length*(tramDwell+easeSeconds))
  let clock=0
  const schedule=legs.map(({distance,station,at},i)=>{
    const begin=clock, accel=i?easeSeconds:0, brake=station?easeSeconds:0
    const arrive=begin+distance/cruise+(accel+brake)/2
    clock=arrive+(station?tramDwell:0)
    return {begin,arrive,depart:clock,accel,brake,distance,station,at,index:i}
  })
  // Integrate a half-cosine speed ramp for C2-continuous departures and stops.
  const run=(t:number)=>cruise*.5*(t-easeSeconds/Math.PI*Math.sin(Math.PI*t/easeSeconds))
  const speed=(t:number)=>cruise*.5*(1-Math.cos(Math.PI*t/easeSeconds))
  const chime=(t:number)=>Math.max(0,1-Math.abs(t)/.135,1-Math.abs(t-.31)/.135)
  function state(time:number) {
    const t=modulo(time+offset)
    const leg=schedule.find(l=>t<l.depart) || schedule[schedule.length-1]
    const {begin,arrive,depart,accel,brake,distance,station,at}=leg
    const elapsed=t-begin, left=arrive-t, cycle=Math.floor((time+offset)/tramPeriod)
    if(station && left<=0) {
      const dwell=-left
      return {...tramPose(station.z,dir),dir,cycle,leg:leg.index,progress:1,speed:0,stop:station.id,dwell,
        doors:clamp(Math.min(dwell-.4,depart-t-.85)/.88),bell:chime(t-depart+.61)}
    }
    const s=elapsed<accel ? run(elapsed) : left<brake ? distance-run(left) : cruise*(elapsed-accel/2)
    return {...tramPose(at(s),dir),dir,cycle,leg:leg.index,progress:elapsed/(arrive-begin),
      speed:elapsed<accel ? speed(elapsed) : left<brake ? speed(left) : cruise,
      stop:undefined,dwell:0,doors:0,bell:brake ? chime(2.1-left) : 0}
  }
  // Crossing windows share the same timetable as the cars, including extra
  // distance inside a curve. Do not poll future frames during path finding.
  function passage(z:number) {
    let a=0,b=tramPeriod
    for(let i=0;i<32;i++) {
      const t=(a+b)/2
      if(dir*(state(t-offset).z-z)<0)a=t
      else b=t
    }
    return (a+b)/2-offset
  }
  const red=(z:number)=>[passage(z-dir*7.1)-1.4,passage(z+dir*7.1)+1]
  const calls=schedule.slice(0,-1).map(({station,arrive,index})=>({station,at:arrive-offset,index}))
  return {state,red,calls}
}

const east=service(-1,0), west=service(1,19)
export function wanTramState(time:number) {
  return {east:east.state(time),west:west.state(time)}
}
export type TramState = ReturnType<typeof wanTramState>['east']

// Keep red through any gap shorter than eight seconds. Unroll the two
// adjacent periods before taking the complement, so green can span 90 → 0.
const signals=tramCrossings.map(z=>{
  const red=[east.red(z),west.red(z)].flatMap(([a,b])=>[-1,0,1,2].map(i=>[a+i*tramPeriod,b+i*tramPeriod]))
    .sort((a,b)=>a[0]-b[0])
  const greens:number[][]=[]
  let end=red[0][1]
  for(const [a,b] of red.slice(1)) {
    if(end>=0 && end<tramPeriod && a-end>=8)greens.push([end,a-end])
    end=Math.max(b,end)
  }
  return {z,greens}
})
export function wanCanCross(z:number,time:number,duration=5) {
  const signal=signals.find(s=>Math.abs(s.z-z)<.6)
  return !!signal && duration>=0 && signal.greens.some(([start,len])=>modulo(time-start)+duration<len)
}
export const wanPedGreen = (z:number,time:number) => wanCanCross(z,time,0)

// A pair from the front exit occupies each platform. At the following call
// they board at the rear, walk through the saloon and leave at the next stop.
// Swap the actor roles only while both references share the same coordinates,
// pose and wardrobe. All paths can be sampled after a save or a clock skip.
const queue=-1.946
const boarding=[
  [[0,-tramDoor,queue],[1.36,-tramDoor,queue],[3.17,-tramDoor,-.043],[6.46,-.22,-.043]],
  [[0,-2.27,queue],[2.31,-2.27,queue],[3.51,-tramDoor,queue],[5.31,-tramDoor,-.043],[7.5,-1.29,-.043]],
]
const alighting=[
  [[0,tramDoor,-.376],[1.39,tramDoor,-.376],[2.95,tramDoor,queue],[4.12,2.27,queue],
    [6.41,2.27,queue],[12.1,-tramDoor,queue]],
  [[0,2.36,-.043],[1.73,2.36,-.043],[2.47,3.135,-.043],[2.78,3.21,-.31],[3.07,tramDoor,-.376],
    [4.61,tramDoor,queue],[6.41,tramDoor,queue],[12.1,-2.27,queue]],
]
const aisle=[
  [[0,-.22,-.043],[.18,-.22,-.043],[.62,3.135,-.043],[.67,3.21,-.31],[.72,tramDoor,-.376]],
  [[0,-1.29,-.043],[.18,-1.29,-.043],[.66,2.36,-.043]],
]

function rider(origin:Pose,path:number[][],age:number,identity:number,j:number,openAir:boolean){
  let u=path[0][1],v=path[0][2],walk=0,moving=false,heading=0
  for(let i=1;i<path.length;i++){
    const [t,x,z]=path[i],f=clamp((age-path[i-1][0])/(t-path[i-1][0]))
    const dx=x-u,dz=z-v,d=Math.hypot(dx,dz)
    walk+=d*f
    u+=dx*f;v+=dz*f
    if(d>.001)heading=Math.atan2(-dz,dx)
    if(f<1){moving=d>.001;break}
  }
  const y=.22+.211*clamp((v+1.2)/.378)
  const umbrella=openAir?clamp((-v-1.27)/.56)*clamp((age-4.65)*2)*clamp((tramPeriod-.4-age)*2):0
  return {...local(origin,u,v),y,u,v,row:((identity+2*j)%4+4)%4,walk,moving,heading:origin.yaw+heading,umbrella}
}
const calls=[...east.calls,...west.calls]
export const tramCalls=calls.map(c=>c.at)
export function tramRiders(time:number,state=wanTramState(time)){
  const list:ReturnType<typeof rider>[]=[]
  for(const {station,at,index} of calls){
    const cycle=Math.floor((time-at)/tramPeriod),age=modulo(time-at)
    for(let j=0;j<2;j++)list.push(rider(station,alighting[j],age,cycle-index+station.dir,j,station.id==='58W'))
  }
  for(const p of [state.east,state.west])for(let j=0;j<2;j++){
    const id=p.cycle-p.leg+p.dir-Number(!!p.stop)
    list.push(rider(p,p.stop?boarding[j]:aisle[j],p.stop?p.dwell:p.progress,id,j,false))
  }
  return list
}
