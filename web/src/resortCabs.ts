import * as T from 'three'
import { createTaxi } from './taxi.ts'
import { motorLeg } from './motorLeg.ts'
import { local } from './road.ts'
import { fantasyWalk } from './resortLayout.ts'
import { lines } from './transit.ts'
import type { Kit } from './resortKit.ts'

// The service entrance is an off-route turnaround on the stage. The
// clockwise main roundabout and both outer lanes retain their old alignment.
function loop(){
  const a=fantasyWalk[1],b=fantasyWalk[6]
  const base={...a,yaw:Math.atan2(a.z-b.z,b.x-a.x)}
  const points=[[-50,5.241],[30,5.241],[121,5.241],[186,5.241],[199,5.241],[206.71,4.378],[212.87,.787]]
  for(let i=-9;i<=9;i++){
    const angle=i*Math.PI/12
    points.push([233.255+20.813*Math.cos(angle),9.741+20.813*Math.sin(angle)])
  }
  points.push([212.87,19.527],[206.92,16.827],[199,16.381],[173,16.381],
    [91,16.381],[30,16.381],[-22,16.381],[-40,16.495],[-52,17.754])
  for(let i=6;i<=18;i++){
    const angle=i*Math.PI/12
    points.push([-59+6.424*Math.cos(angle),11.665+6.424*Math.sin(angle)])
  }
  const path=new T.CatmullRomCurve3(points.map(([u,v])=>new T.Vector3(u,0,v)),true)
  // Align arc-length samples with every knot. A uniform table that misses
  // the change from a long straight to a short arc causes a speed spike.
  path.arcLengthDivisions=points.length*256
  const length=path.getLength()
  function at(s:number){
    const p=path.getPointAt(T.MathUtils.euclideanModulo(s,length)/length)
    return local(base,p.x,p.z)
  }
  function pose(s:number){
    const a=at(s-.22),b=at(s+.22)
    return {...at(s),yaw:Math.atan2(a.z-b.z,b.x-a.x),pitch:0,y:.044}
  }
  // Same cruise ceiling as the shuttles. MotorLeg brakes before the
  // roundabout and comes to rest at the service entrance, never mid-turn.
  return motorLeg(0,length,0,at,pose,()=>11)
}

export const fantasyLoop=loop()
// Transit gives both services the same city-wide cycle, including their
// offstage time. Dispatch 15 laps per cab. A 12.6 s offset leaves all five
// conflicts on the four R8 legs between departures, including the two
// earlier roundabout entries on either side of Inspiration Lake.
const spacing=lines.r8a.duration/45
export function resortCab(clock:number,index:number){
  const since=clock-12.6-index*spacing
  const cycle=3*spacing,run=Math.floor(since/cycle)
  const pose=fantasyLoop.sample(since-run*cycle)
  return {...pose,meters:pose.meters+run*fantasyLoop.length}
}

export function circulation(k:Kit){
  const group=new T.Group(),cab=createTaxi(),fleet=[cab,cab.clone(),cab.clone()]
  group.name='DIS · Fantasy Road traffic'
  const wheels=fleet.map(car=>car.children.filter(o=>o.name.endsWith('Axle')))
  group.add(...fleet)
  k.root.add(group)
  k.animate(f=>{
    group.visible=f.p.z>5430&&f.p.z<5900&&f.p.x< -1710
    if(!group.visible)return 0
    for(const [i,obj] of fleet.entries()){
      const p=resortCab(f.clock,i)
      obj.position.set(p.x,p.y,p.z)
      obj.rotation.y=p.yaw
      for(const wheel of wheels[i])wheel.rotation.z=-p.meters/.32
    }
    return 0
  })
}
