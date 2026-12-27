import { approachWalk,atDis,disHub,interchangeWalk,type ResortNode } from './resortLayout.ts'
import { clamp,local,waitPoint,frontDoor,middleDoor,type Point } from './road.ts'
import { resortStops } from './resortDriveService.ts'
import { bbiEast,bbiWest } from './lantauBBILayout.ts'

const pave=(p:Point)=>({...p,y:.22})
const pt=(x:number,z:number)=>({x,z,y:.22})
const exit=(v:number)=>pave(local(resortStops[5],middleDoor-frontDoor,v))
const stop=(i:number)=>pave(waitPoint(resortStops[i]))
export const lakeBay=[pt(-1944.65,5825.51),pt(-1946.07,5831.26),stop(1),pt(-1943.12,5844.17),pt(-1942.78,5851.87),pt(-1947.56,5858.49),
  pt(-1955.66,5860.87),pt(-1963.98,5860.87),pt(-1971.59,5855.99),pt(-1974.27,5844.34),
  pt(-1974.27,5836.72),approachWalk[4]]
export const shuttleFootways:ResortNode[][]=[
  [disHub,atDis(-66.83,0),stop(0),atDis(-66.83,-3.48)],
  [interchangeWalk[1],atDis(-31,-22.97),atDis(-68.01,-22.97),exit(-2.8)],
  lakeBay,
  [atDis(-66.83,0),atDis(-62.48,0),pave(local(resortStops[0],-4.35,-2.8))],
  [atDis(-68.01,-22.97),stop(5)],
  [exit(-2.8),exit(-.43)],
]
export const shuttlePorts:[string,Point][]=[
  ['青嶼轉車站 · 往市區',waitPoint(bbiEast)],['青嶼轉車站 · 往樂園',waitPoint(bbiWest)],
  ['迪欣湖巴士站',stop(1)],['迪士尼巴士總站',stop(0)],
]
const links=shuttleFootways.flatMap((path,i)=>path.slice(1).map((b,j)=>{
  const a=path[j],x=b.x-a.x,z=b.z-a.z
  const w=i===5?.35:i===2?1.289:i===0?j===0?.34:.78:.68
  return {a,x,z,len:x*x+z*z,w}
}))
export function shuttleWalkable(x:number,z:number,y:number){
  if(x< -1981||x> -1740||z<5460||z>5864||Math.abs(y-.22)>.02)return false
  return links.some(link=>{
    const u=x-link.a.x,v=z-link.a.z
    const t=clamp((u*link.x+v*link.z)/link.len)
    return (u-link.x*t)**2+(v-link.z*t)**2<link.w**2
  })
}
