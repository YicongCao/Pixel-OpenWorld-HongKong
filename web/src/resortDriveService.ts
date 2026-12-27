import route from '../../data/blocks/tst-canton-demo/resort-bus.json' with {type:'json'}
import {bbiWest} from './lantauBBILayout.ts'
import {flightStops} from './flyoverService.ts'
import {motorLeg} from './motorLeg.ts'
import {resortCalls,resortPath,resortPoint} from './resortDriveLayout.ts'
import {dock,dwell,frontDoor,local,type Station} from './road.ts'

export const resortStops:Station[]=resortCalls.map((s,i)=>{
  if(i===2)return flightStops[2]
  if(i===3)return bbiWest
  const {name,en,id}=route.stops[i],p=resortPoint(s)
  return {...local(p,frontDoor,-dock),yaw:p.yaw,name,en,id:'td:BUS:stop:'+id}
})
const speedLimit=(s:number)=>s<170||s>9010?6.21:s<367||s>8760?11:
  s<654||s>8380?7.92:s<859||s>8090?12.1:s>1980&&s<7010?8.61:17.8
function shuttle(out:boolean){
  const index=out?0:3
  const stops=resortStops.slice(index,index+3)
  const points=[out?0:6923,...resortCalls.slice(index,index+3),out?2135:9159]
  const legs:ReturnType<typeof motorLeg>[]=[]
  for(const [i,s] of points.slice(1).entries()){
    legs.push(motorLeg(points[i],s,i?legs[i-1].end+dwell:0,resortPath,resortPoint,speedLimit))
  }
  const arrivals=stops.map((_,i)=>legs[i].end)
  // Clock offsets tie both platforms to the same A21 cycle. Allow a
  // passenger to cross below the road before the other direction departs.
  return {code:out?'R8A':'R8B',stops,legs,arrivals,duration:legs.at(-1)!.end,
    offset:out?arrivals[2]-478:arrivals[0]-625}
}
export const r8a=shuttle(true)
export const r8b=shuttle(false)
