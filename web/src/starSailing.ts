import {clamp,gap,local,type Pose} from './road.ts'
import {tstBerth,tstSide,surveyedTstCentral} from './starTstLayout.ts'
import {centralBerth,centralSide} from './starCentralLayout.ts'

// Keep the surveyed mid-channel bends. Extend the final tangents at each
// berth by a full hull length before bending out into the fairway.
export const berths=[tstBerth,centralBerth]
export const dockSides=[tstSide,centralSide] as const
const marks=[tstBerth,local(tstBerth,18,0),local(tstBerth,36,0),{x:312,z:147},{x:339,z:164},
  ...surveyedTstCentral.filter(p=>p.x>=361&&p.x<=453.01),
  local(centralBerth,-39.6,0),local(centralBerth,-19.62,0),centralBerth]
// Arc-length index of a cubic Hermite spline. Tangents are in metres;
// both directions follow the same curve, without a U-turn in port.
function tangent(i:number){
  const a=marks[Math.max(i-1,0)],b=marks[Math.min(i+1,marks.length-1)]
  return {x:(b.x-a.x)/gap(a,b),z:(b.z-a.z)/gap(a,b)}
}
const links=marks.slice(1).map((b,i)=>{
  const a=marks[i],u=tangent(i),v=tangent(i+1),l=gap(a,b)
  function pose(t:number):Pose{
    const h=t*t*(3-2*t),k=t*(1-t)
    const at=(c:'x'|'z')=>a[c]+h*(b[c]-a[c])+k*l*(u[c]*(1-t)-v[c]*t)
    const slope=(c:'x'|'z')=>6*k*(b[c]-a[c])+l*(u[c]*(1-t)*(1-3*t)+v[c]*t*(3*t-2))
    return {x:at('x'),z:at('z'),yaw:Math.atan2(-slope('z'),slope('x'))}
  }
  const n=Math.ceil(2*l),s=[0]
  for(let j=1;j<=n;j++)s.push(s[j-1]+gap(pose((j-1)/n),pose(j/n)))
  return {length:s[n],at:(d:number)=>{
    let lo=0,hi=n
    while(hi-lo>1){
      const m=(hi+lo)>>1
      if(s[m]<=d)lo=m
      else hi=m
    }
    return pose((lo+clamp((d-s[lo])/(s[hi]-s[lo])))/n)
  }}
})
export const passageLength=links.reduce((n,r)=>n+r.length,0)
export function onFairway(d:number){
  for(const link of links){
    if(d<link.length)return link.at(d)
    d-=link.length
  }
  return centralBerth
}
export const moored=60,crossing=120,legSeconds=moored+crossing,sailingPeriod=2*legSeconds
const ramp=18,cruise=passageLength/(crossing-ramp)
const run=(t:number)=>cruise*.5*(t-ramp/Math.PI*Math.sin(Math.PI*t/ramp))
const ease=(k:number)=>(1-Math.cos(Math.PI*clamp(k)))*.5
export function sailing(clock:number){
  const index=Math.floor(clock/legSeconds),origin=(index%2+2)%2
  const age=clock-index*legSeconds,t=age-moored,left=crossing-t,docked=t<=0
  const s=docked?0:t<ramp?run(t):left<ramp?passageLength-run(left):cruise*(t-ramp/2)
  const speed=docked?0:cruise*ease(Math.min(t,left)/ramp)
  const direction=origin===0?1:-1
  const progress=s/passageLength
  const chain=origin===0?s:passageLength-s
  const pose=docked?berths[origin]:onFairway(chain)
  const open=docked?ease(Math.min(age-1.5,moored-2-age)/2.6):0
  const side=docked?dockSides[origin]:0
  // Fade the swell as the ropes take the load. Nobody has to step onto
  // a vertically moving gangway.
  const rise=.067*Math.sin(clock*1.243)*speed/cruise
  return {...pose,age,index,origin,direction,speed,progress,chain,docked,open,side,
    y:-.65+rise,heading:direction===1?pose.yaw:pose.yaw+Math.PI} as const
}
export type Sailing=ReturnType<typeof sailing>
