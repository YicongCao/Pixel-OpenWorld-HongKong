import {clamp,gap,type Point} from './road.ts'
import {ausF} from './austinLayout.ts'
import {kowloonPaths} from './kowloonDriveLayout.ts'
import evidence from '../../data/blocks/tst-canton-demo/west-walk.json' with {type:'json'}

// Only the staged planar runs enter the scene. Heights are game floor datums,
// not China or Hong Kong survey elevations. Leave station E on its own level.
const at=(x:number,z:number,y:number)=>({x,z,y})
type Landing=ReturnType<typeof at>
const runs=evidence.design.runsXZ
const level=(line:number[][],height:number)=>line.map(([x,z])=>at(x,z,height))
// Fit the S-level trace to the existing F lift, 1.33 m off the centre
// of the portal. The station stairs and the public escalator remain scenery.
export const ausApproach=[ausF,at(-215.01,15.2,ausF.y),at(-215.01,17.41,ausF.y)]
export const ausPublic=[at(-215.01,17.41,-8.1),...level([...runs['AUS-concourse'],...runs.subway.slice(1)],-8.1)]
export const ausLift:[Landing,Landing]=[ausApproach.at(-1)!,ausPublic[0]]
export const wekBridge=level([...runs['WEK-L1'],...runs['M-bridge'].slice(1)],6.22)
// B1 is traced in the unpaid concourse of the station drawing. There is no
// paid platform or direct route across the central void on L1.
export const wekHall=[ausPublic.at(-1)!,at(-288,106,-8.1),at(-284,124,-8.1),at(-277,152,-8.1),
  at(-269.5,164.1,-8.1),at(wekBridge[0].x,wekBridge[0].z,-8.1)]
export const wekLift:[Landing,Landing]=[wekHall.at(-1)!,wekBridge[0]]
export const elementsOne=level(runs['ELEMENTS-1'],6.22)
export const elementsTwo=level(runs['ELEMENTS-2'],12.22)
elementsTwo[elementsTwo.length-1]=kowloonPaths[3][1] as Landing
export const elementsLift:[Landing,Landing]=[elementsOne.at(-1)!,elementsTwo[0]]

export const westWalks=[ausApproach,ausPublic,wekHall,wekBridge,elementsOne,elementsTwo]
export const westLifts=[ausLift,wekLift,elementsLift]
export const westLiftName=(z:number,up:boolean)=>z<60?up?'乘升降機往出口 F':'乘升降機往大堂':
  z<200?up?'乘升降機往 M 出口':'乘升降機往 B1':up?'乘升降機往 2 樓':'乘升降機往 1 樓'
const corridors=westWalks.flatMap((path,index)=>path.slice(1).map((b,i)=>{
  const a=path[i],l=gap(a,b)
  return {a,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l,l,r:index===0?.72:1.44}
}))

export function westIndoorWalk(x:number,z:number,y:number){
  if(x> -212||x< -332||z<12||z>368)return false
  for(const {a,dx,dz,l,r} of corridors){
    if(Math.abs(a.y-y)>.01)continue
    const u=x-a.x,v=z-a.z,t=Math.min(l,Math.max(0,u*dx+v*dz))
    if((u-t*dx)**2+(v-t*dz)**2<r*r)return true
  }
  return false
}

// Give each lift a single ownership interval, including a restored cabin in
// mid travel. Keep the old Austin ramp, ICC and the public art bridge outside.
export function westInterior(p:Point&{y:number}){
  const {x,y,z}=p
  if(x> -212||x< -332||z<13.22||z>366)return false
  if(z<26&&y<=-4.09)return true
  if(y< -7.9&&z<180)return true
  if(z>160&&z<212&&(Math.abs(y-6.22)<.012||gap(p,wekLift[0])<.01))return true
  if(z<208||z>365.24||y<6.2)return false
  return gap(p,elementsLift[0])<.01||westIndoorWalk(x,z,y)
}

export function westIndoorYaw(p:Point&{y:number}){
  if(!westInterior(p))return
  if(p.z<25)return -Math.PI+Math.PI*.5*clamp((p.z-17.9)/7)
  if(p.z<78)return -Math.PI/2-1.182*clamp((p.z-36)/9)*clamp((75-p.z)/11)
  if(p.z<208.7)return -Math.PI/2
  if(p.y<9.22)return 1.12-.88*clamp((p.z-249)/9)+.88*clamp((p.z-263)/12)-1.85*clamp((p.z-284)/21)
  return -.73+.49*Math.min(1,Math.max(0,(p.z-315)/45))
}
