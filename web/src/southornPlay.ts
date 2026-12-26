import { clamp } from './road.ts'

// The same event times drive ball positions, player strides and audible impacts.
export const pads=[{x:1098.61,z:6.987},{x:1113.999,z:7.531},{x:1098.45,z:14.921},{x:1113.842,z:15.618}]
export const pitch={x:1107.76,z:31.804,yaw:-.052}
export const onCourt=(hour:number,rain:boolean)=>hour>=7&&hour<22.67&&!rain
export const busy=(hour:number,day:number)=>day%7>=5||hour>16.72

const mix=(a:number,b:number,t:number)=>a+(b-a)*clamp(t)
export const practiceSeconds=6.88
export const netTime=1.23
const radius=.149,release=1.967,rim=2.796,gravity=9.81
const upward=(rim-release)/netTime+.5*gravity*netTime
export const bounceTime=(upward+Math.sqrt(upward**2+2*gravity*(release-radius)))/gravity
const rebound=(gravity*bounceTime-upward)*.692
export function basketPlay(t:number) {
  const s=t%practiceSeconds, hoop=5.259, shooter=-1.318, catchAt=bounceTime+.394
  const retreat=clamp((s-catchAt-.216)/1.234)
  const catcher=4.837-1.2*retreat+1.2*clamp((s-5.706)/1.16)
  const stride=clamp((s-4.44)/.511)-clamp((s-5.706)/.848)
  const jump=.217*clamp(1-(Math.min(s,practiceSeconds-s)/.217)**2)
  const shooterX=shooter-.323-.71*stride
  let x=shooter,y=release
  if(s<netTime){
    x=mix(shooter,hoop,s/netTime)
    y=release+upward*s-gravity*s*s/2
  }else if(s<bounceTime){
    x=mix(hoop,5.317,(s-netTime)/(bounceTime-netTime))
    y=release+upward*s-gravity*s*s/2
  }else if(s<catchAt){
    const r=s-bounceTime
    x=mix(5.317,4.664,r/.394);y=radius+rebound*r-gravity*r*r/2
  }else if(s<4.44){
    x=catcher-.173
    const h=radius+.394*rebound-gravity*.394**2/2
    y=mix(h,1.366,(s-catchAt)/.693)
  }else if(s<5.46){
    const u=(s-4.44)/1.02
    x=mix(3.464,shooter-.71,u);y=1.366-.16*u+.593*u*(1-u)
  }else{
    x=shooterX+.323
    y=1.206+(release-1.423)*clamp((s-6.217)/.506)+jump
  }
  const action=s<.42?'release':s<4.53?'guard':s<5.66?'receive':s<6.217?'carry':'set'
  const partner=s<netTime?'guard':s<catchAt+.11?'receive':s<4.32?'carry':s<4.85?'pass':'guard'
  return {x,y,jump,shooterX,catcher,action,partner} as const
}

const drill=[
  [0,-12.49,0],[2.8,-4.9,-4.68],[5.6,2.31,-2.46],[8.1,7.42,4.12],[9.72,13.51,.116],
  [12.61,5.1,-5.1],[15.25,-2.16,2.49],[18.1,-6.38,4.47],[19.92,-12.49,0],
]
export const pitchSeconds=drill.at(-1)![0]
export function footballPlay(t:number){
  const s=t%pitchSeconds
  let i=1
  while(drill[i][0]<s)i++
  const [start,a,b]=drill[i-1],[end,c,d]=drill[i]
  const u=clamp((s-start-.26)/(end-start-.26)),f=u*(1.36-.36*u)
  const shot=i===4||i===8
  const x=mix(a,c,f),z=mix(b,d,f)
  const y=.16+(shot?2.05:.314)*u*(1-u)
  const team=drill.slice(0,-1).map(([,px,pz],j)=>{
    // Move into position before the pass reaches this player, then follow
    // through. Blend cyclically so both keepers finish on the starting pose.
    const dt=(s-drill[j][0]+1.5*pitchSeconds)%pitchSeconds-.5*pitchSeconds
    const weight=clamp((Math.abs(dt-.136)-.24)/1.01)
    const run=weight*Math.sin(2*Math.PI*s/pitchSeconds+2.1*j)
    const advance=.44+.55*weight
    const side=px<0?1:-1
    const nx=px-side*advance+run*.72,nz=pz+run*1.3
    const heading=dt>-.015&&dt<.557?Math.atan2(pz-drill[j+1][2],drill[j+1][1]-px):Math.atan2(nz-z,x-nx)
    return {x:nx,z:nz,heading,kicking:dt>=.194&&dt<.51,trapping:dt>-.21&&dt<.194,moving:weight>.04}
  })
  return {x,z,y,team,shot,age:s-start}
}
