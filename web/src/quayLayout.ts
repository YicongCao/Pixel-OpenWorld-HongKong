import survey from '../../data/blocks/tst-canton-demo/window-edges.json' with {type:'json'}
import {local} from './road.ts'

// Scale the architectural details within each projected footprint. U runs
// along the long axis of the pier and V runs across the deck.
function footprint(id:keyof typeof survey.waterfront) {
  const ring=survey.waterfront[id]
  const min=Math.min(...ring.map(p=>p[1])),max=Math.max(...ring.map(p=>p[1]))
  const edge=ring.slice(1).map(([x,z],i)=>[x-ring[i][0],z-ring[i][1]])
    .sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0]
  const yaw=-Math.atan2(1,edge[0]/edge[1])
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const across=ring.map(([x,z])=>x*s+z*c)
  const lo=Math.min(...across),hi=Math.max(...across)
  const v=(hi+lo)/2,z=(min+max)/2
  const frame={x:(v-z*c)/s,z,yaw}
  return {id,frame,span:(max-min)/-s,width:hi-lo,at:(u:number,v:number)=>local(frame,u,v)}
}
export const oceanPier=footprint('1444260598')
export const clubPier=footprint('1443753442')
export const thirdPier=footprint('583453339')
export const quays=[oceanPier,clubPier,thirdPier]
export const gatewayRear=([152073851,152073809,152073864] as const).map(id=>{
  const ring=survey.waterfront[id]
  const left=Math.min(...ring.map(p=>p[0])),right=Math.max(...ring.map(p=>p[0]))
  const front=Math.max(...ring.map(p=>p[1]))
  return {x:(left+right)/2,z:front-6,width:right-left}
})

// One sailing junk and two workboat circuits. Runtime seconds and stylised waterline,
// separate from both the ferry timetable and the navigable fairway.
export const harbourRuns=[
  {x:308,z:365,dx:70,dz:140,b:34,period:360},
  {x:488,z:71,dx:106,dz:187,b:64,period:324},
  {x:641,z:-58,dx:49,dz:161,b:39,period:275},
]
export function launchAt(i:number,clock:number){
  const {x,z,dx,dz,b,period}=harbourRuns[i]
  // Keep the western circuit in phase with the two ferry sailings, even
  // across skipped waits. The inbound boat passes the sails in mid-channel.
  const angle=clock*Math.PI*2/period+(i?i*2.37:-25*Math.PI/180),c=Math.cos(angle),s=Math.sin(angle)
  const vx=-dz*b/Math.hypot(dx,dz),vz=dx*b/Math.hypot(dx,dz)
  return {x:x+dx*c+vx*s,z:z+dz*c+vz*s,yaw:Math.atan2(dz*s-vz*c,-dx*s+vx*c)}
}
