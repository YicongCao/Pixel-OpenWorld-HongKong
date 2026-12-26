import { nathanCentre, nathanSlope } from './nathanLayout.ts'
import { timetable, tour } from './transit.ts'
import type { Pose } from './road.ts'

// Reserve the passing times of both buses before adding red taxis. Work in
// departure time at the corridor boundary. Every downstream sample excludes
// all departures that would put a taxi beside a turning or dwelling bus.
const speed=7.3
const direction=[-1,1]
const start=[219,-1037]
const period=tour.duration, span=(start[0]-start[1])/speed
const cycle=(t:number)=>(t%period+period)%period
function slots() {
  const count=Math.floor(period/21)
  const gaps=direction.map(()=>new Set<number>())
  for(let t=0;t<period;t+=.4)for(const bus of Object.values(timetable(t))) {
    if(bus.x<start[1]-18||bus.x>start[0]+18||Math.abs(bus.y)>3)continue
    const side=bus.z-nathanCentre(bus.x)
    for(const [i,dir] of direction.entries()){
      if(Math.abs(side+dir*2.9)>4.65) continue
      const startTime=cycle(t-(bus.x-start[i])*dir/speed)
      const index=Math.round(startTime*count/period)
      if(Math.abs(index*period/count-startTime)<2.6)gaps[i].add(index%count)
    }
  }
  return direction.flatMap((dir,i)=>Array.from({length:count},(_,n)=>n).filter(n=>!gaps[i].has(n))
    .map(n=>({dir,start:start[i],departure:n*period/count})))
}
const dispatch=slots()
export type Cab=Pose & {meters:number}
export function avenueTaxis(time:number) {
  const cabs:Cab[]=[]
  for(const {dir,start,departure} of dispatch){
    const t=cycle(time-departure)
    if(t>span)continue
    const meters=t*speed, x=start+dir*meters
    cabs.push({x,z:nathanCentre(x)-dir*2.9,yaw:(dir<0?Math.PI:0)-Math.atan(nathanSlope(x)),meters})
  }
  return cabs
}
