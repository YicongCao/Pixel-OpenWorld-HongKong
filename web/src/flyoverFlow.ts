import {streetSection} from './flyoverSection.ts'
import {clamp,local} from './road.ts'

// Travel in a lane is periodic in entry time, independent of visibility.
// Accelerate on the motorway then fall back to street speed on Sham Mong.
// A common timetable keeps trucks in their own lane through the tunnel.
const direction=[1,-1,-1,-1] as const
const spacing=[8.84,8.18,7.24,13.11]
const lanes=[-1.95,1.95,5.49,9.03]
const roadTime=(s:number)=>s<=12060?s/21.5:
  s<12620?12060/21.5+Math.log(21.5/(21.5-(s-12060)*.02))/.02:
  12060/21.5+Math.log(21.5/10.3)/.02+(s-12620)/10.3
const change=roadTime(12060),slow=roadTime(12620)
function distance(t:number) {
  return t<=change?t*21.5:t<slow?12060+21.5*(1-Math.exp(-.02*(t-change)))/.02:
    12620+10.3*(t-slow)
}
export function streamPose(s:number,lane:number){
  const p=streetSection(s)
  const w=clamp((s-11990)/586)
  const v=p.centre+lanes[lane]*(1-.212*w)
  const d=direction[lane]
  return {...local(p,0,v),y:p.y,yaw:p.yaw+(d===-1?Math.PI:0),pitch:d*p.pitch,v}
}
export function streamCars(clock:number,s:number) {
  const cars=[]
  const pivot=roadTime(s)
  for(let lane=0;lane<4;lane++){
    const dir=direction[lane],interval=spacing[lane]
    const speed=[1.11,1.06,.946,.82][lane]
    const t=clock*dir*speed+lane*11.64
    const nearest=Math.round((pivot-t)/interval)
    for(let i=nearest-5;i<=nearest+5;i++){
      const hash=Math.imul(i*7+lane,55037)>>>0
      const q=distance(t+(i+(hash%101)*.0036)*interval)
      const end=lane===3?11985:lane===0?12160:14216
      if(q<1777||q>end||Math.abs(s-q)>391) continue
      // Keep a gap in the outside lane for the westbound R8. Drop a
      // complete trip at its source so trucks never vanish during a merge.
      const westExit=clock+(roadTime(q)-roadTime(6720))/speed
      if(lane===3&&westExit>621&&westExit<678)continue
      const available=lane===3?8:6
      const type=lane===3?6+hash%2:hash%available
      cars.push({...streamPose(q,lane),s:q,lane,id:i,type,dir,
        speed:(q<12060?21.5:Math.max(10.3,21.5-(q-12060)*.02))*speed})
    }
  }
  return cars
}
