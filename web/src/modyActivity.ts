import { modyAccess, modyDeck, modyShore } from './modyWalkLayout.ts'
import { clamp, dwell, frontDoor, middleDoor } from './road.ts'
import { lines, nightService } from './transit.ts'

// All distances are local to the kerb, with the front door at (0,0).
// Choreography is staged. The coach keeps its own timetable and passengers.
export type ModyStop = 'h2k' | 'h1'
type Key = [time:number, u:number, v:number]
export const ease = (t:number, a:number, b:number) => {
  const p=clamp((t-a)/(b-a))
  return p*p*(3-2*p)
}
const between=(t:number,a:number,b:number)=>ease(t,a-.72,a)*ease(t,b+.72,b)
export const hotelPeriod=58.8

// Door sensor covers the outgoing porter, the inbound group, then a guest
// leaving the hotel. Middle of the threshold stays clear.
export function hotelDoor(time:number) {
  const t=time%hotelPeriod
  return between(t,4,7.8)+between(t,16.7,21.4)+between(t,32.7,36.5)
}

export function track(t:number, path:Key[]) {
  if (t<path[0][0]) return
  let distance=0
  for(let i=1;i<path.length;i++) {
    const [a,u,v]=path[i-1],[b,x,z]=path[i]
    const d=Math.hypot(x-u,z-v)
    if (t>b) { distance+=d; continue }
    const k=clamp((t-a)/(b-a))
    const move=d>0 && t>=a
    return {u:u+(x-u)*k,v:v+(z-v)*k,distance:distance+d*k,move,
      du:x-u,dv:z-v,alpha:Math.min(1,t-path[0][0],path.at(-1)![0]-t)}
  }
}
export type Walk = NonNullable<ReturnType<typeof track>>

// Keep the centreline u=-24 open all the way to v=-9.9. Move the case
// sideways only once it is behind the playable lobby threshold.
const checkIn:Key[]=[
  [0,-34.2,-4.27],[7.1,-24.9,-4.27],[10.8,-24.9,-8.63],
  [12.2,-24.9,-8.63],[13.65,-24.9,-11.14],[16.3,-24.9,-11.14],[19.8,-24.9,-15.1],
]
const hotelStaff:Key[]=[
  [3.1,-23.18,-15.1],[7.6,-23.18,-11.35],[16.8,-23.18,-11.35],[21.4,-23.18,-15.1],
]
const checkOut:Key[]=[
  [31.7,-24.83,-15.12],[36.9,-24.83,-8.48],[38.1,-24.83,-8.48],
  [41.6,-24.83,-4.27],[49,-34.2,-4.27],
]

export function hotelActivity(time:number) {
  const t=time%hotelPeriod
  const guest=track(t,checkIn), porter=track(t,hotelStaff), leaving=track(t,checkOut)
  const load=ease(t,14.44,16.17)
  const cart=porter && {u:porter.u,v:porter.v+.76}
  // Swing the case to the near side before lifting. Cross behind the
  // playable end point, then lower it through the open front of the cart.
  const swing=ease(t,13.32,14.33)
  const bag=cart && load===1 ? {...cart,lift:.27} : guest && {
    u:guest.u-.53*Math.cos(Math.PI*swing)+1.19*load,
    v:guest.v+.50*Math.sin(Math.PI*swing)+.55*load,
    lift:.27*load+.39*Math.sin(load*Math.PI),
  }
  const open=leaving ? ease(t,37,37.94) : 1-ease(t,10.89,11.98)
  return {t,guest,porter,leaving,cart,bag,load,open}
}

export function stopActivity(stop:ModyStop, clock:number, hour:number) {
  const line=lines[stop], on=stop==='h1'||nightService(hour)
  // Signed time from actual arrival at the second pole. The friends
  // watch from the rear edge and join the first passenger at pavement speed.
  const time=clock+line.offset
  // Keep the order of the subtractions identical to coach() at door edges.
  const age=time-line.duration*Math.floor(time/line.duration)-line.arrivals[1]
  const lane=stop==='h1'?-4.59:-4.27, door=middleDoor-frontDoor
  const friend=on&&age>=-24&&age<=18 ? track(age,[
    [-24,-21.66,lane],[-13,door-2.32,lane],[-3,door-2.32,lane],
    [1.1,door-1.38,lane],[4.8,door-1.38,lane],[15.81,-21.59,lane],
  ]) : undefined
  const meeting=on ? between(age,1.32,4.72) : 0
  const stopped=on&&age>=0&&age<dwell
  return {age,friend,meeting,stopped}
}

// A separate pair of shoppers leaves the Empire Centre, stops at the café,
// compares bags and heads back. They stay on the shop side of the crossing.
export function shopping(time:number,i:number) {
  const t=(time+18)%47
  const u=26.49+i*1.01, v=-7.62+i*.23
  return track(t,[
    [0,u,-9.43],[1.74,u,v],[6.7,u,v],[12.9,34.6+i*1.12,v],
    [18,34.6+i*1.12,v],[24.3,u,v],[27,u,v],[28.8,u,-9.43],
  ])
}

// Each end of a stair and each corner is from the player network.
// A mitred offset leaves a continuous aisle in the middle, including on
// landings. Match the measured tread rise instead of snapping down to grade.
const centre=[...modyAccess[2],...modyDeck,...modyShore]
function lane(side:number){
  const normals=centre.slice(1).map((p,i)=>{
    const x=p.x-centre[i].x,z=p.z-centre[i].z,d=Math.hypot(x,z)
    return {x:-z/d,z:x/d}
  })
  const line=centre.map((p,i)=>{
    const a=normals[i-1]??normals[0], b=normals[i]??a
    const d=side*.846/(1+a.x*b.x+a.z*b.z)
    return {x:p.x+(a.x+b.x)*d,z:p.z+(a.z+b.z)*d,y:p.y}
  })
  if(side<0)line.reverse()
  let distance=0,elapsed=0
  const legs=line.slice(1).map((b,i)=>{
    const a=line[i],dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
    const length=Math.hypot(dx,dy,dz),seconds=length/(dy?1.11:1.43)
    const leg={a,dx,dz,dy,length,seconds,elapsed,distance}
    distance+=length
    elapsed+=seconds
    return leg
  })
  return {legs,elapsed}
}
const lanes=[lane(1),lane(-1)]
export const transfers=lanes.map(({elapsed},k)=>{
  const period=lines.h1.duration/6
  // Forward group reaches the promenade shortly before each sixth wave
  // coincides with the H1 arrival. Reverse walkers come from the waterfront.
  return (clock:number,index:number)=>{
    const cycle=clock+lines.h1.offset-lines.h1.arrivals[1]+(k?-3.7:elapsed+24)-index*period/4
    const t=cycle-Math.floor(cycle/period)*period
    for(const {a,dx,dz,dy,length,seconds,elapsed:start,distance} of lanes[k].legs) {
      const f=(t-start)/seconds
      if(f>1) continue
      return {u:a.x+dx*f,v:a.z+dz*f,y:a.y+dy*f,du:dx,dv:dz,move:true,
        distance:distance+length*f,alpha:clamp(Math.min(t,elapsed-t)/1.5)}
    }
  }
})
