import type * as T from 'three'
import { type Art } from './art'
import { track } from './modyActivity'
import { walker } from './shaRiverLife'

// Timings are choreography. A running pair rests at the top of the bend,
// museum visitors gather at the entrance, pupils meet outside the court,
// and homebound commuters leave the station under umbrellas in rain.
export function upstreamDay(hour:number,day:number,rain:boolean){
  const weekend=day%7>=5
  return {
    run:!rain&&(hour>=6&&hour<(weekend?11:9.5)||hour>=16.5&&hour<19.5),
    visit:hour>=10&&hour<17.5&&day%7!==1,
    court:!rain&&hour>=(weekend?10:15)&&hour<19,
    return:hour>=15&&hour<23,
  }
}
export function upstreamRun(t:number,i:number){
  const n=(t+68-2*i)%68
  return track(n,[[0,253.82,38],[22,253.82,96.1],[31,242.05,114.6],[40-i*2,242.05,114.6],
    [49-i*2,253.82,96.1],[65-i*2,253.82,55]])
}
export function galleryVisit(t:number,i:number,rain:boolean){
  const n=t%48-i*1.85,z=281.84+i*1.14,x=107.8-i*.72,leave=rain?20:26
  return track(n,[[0,114.94,266.8],[12,x,z],[leave,x,z],[leave+17,97.6,303.1]])
}
export function courtPair(t:number,i:number){
  return track(t%36-i*2.21,[[0,-29.17,547.44],[12,-25.12,530+i*.97],
    [21,-25.12,530+i*.97],[31,-27.76,541.18]])
}
export function homebound(t:number,i:number){
  return track(t%49-i*2.61,[[0,-40.016,604.55],[4,-43.15,601.94],[36,-31.06,554.98]])
}
export function taiWaiLife(root:T.Group,art:Art){
  const pairs=[upstreamRun,galleryVisit,courtPair,homebound].map((pose,k)=>({
    pose,people:[0,1].map(i=>walker(root,art,(2*k+i)%4,k===2?1.531:1.683+i*.066,k===2))
  }))
  return (u:number,v:number,yaw:number,t:number,hour:number,day:number,rain:boolean)=>{
    const {run,visit,court,return:home}=upstreamDay(hour,day,rain)
    let visitors=0
    pairs.forEach(({pose,people},j)=>{
      const active=[run,visit,court,home][j]
      people.forEach((person,i)=>{
        visitors+=person(active?pose(t,i,rain):undefined,u,v,yaw,rain,i?1:-1)
      })
    })
    return visitors
  }
}
