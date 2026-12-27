import { clamp, type Point } from './road.ts'

// South is +X. The west kerb is +5.9, with northbound traffic on that side.
// The central tangents include the entire pull-in and pull-out of each bus.
export const nathanSpine = [
  [-1000,-187], [-630,-197], [-546,-196], [-365,-182],
  [-200,-168], [65.49,-151], [172,-147.5], [221,-147.5],
] as const
function segment(x:number) {
  for (let i=1; i<nathanSpine.length; i++) if (x<=nathanSpine[i][0]) return i-1
  return nathanSpine.length-2
}
export function nathanSlope(x:number) {
  const i=segment(x), [a,b]=nathanSpine[i], [c,d]=nathanSpine[i+1]
  return (d-b)/(c-a)
}
export function nathanCentre(x:number) {
  const [a,b]=nathanSpine[segment(x)]
  return b+(x-a)*nathanSlope(x)
}
export const ymtC:Point = {x:-620.56,z:-187.97}
export const mokE1:Point = {x:-949.2,z:-178.46}
export const nathanCrossings = [148.2,138.4,67.4,-12.7,-56.4,-185.5,-199.3,-284.6,-310.5,
  -442.5,-537.2,-618.8,-691.2,-763.7,-804.4,-903.6,-914.7,-992.5]
export const nathanPath:Point[] = nathanSpine.map(([x,z])=>({x,z:z+7.8})).reverse()

// South pavement of Kansu Street, then the pedestrian section of Reclamation Street.
export const nathanMarket:Point[] = [
  {x:-446.2,z:nathanCentre(-446.2)+7.8}, {x:-449.04,z:-180.16},
  {x:-476.01,z:-114.1}, {x:-457,z:-106.15},
]
export function marketWalkable(x:number,z:number) {
  if (x < -478 || x > -444 || z < -183 || z > -102) return false
  return nathanMarket.slice(1).some((b,i)=>{
    const a=nathanMarket[i], dx=b.x-a.x, dz=b.z-a.z
    const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))
    return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<=1.13
  })
}
export function nathanWalkable(x:number,z:number) {
  if (x < -1000 || x > 221.1 || z < -211 || z > -102) return false
  const d=z-nathanCentre(x), s=Math.abs(d)
  if (s >= 7.04 && s <= 9.4) return true
  if (s < 7.05 && nathanCrossings.some(c=>Math.abs(x-c)<=1.48)) return true
  if (d>0) {
    if (Math.abs(x-61.83)<1.13 && d>=8.9 && z<=-141.94) return true
    if (Math.abs(x-mokE1.x)<=0.83 && d>=9 && z<=mokE1.z+0.22) return true
    return marketWalkable(x,z)
  }
  return Math.abs(x+304.03)<=1.01 && z>=-194 && d<=-9
}
export function nathanYaw(x:number,z:number) {
  const d=z-nathanCentre(x)
  const gate=Math.min(Math.abs(x-ymtC.x),Math.abs(x-mokE1.x))
  if (d>3.5 && gate<10) {
    const approach=clamp(1-gate/10)*clamp((d-3.5)/3.5)
    return Math.PI-Math.atan(nathanSlope(x))-0.69*approach
  }
  if (x>=-479 && x<=-444 && d>7.8) {
    const angle=1.183
    return Math.PI+(angle-Math.PI)*clamp((d-7.8)/11) + (2.746-angle)*clamp((z+119)/8)
  }
  return Math.PI*clamp((d+3.5)/7)-Math.atan(nathanSlope(x))
}

// Chunk names encode the direction and X coordinate, including cutaway façades.
export function nathanVisible(name:string,x:number,z:number,yaw:number) {
  const [,face,centre]=name.split(' · ')
  const d=z-nathanCentre(x)
  if (Math.abs(x-Number(centre))>125) return false
  if (face==='market') return x>=-540 && x<=-345
  if (face==='south bank') return Math.sin(yaw)<0.17 && d>3
  if (face==='north bank') return Math.sin(yaw)>-0.22 && d>3
  if (face==='market east') return Math.cos(yaw)>-0.36 && d>30
  if (d>43) return false
  // A bus on the southbound lane is framed from the west. Its right
  // window seat crosses the old east-pavement threshold on the pull-in.
  if (face==='west alley'&&(d< -5||Math.cos(yaw)>.32&&d<3)&&Math.abs(x-Number(centre))<58)return false
  if (face==='west crown'&&Math.cos(yaw)>.32&&d<3&&Math.abs(x-Number(centre))<34)return false
  if (face==='E'&&x> -995&&x< -909&&z< -197.1&&z> -236&&Math.abs(x-Number(centre))<54)return false
  if (face==='W') return Math.cos(yaw)<0.32 && d<13
  if (face==='E') return Math.cos(yaw)>-0.32
  return true
}
