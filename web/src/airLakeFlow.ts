import { clamp, gap, local, frontDoor, middleDoor, type Point } from './road.ts'
import { airFloor } from './airportLayout.ts'
import { approachWalk,driveWalk } from './resortLayout.ts'
import { r8a,r8b } from './resortDriveService.ts'
import { lakeBay } from './resortDriveWalk.ts'

// Start behind the railings, emerge through the gap, meet a friend, then
// follow the two GTC slopes with the same suitcase. Times are staged.
const {arrival,bus}=airFloor
type Key=[second:number,u:number,v:number,y?:number]
const guest:Key[]=[
  [0,11.19,44.09],[2.3,11.19,41.44],[6.6,5.77,41.44],[10.42,5.77,36.48],
  [13.8,10.25,36.48],[19,10.25,36.48],[30.4,24.92,36.48],[39,24.92,25.29],
  [59,-1.54,25.29],[74,-1.54,5.8],[80,-1.54,-2.16],[85,-7.16,-2.16],
  [89,-7.16,-6.06],[91,-5.11,-6.06],[103,9.5,-6.08,3.56],[106.1,13.48,-6.05,3.56],
  [129,42.78,-6.53,bus],[131,45.09,-6.53,bus],[140,45.09,-18.47,bus],
  [172.1,87.81,-18.47,bus],[180,87.81,-18.47,bus],[187,96.8,-18.47,bus],
]
export function meetArrival(time:number){
  const t=time%201
  let dist=0
  for(let j=1;j<guest.length;j++){
    const [s,u,v,y=arrival]=guest[j-1],[e,x,z,h=arrival]=guest[j]
    const length=Math.hypot(x-u,z-v,h-y)
    if(t>e){dist+=length;continue}
    const k=(t-s)/(e-s)
    const a=u+(x-u)*k,b=v+(z-v)*k,level=y+(h-y)*k
    // The bag rolls alongside its owner on the level. On a ramp both
    // wheels stay on the same cross section as the traveller.
    const along=clamp((t-86)/2)-clamp((t-131)/2)+clamp((t-139)/2)
    return {dist:dist+k*length,x:a,z:b,y:level,dx:x-u,dz:z-v,bagX:a+.54*(1-along),bagZ:b-.549*along,
      alpha:clamp(Math.min(t,187-t)/1.1)}
  }
}

// Both shuttle directions use pole 12356. Continue the passenger track at
// its last pavement key, not at an independent ambient spawn point.
function trace(path:Point[]){
  let start=0
  const steps=path.slice(1).map((q,i)=>{
    const p=path[i],d=gap(p,q),s=start
    start+=d
    return {p,dx:q.x-p.x,dz:q.z-p.z,d,s}
  })
  return (metres:number)=>{
    const a=steps.find(({s,d})=>metres<=s+d)
    if(!a||metres<0)return
    const t=(metres-a.s)/a.d
    return {x:a.p.x+t*a.dx,z:a.p.z+t*a.dz,dx:a.dx,dz:a.dz,dist:metres,
      alpha:clamp(Math.min(metres,start-metres)/1.38)}
  }
}
const shelterEnd=local(r8b.stops[1],middleDoor-frontDoor-7,-2.37)
const lakeTrack=trace([shelterEnd,...lakeBay.slice(1),...approachWalk.slice(5,9),...driveWalk.slice(1)])
export function alighter(clock:number,i:number){
  for(const route of [r8b,r8a]){
    const s=clock+route.offset-route.arrivals[1]
    const cycle=Math.floor(s/route.duration)
    const t=s-cycle*route.duration
    const first=(i?.69:1.55)+2.96+(7-.71)/1.44
    if(t<first||t>first+122)continue
    const point=lakeTrack((t-first)*(i?1.437:1.408))
    if(!point)return
    return {...point,row:((cycle%3+3)%3*2+3+i)%4}
  }
}
