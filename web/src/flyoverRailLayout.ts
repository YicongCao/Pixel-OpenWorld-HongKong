import shore from '../../data/blocks/tst-canton-demo/lantau-shore.json' with {type:'json'}
import {clamp,local} from './road.ts'
import {flyoverAt} from './flyoverLayout.ts'

const ordered=[219994040,219993789,219994059,219993851,219993794,219993841,219993715,219993718] as const
const trace=ordered.flatMap(w=>shore.features[w])
// Fit the two running lines to the surveyed corridor. The .45 scale leaves
// too little room for unscaled crash barriers at a few of the cross sections.
const ease=(n:number)=>{const u=clamp(n);return u*u*(3-2*u)}
function survey(s:number) {
  const p=flyoverAt(s),sn=Math.sin(p.yaw),cs=Math.cos(p.yaw)
  let best=1e8,d=-14
  for(let i=1;i<trace.length;i++){
    const [x,z]=trace[i-1],[a,b]=trace[i]
    const dx=a-x,dz=b-z
    const u=clamp(((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz||1))
    const nx=x+dx*u-p.x,nz=z+dz*u-p.z
    const ds=nx*nx+nz*nz
    if(ds<best){best=ds;d=nx*sn+nz*cs}
  }
  const q=local(p,0,Math.min(-10.98,d-1.26))
  // At the station the track is straight for the length of the platforms.
  const w=ease((94-Math.abs(s-6089))/42)
  const a=local({x:-2670.85,z:6152.25,yaw:2.2493},s-6089,1.86)
  return {x:q.x+(a.x-q.x)*w,z:q.z+(a.z-q.z)*w}
}
export const railStart=3192,railEnd=6768
const points=Array.from({length:1+(railEnd-railStart)/3},(_,i)=>survey(railStart+i*3))
const samples=points.map((_,i)=>{
  let x=0,z=0
  for(let j=-4;j<=4;j++){
    const a=points[Math.max(0,Math.min(points.length-1,i+j))]
    x+=a.x/9
    z+=a.z/9
  }
  return {x,z}
})
function track(s:number) {
  const u=(s-railStart)/3,i=Math.min(samples.length-2,Math.max(0,Math.floor(u)))
  const a=samples[i],b=samples[i+1]
  return {x:a.x+(b.x-a.x)*(u-i),z:a.z+(b.z-a.z)*(u-i)}
}
export function coastRail(s:number,v=0){
  const p=track(s),a=track(s-4.7),b=track(s+4.7)
  const yaw=Math.atan2(a.z-b.z,b.x-a.x)
  const bend=1+1.42*ease((118-Math.abs(s-6089))/64)
  return {...local({...p,yaw},0,v*bend),yaw,y:.392}
}

// Accelerate and brake at a platform. Express trains continue through and
// alternate with stopping trains. These headways belong to the simulation.
export function lineMotion(clock:number,direction:number){
  const period=182.1,running=clock+(direction===1?7.04:-31.54)
  const pass=Math.floor(running/period),t=running-pass*period
  const express=pass%2===0,speed=express?27.6:24.31
  const time=(direction===1?6089-railStart:railEnd-6089)/speed
  const phase=t-time-7.19
  if(express)return {s:6089+direction*(phase+5.37)*speed,express}
  const run=Math.max(0,Math.abs(phase)-8.25),ramp=11.69
  const distance=speed*(run<ramp?run*run/(2*ramp):run-ramp/2)
  return {s:6089+direction*Math.sign(phase)*distance,express}
}

// Keep a constant distance between couplings even where the rail chord
// shortens against a bend of the adjacent motorway.
export function coastalCars(clock:number,direction:number){
  const {s,express}=lineMotion(clock,direction)
  const offset=-1.183*direction
  if(s<railStart-8||s>railEnd+8)return []
  let at=s
  return Array.from({length:6},(_,i)=>{
    if(i>0){
      const p=coastRail(at,offset)
      let delta=10.61
      for(let j=0;j<4;j++){
        const q=coastRail(at-direction*delta,offset)
        delta*=10.61/Math.max(.16,Math.hypot(p.x-q.x,p.z-q.z))
      }
      at-=delta*direction
    }
    const p=coastRail(at,offset)
    return {...p,yaw:p.yaw+(direction<0?Math.PI:0),s:at,express}
  })
}
