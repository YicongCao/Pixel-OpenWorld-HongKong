import { clamp, local } from './road.ts'
import { nathanCentre, nathanSlope } from './nathanLayout.ts'
import { flightCalls, flightPose } from './flyoverService.ts'

export const roadStart=163
export const roadEnd=14302.124
const ease=(u:number)=>{const t=clamp(u);return t*t*(3-2*t)}
export const cutCover=(s:number)=>clamp(Math.min((s-9714+9)/24,(10445+9-s)/24))

// Kerbs are measured perpendicular to the driven path, except where the
// imported street already has a cross-section and a dedicated pull-in.
export function streetSection(s:number) {
  const pose=flightPose(s)
  let left=-3.51,right=5.89
  if(s<1650) {
    const w=1-Math.max(ease((s-1194)/41)*ease((1468-s)/105),ease((265-s)/52))
    left=-3.11-.4*w
    right=2.49+3.4*w
  }
  if(s>=1550){
    const w=ease((s-1550)/220)
    left+=(-5.64-left)*w
    right+=(16.62-right)*w
  }
  if(s>11990) {
    const w=ease((s-11990)/600)
    left+=2.28*w
    right-=6.4*w
  }
  if(s>14165){
    const w=ease((s-14165)/46)
    left+=.36*w
    right-=1.42*w
    pose.z+=(nathanCentre(pose.x)-2.9-pose.z)*w
    pose.yaw+=(-Math.atan(nathanSlope(pose.x))-pose.yaw)*w
  }
  const call=flightCalls.findIndex((at,i)=>i>0&&i<6&&Math.abs(at-s)<51)
  // Long flat, straight border at each stop. The shelter is outside the
  // walkable strip. Move the kerb away gradually on both sides.
  const d=call<0?Infinity:s-flightCalls[call]
  const reach=call===2?14:31
  // The rear-left corner swings out on departure from the interchange.
  // Open the lane two units earlier, beyond the two door landings.
  const bay=ease((reach+11-Math.abs(d-2)-Number(call===2&&d>9)*2)/reach)
  const centre=(right+left)/2
  left+=(-1.5-left)*bay
  const paving=s>=12600?4.04+bay*1.64:s>=1200&&s<1280||s>=6765&&s<6854?5.76:0
  const base={s,...pose,left,right,centre,paving,call,bay}
  return {...base,at:(v:number)=>local(base,0,v)}
}
