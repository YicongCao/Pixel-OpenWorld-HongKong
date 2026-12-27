import { clamp, local, type Point } from './road.ts'

// Same harbour grid as Sha Tin. The MTR station projects to a long, very
// slightly skewed north-south block. Local +u is south, +v faces Terminal 1.
// Staging heights are distinct from OSM layer, HKPD and floor numbers.
export const airA={x:-2539.79,z:10492.17,y:12.4}
export const airD={x:-2542.09,z:10492.52,y:6.6}
export type AirNode=typeof airA
export const airportAxis={...airA,yaw:.16}
export const airFloor={bus:.22,arrival:6.6,rail:12.4,check:18.2,curb:21.4}
const {bus,arrival,rail,check,curb}=airFloor
export const airPoint=(u:number,v:number,y:number):AirNode=>({...local(airportAxis,u,v),y})
export function airLocal(p:Point) {
  const dx=p.x-airA.x,dz=p.z-airA.z,a=airportAxis.yaw
  return {u:dx*Math.cos(a)-dz*Math.sin(a),v:dx*Math.sin(a)+dz*Math.cos(a)}
}

// Fade across the GTC doors and the elevated check-in bridges. At the
// same XZ address the kerb and the bus decks remain exposed to weather.
export function airShelter(p:AirNode){
  if(p.z<10444||p.z>10574||p.x< -2591||p.x> -2494||p.y<6.5)return 0
  const {v}=airLocal(p)
  return p.y>check+.08?clamp((v-36)/6):p.y>rail+.08?clamp((v-24)/6):clamp((v-8)/7)
}

export const airDepartures=airPoint(.55,48.3,check)
export const airArrivals=airPoint(-2.11,24.25,arrival)
export const airBus=airPoint(100.39,-18.31,bus)
export const airKerb=airPoint(-15.86,13.75,curb)
export const airWindow=airPoint(10.36,61.6,check)

const upper=airPoint(-30.5,43.46,check)
const middleA=airPoint(-30.5,31.1,rail),middleB=airPoint(-36.6,31.1,rail)
const lower=airPoint(-36.6,43.46,arrival)
const enter=airPoint(.55,43.42,check),drop=airPoint(-15.6,43.44,check)
const low=airPoint(.55,26.8,rail),high=airPoint(-15.82,17.25,curb)
const first=airPoint(-5.11,-6.79,arrival),turn=airPoint(9.5,-6.81,3.56)
const next=airPoint(13.48,-6.78,3.56),base=airPoint(42.78,-7.26,bus)
const entry=airPoint(-15.6,48.3,check),branch=airPoint(4.45,24.27,arrival)
// Public side of Arrivals B. The one-way customs exit is for arriving
// travellers only. Compress the far turn into the existing hall envelope.
const front=airPoint(4.47,38.09,arrival)
export const meetB=airPoint(11.19,38.08,arrival)
export const meetWalk=[front,meetB,airPoint(25.82,38.05,arrival),airPoint(25.73,24.31,arrival),branch]
export const airportPaths:AirNode[][]=[
  [airA,airPoint(.13,10.5,rail),low],
  [enter,airDepartures,entry,airPoint(-30.5,48.3,check),upper],
  [airDepartures,airPoint(.58,55.8,check),airPoint(10.36,55.8,check),airWindow],
  [entry,drop],[high,airKerb],
  [middleA,airPoint(-30.5,28.5,rail),airPoint(-36.6,28.5,rail),middleB],
  [lower,airPoint(-36.6,46.13,arrival),airPoint(-30.63,46.13,arrival),airPoint(-30.63,37.9,arrival),airPoint(-27.42,37.9,arrival),
    airPoint(-20.39,24.25,arrival),airArrivals,branch,front],
  [airArrivals,airPoint(-2.17,14.4,arrival),airD,airPoint(-7.52,-3.05,arrival),airPoint(-7.5,-6.79,arrival),first],
  [turn,next],
  [base,airPoint(44.74,-7.26,bus),airPoint(44.74,-18.02,bus),airPoint(58.2,-18.13,bus),airPoint(75.81,-18.16,bus),
    airPoint(91.74,-18.26,bus),airBus],
  meetWalk,
]
export const airportRamps:[AirNode,AirNode][]=[
  [low,enter],[drop,high],[upper,middleA],[middleB,lower],[first,turn],[next,base],
]
const flats=airportPaths.flatMap(line=>line.slice(1).map((b,i)=>{
  const a=line[i],x=b.x-a.x,z=b.z-a.z
  return {a,x,z,length2:x*x+z*z}
}))
export function airportWalkable(x:number,z:number,y=.22) {
  if(z<10436||z>10574||x< -2591||x> -2424)return false
  return flats.some(({a,x:dx,z:dz,length2})=>{
    if(Math.abs(a.y-y)>.02)return false
    const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/length2)
    return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<1.48
  })
}

// Follow the glass bridges obliquely. Once clear of the road deck turn
// towards the desks and the apron. The two opposite platform doors retain
// a view of the stacked train tracks on the way into and out of the city.
export function airportYaw(p:Point & {y?:number}) {
  const {u,v}=airLocal(p),y=p.y??arrival
  const ease=(v:number)=>{const t=clamp(v);return t*t*(3-2*t)}
  let angle=-.22-2.87*ease((v-1.5)/25)
  if(v<0)angle=-.22-2.87*ease((u-5)/39)
  if(u< -23&&v>25)angle+=1.28*ease((-u-22)/8)
  if(u> -22&&u< -9&&v<42&&y>check-.1)angle=-3.09+3.02*ease((42-v)/24)
  if(v>48.5)angle-=.18*ease((v-48.5)/12)
  if(y<rail-1&&v>15)angle+=.277*ease((u-14)/11)*ease((v-22)/5)
  return airportAxis.yaw+angle
}
