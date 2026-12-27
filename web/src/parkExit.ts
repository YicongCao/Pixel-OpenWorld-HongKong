import {clamp,gap,local} from './road.ts'
import {gamesWalk,westPath,westStop} from './westLayout.ts'

export const sideline=(i:number)=>({x:-157.36+(i%2)*.41,z:482+i*1.21})
// The same twelve spectators leave the temporary pitch in small groups.
// Join the public path at the goal end. Avoid cutting across the fair,
// the traffic island or the bend between the park and the coach stop.
const tracks=Array.from({length:12},(_,i)=>{
  const lane=(i%3-1)*.31
  const file=gamesWalk.slice(0,3).reverse().map(p=>({...p,x:p.x+lane}))
  const home=westPath.slice(1,6).reverse().map(p=>({...p,x:p.x+lane}))
  const line=[sideline(i),{x:-155.58+lane,z:Math.max(489.22,sideline(i).z)},...file,...home,
    local(westStop,3.12-(i%6)*1.14,-3.33-.82*Math.floor(i/6))]
  return line.slice(1).map((b,k)=>{
    const a=line[k],l=gap(a,b)
    return {a,b,l}
  }).filter(s=>s.l>.001)
})

export function toWestStop(i:number,hour:number){
  const seconds=(hour-18.5)*900-Math.floor(i/3)*4.7-(i%3)*.94
  let distance=Math.max(0,seconds)*(1.33+i%4*.061)
  for(const {a,b,l} of tracks[i]){
    if(distance>=l){distance-=l;continue}
    const t=clamp(distance/l)
    return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,dx:b.x-a.x,dz:b.z-a.z,walking:t>0}
  }
  return {...tracks[i].at(-1)!.b,dx:1,dz:0,walking:false}
}
