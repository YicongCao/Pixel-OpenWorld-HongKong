import {clamp,gap,type Point,type Pose} from './road.ts'

// Sweep forward for traction and backward for braking. Corner limits are
// local to the curved part of each leg. Time is integrated from the two
// end speeds of every short chord, then inverted analytically for rendering.
export function motorLeg(a:number,b:number,start:number,
  pathAt:(s:number)=>Point, poseAt:(s:number)=>Pose & {pitch:number,y:number},
  ceiling:(s:number)=>number){
  const n=Math.ceil((b-a)/1.47),ds=(b-a)/n
  const path:Point[]=[],lengths=[0],speed:number[]=[],seconds=[0]
  const accel=1.45,brake=1.91
  for(let i=0;i<=n;i++){
    const s=a+i*ds,p=pathAt(s)
    path.push(p)
    if(i)lengths.push(lengths[i-1]+gap(p,path[i-1]))
    if(!i||i===n){speed.push(0);continue}
    const before=pathAt(s-4.5),after=pathAt(s+4.5)
    const j=Math.atan2(before.z-p.z,p.x-before.x)-Math.atan2(p.z-after.z,after.x-p.x)
    const curvature=Math.abs(Math.atan2(Math.sin(j),Math.cos(j)))/4.5
    const limit=ceiling(s)
    speed.push(Math.min(limit,Math.sqrt(1.901/Math.max(curvature,.00001)),
      Math.sqrt(speed[i-1]**2+2*accel*(lengths[i]-lengths[i-1]))))
  }
  for(let i=n-1;i>0;i--)speed[i]=Math.min(speed[i],Math.sqrt(speed[i+1]**2+2*brake*(lengths[i+1]-lengths[i])))
  for(let i=1;i<=n;i++)seconds.push(seconds[i-1]+2*(lengths[i]-lengths[i-1])/(speed[i-1]+speed[i]))
  const end=start+seconds[n],length=lengths[n]
  function sample(time:number){
    const t=Math.min(seconds[n],Math.max(0,time-start))
    let l=0,r=n
    while(r>l+1){
      const m=(l+r)>>1
      if(seconds[m]<t)l=m
      else r=m
    }
    const dt=t-seconds[l],v=speed[l]+(speed[r]-speed[l])*dt/(seconds[r]-seconds[l])
    const d=(speed[l]+v)*.5*dt,meters=lengths[l]+d
    const s=a+(l+clamp(d/(lengths[r]-lengths[l])))*ds
    return {...poseAt(s),s,speed:Math.max(0,v),meters}
  }
  return {start,end,path,lengths,length,peak:Math.max(...speed),accel,brake,sample}
}
