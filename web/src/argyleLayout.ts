import { mongKokCrossings,mongKokYaw } from './mongKokLayout.ts'
import { clamp,type Point } from './road.ts'

// Busier shops continue north of Nelson on both pavements. Their widths
// follow the existing stage. Keep the station clear of the moving taxi lane.
export const mokD3={x:-986.79,z:-221.65}
export const waiFung={x:-990.17,z:-213.66}
const [west,east]=mongKokCrossings[0]
export const argylePaths=[[west,{x:-968.23,z:west.z},waiFung],[east,mokD3]]
export function argyleWalkable(x:number,z:number,y:number){
  if(x< -991.1||x> -955.5||z< -223||z> -212||Math.abs(y-.22)>.015)return false
  return argylePaths.some(line=>{
    const end=line.at(-1)!
    return Math.hypot(x-Math.max(end.x,Math.min(line[0].x,x)),z-end.z)<.89
  })
}

const ease=(s:number)=>{const t=clamp(s);return t*t*(3-2*t)}
export function argyleYaw(p:Point) {
  if(p.x>west.x||p.x< -992||p.z> -212||p.z< -223)return
  const start=mongKokYaw({x:west.x,z:p.z})??0
  const end=p.z< -217.65?.074+.913*ease((-p.x-977)/9):Math.PI-.11
  return start+(end-start)*ease((west.x-p.x)/10.5)
}
