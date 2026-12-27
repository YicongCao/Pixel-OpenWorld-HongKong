import { clamp, local, type Point } from './road.ts'

// Local +u follows Park Promenade towards the public fountain. +v is the
// station side. Numbers are on the common city stage, never HKPD.
const pt=(x:number,z:number,y=.22)=>({x,z,y})
export type ResortNode=ReturnType<typeof pt>
export const disAxis={...pt(-1722,5505.5),yaw:-.1604}
export const atDis=(u:number,v:number)=>({...local(disAxis,u,v),y:.22})
export const disA=pt(-1728.51,5516.35)
export const disHub=pt(-1779.64,5497.25)
export const disWalk=pt(-1643.37,5518.22)
export const disLake=pt(-2013.64,5839.06)

const apron=pt(-1723.67,5516.82)
const start=atDis(-24.27,0),junction=atDis(-36.17,0)
const west=pt(-1756.11,5504.2),east=pt(-1749.21,5494.71)
const taxi=pt(-1759.12,5523.28),hotel=pt(-1763.08,5548.47),bus=pt(-1751.61,5475.68)
const corner=pt(-1767.35,5570.18)
const basin=atDis(90.36,0)
export const stationWalk=[disA,apron,disAxis]
export const gardenWalk=[disAxis,pt(-1711.26,5507.23),pt(-1700.62,5508.96),disWalk]
export const fountainWalk=[disWalk,...Array.from({length:15},(_,i)=>{
  const a=(i+1)*Math.PI/8-disAxis.yaw
  return pt(basin.x-10.56*Math.cos(a),basin.z-10.56*Math.sin(a))
}),disWalk]
export const hubWalk=[disAxis,start,atDis(-26.56,-4.6),east,atDis(-34.96,-4.19),junction,disHub,atDis(-92,0)]
export const interchangeWalk=[bus,atDis(-31,-11.65),east]
export const westWalk=[west,taxi,hotel,corner]
export const carParkWalk=[corner,pt(-1771.62,5567.01),pt(-1811.75,5552.97),pt(-1819.56,5551.36),
  pt(-1825.93,5553.05),pt(-1843.84,5563.67),pt(-1851.56,5565.21),pt(-1859.28,5563.77),pt(-1863.51,5564.01)]
export const fantasyWalk=[carParkWalk.at(-1)!,pt(-1866.94,5566.52),pt(-1916.5,5655.03),
  pt(-1919.59,5660.45),pt(-1943.29,5702.08),pt(-1948.93,5712.12),pt(-1967.37,5745.37),
  pt(-1967.33,5750.51),pt(-1962.98,5761.12)]
export const tunnelWalk=[pt(-1961.45,5784.41,-3.42),pt(-1971.11,5794.48,-3.42)]
export const approachWalk=[pt(-1965.71,5806.7),pt(-1966.88,5809.91),pt(-1976.41,5808.11),
  pt(-1979.08,5825.39),pt(-1977.38,5832.65),pt(-1980.33,5836.54),
  pt(-1987.38,5836.49),pt(-1992.88,5838.54),pt(-1997.48,5845.82),disLake]
export const driveCrossing:[ResortNode,ResortNode]=[approachWalk[2],approachWalk[3]]
export const lakeWalk=[pt(-2007.19,5814.02),pt(-2006.32,5821.06),pt(-2009.26,5828.31),disLake,
  pt(-2019.13,5853),pt(-2023.97,5862.01),pt(-2026.51,5864.56)]
// 3DPN 290035133 turns away from the recreation centre before the
// entrance. Keep this outside path available when the centre is closed.
export const lakeEntry=approachWalk[8]
export const lakeGrove=pt(-1993.77,5862.6)
export const driveWalk=[lakeEntry,pt(-1998.65,5847.59),pt(-2001,5850.12),pt(-2001.89,5852.17),
  pt(-2001.95,5854.73),pt(-2002.8,5857.92),pt(-2001.89,5859.12),pt(-1999.98,5860.33),
  pt(-2000,5862.02),pt(-1999.37,5862.93),pt(-1997.12,5864.13),pt(-1995.84,5864.18),lakeGrove]
export const resortPaths:ResortNode[][]=[
  stationWalk,gardenWalk,fountainWalk,hubWalk,interchangeWalk,westWalk,carParkWalk,fantasyWalk,
  tunnelWalk,approachWalk.slice(0,3),lakeWalk,[start,atDis(-27.76,5.27),west,junction],
  approachWalk.slice(3),[bus,atDis(-75,-24.6)],[taxi,atDis(-86,23.49)],[hotel,atDis(-64,49.05)],
  driveWalk,
]
export const resortRamps:[ResortNode,ResortNode][]=[
  [fantasyWalk.at(-1)!,tunnelWalk[0]],[tunnelWalk[1],approachWalk[0]],
]
const segments=resortPaths.flatMap(path=>path.slice(1).map((b,i)=>{
  const a=path[i],dx=b.x-a.x,dz=b.z-a.z
  const bay=path===hubWalk&&a.x<=junction.x
  const width=path===gardenWalk?4.1:bay?1.22:a===approachWalk[0]?1.113:
    path===hubWalk||path===westWalk?1.8:1.42
  return {a,b,dx,dz,l2:dx*dx+dz*dz,r2:width*width}
}))

export function resortWalkable(x:number,z:number,y=.22) {
  if(z<5462||z>5868||x< -2030||x> -1619)return false
  if((x-basin.x)**2+(z-basin.z)**2<7.93**2)return false
  return segments.some(({a,b,dx,dz,l2,r2})=>{
    if(Math.abs(y-a.y)>.02)return false
    const raw=((x-a.x)*dx+(z-a.z)*dz)/l2
    // Keep extended end caps out of the ticket line and off the ramps.
    if((a===disA||a===approachWalk[0])&&raw<-.003)return false
    if(b===resortRamps[0][0]&&raw>1.003)return false
    const t=clamp(raw)
    // The pavement is level up to the lip. Guide players to the middle
    // of both splayed landings before the automatic ramp takes over.
    const r=y<0?Math.min(r2,(.185+.365*Math.min(t,1-t)*Math.sqrt(l2))**2):r2
    return (x-a.x-t*dx)**2+(z-a.z-t*dz)**2<r
  })
}

const ease=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)}
export function resortYaw({x,z}:Point){
  if(z<5546){
    const d=disAxis,c=Math.cos(d.yaw),s=Math.sin(d.yaw)
    const u=(x-d.x)*c-(z-d.z)*s,v=(x-d.x)*s+(z-d.z)*c
    const station=ease((v-1)/10)*ease((u+20)/14)*ease((15-u)/11)
    return -.12+1.676*station-.91*ease((u-59)/20)
  }
  if(z<5752)return -.12+1.08*ease((z-5546)/42)
  if(z<5806)return .96-.298*ease((z-5752)/19)
  return .662+.61*ease((z-5806)/12)-.464*ease((-x-2003)/10)
}
