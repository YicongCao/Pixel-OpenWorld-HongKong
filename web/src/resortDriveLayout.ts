import route from '../../data/blocks/tst-canton-demo/resort-bus.json' with {type:'json'}
import { bbiWest,bbiYaw } from './lantauBBILayout.ts'
import { flightCalls,flightPose } from './flyoverService.ts'
import { flyoverHeight } from './flyoverLayout.ts'
import { atDis,fantasyWalk } from './resortLayout.ts'
import { clamp,local,type Point } from './road.ts'

// s follows the archived R8 loop. Only two passenger arcs are playable.
// The missing bridge turnaround between them is never interpolated.
const trace=route.trace
const smooth=(u:number)=>{const t=clamp(u);return t*t*(3-2*t)}
const blend=(p:Point,q:Point,u:number)=>({x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u})
export const lakeReturn=route.stops[4].s-route.stops[1].s
export const resortCalls=[11.84,519,flightCalls[2]-4717.8,6946.202,519+lakeReturn,9143]
function raw(s:number){
  let l=0,r=trace.length-1
  while(r-l>1){
    const m=(l+r)>>1
    if(trace[m][0]<s)l=m
    else r=m
  }
  const [a,x,z]=trace[l],[b,bx,bz]=trace[r]
  return blend({x,z},{x:bx,z:bz},(s-a)/(b-a))
}
function rounded(s:number){
  const reach=11.9
  let x=0,z=0
  for(let i=-4;i<=4;i++){
    const q=raw(s+reach*i/4)
    x+=q.x;z+=q.z
  }
  return {x:x/9,z:z/9}
}
const avenue={...fantasyWalk[1],yaw:Math.atan2(fantasyWalk[1].z-fantasyWalk[6].z,fantasyWalk[6].x-fantasyWalk[1].x)}
function lane(p:Point,frame:typeof avenue,v:number,t:number){
  const u=Math.cos(frame.yaw)*(p.x-frame.x)-Math.sin(frame.yaw)*(p.z-frame.z)
  return blend(p,local(frame,u,v),t)
}
function lakeTurn(s:number){
  const r=8.65,u=s-533,angle=clamp(u/(Math.PI*r))*Math.PI
  const x=-1958.02+r*Math.cos(angle)
  const z=5846.55+Math.min(0,u)+r*Math.sin(angle)-Math.max(0,u-Math.PI*r)
  const f=smooth((s-476)/34)*smooth((598-s)/34)
  return blend(rounded(s),{x,z},f)
}
export function resortPath(s:number):Point{
  const r=10.8,corner=51.8+Math.PI*r/2
  if(s<corner){
    const a=Math.max(0,(s-51.8)/r)
    return atDis(-101.8+Math.max(0,51.8-s)-r*Math.sin(a),5.02-r*Math.cos(a))
  }
  if(s<382){
    const exit=atDis(-112.6,5.02+s-corner)
    const p=blend(exit,rounded(s),smooth((s-87)/47))
    const f=smooth((s-94)/60)*smooth((379-s)/32)
    return lane(p,avenue,6.47,f)
  }
  if(s>=476&&s<598)return lakeTurn(s)
  if(s>=8520&&s<=8666)return resortPath(s-lakeReturn)
  if(s>1640&&s<3000)return s>1741?flightPose(s+4717.8):
      blend(rounded(s),flightPose(s+4717.8),smooth((s-1640)/101))
  if(s>6900&&s<6980){
    const line=local(bbiWest,s-6951.192,1.5)
    return blend(line,rounded(s),smooth((Math.abs(s-resortCalls[3])-12)/19))
  }
  if(s>=6980&&s<=7460){
    const join=local(flightPose(13750-s),0,14.4)
    return blend(rounded(s),join,smooth((s-6980)/31)*smooth((7460-s)/83))
  }
  if(s>8738&&s<9014)return lane(rounded(s),avenue,14.64,smooth((s-8738)/27)*smooth((9014-s)/36))
  if(s>9034){
    const radius=8.08,join=9118,base=join-Math.PI*radius/2
    const a=clamp((join-s)/(radius*Math.PI/2))*Math.PI/2
    if(s>=base)return atDis(-98-radius*Math.sin(a)+Math.max(0,s-join),-18.906-radius*(1-Math.cos(a)))
    const b=clamp((base-s)/(Math.PI*radius))*Math.PI
    const p=atDis(-98-2*radius+radius*Math.cos(b),-18.906-radius*(1+Math.sin(b))+Math.max(0,base-Math.PI*radius-s))
    return blend(rounded(s),p,smooth((s-9034)/40))
  }
  return rounded(s)
}
function height(s:number){
  const u=s>8000?s-lakeReturn:s
  if(u>409&&u<649)return .212*Math.max(smooth((u-420)/30)*smooth((510-u)/21),smooth((u-544)/30)*smooth((635-u)/23))
  if(s<1310)return 8.8*smooth((s-864)/163)
  if(s<3000)return 8.8+(flyoverHeight(s+4717.8)-8.8)*smooth((s-1310)/61)+
    8.15*smooth((s-1358)/134)*smooth((1674-s)/118)
  if(s<7600)return flyoverHeight(13750-s)+(8.8-11)*smooth((s-7480)/120)
  return 8.8*smooth((8141-s)/158)
}
export function resortPoint(s:number){
  const p=resortPath(s),a=resortPath(s-2.55),b=resortPath(s+2.55)
  return {x:p.x,z:p.z,y:height(s),yaw:Math.atan2(a.z-b.z,b.x-a.x),
    pitch:Math.atan2(height(s+3)-height(s-3),6)}
}

// One coordinate for the same traffic in both render and sound. The
// return ramp runs against the A21 chainage. Off the common section it
// would be wrong to keep hearing vehicles from North Lantau Highway.
export function sharedHighway(p:Point & {y:number},line:string,s?:number){
  if(s!==undefined){
    if(line==='a21')return s
    if(line==='r8a'&&s>1250&&s<2170)return s+4717.8
    if(line==='r8b'&&s>6900&&s<7580)return 13750-s
  }
  return bbiYaw(p)!==undefined?6805:undefined
}
