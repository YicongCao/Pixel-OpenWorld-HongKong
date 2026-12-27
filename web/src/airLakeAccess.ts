import { meetB } from './airportLayout.ts'
import { disLake,lakeEntry,lakeGrove,tunnelWalk,type ResortNode } from './resortLayout.ts'
import { gap,type Point } from './road.ts'

export const entryName='迪欣湖活動中心入口'
export const airLakePorts:[string,ResortNode][]=[
  ['T1 接機大堂 B',meetB],[entryName,lakeEntry],['迪欣路林蔭徑',lakeGrove],['神奇道行人隧道',tunnelWalk[1]],
]
export const lakeOpen=(hour:number)=>hour>=9&&hour<19
export const hireOpen=(hour:number,rain:boolean)=>!rain&&hour>=10&&hour<17

// No wall across the public path. The indoor side is the part past the
// portico along the centre line of the existing entrance corridor.
const d=gap(disLake,lakeEntry)
const ux=(lakeEntry.x-disLake.x)/d,uz=(lakeEntry.z-disLake.z)/d
export function beyondGate(x:number,z:number){
  if(x< -2030||x> -1996||z<5811||z>5868)return false
  return (x-disLake.x)*ux+(z-disLake.z)*uz<14.29
}
export function needsGate(p:Point,q:Point,hour:number){
  return !lakeOpen(hour)&&beyondGate(q.x,q.z)&&!beyondGate(p.x,p.z)
}
