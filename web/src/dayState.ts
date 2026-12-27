import {entryName} from './airLakeAccess.ts'
import type {Choice} from './dayRoute.ts'
import type {Game} from './journey.ts'
import {ports} from './harbourLayout.ts'
import {distance} from './network.ts'

export type Spot={x:number,y:number,z:number}
export const locationOf=({x,y,z}:Spot)=>({x,y,z})
export type DayPlan={
  origin:Spot,breakAt?:Spot,left?:number,
  visited:string[],remaining:string[],tails:number[],choice:Choice,
  paused:boolean,stopSoon:boolean
}
export const maxStops=8

// A destination is reached only when its walk finishes on the right floor.
// Merely passing the same name at a transfer does not retire a waypoint.
export function checkDay(g:Game){
  const d=g.plan
  if(!d||d.paused)return
  if(g.phase==='foot'){
    const reached=d.remaining[0]==='迪欣湖'&&g.destination===entryName?entryName:d.remaining[0]
    const target=ports.get(reached)
    if(target&&g.itinerary.length===d.tails[0]&&distance(g.p,target)<.02){
      d.visited.push(reached)
      d.remaining.shift()
      d.tails.shift()
      d.origin=locationOf(g.p)
    }
    if(!d.remaining.length){d.paused=true;d.stopSoon=false;g.speed=1;return}
    if(d.stopSoon||!g.itinerary.length||g.error)pauseDay(g)
  }
}
export function pauseDay(g:Game){
  const d=g.plan
  if(!d||d.paused)return
  const left=g.itinerary.length-d.tails[0]+Number(g.phase!=='foot')
  if(left>0&&!g.error){
    d.breakAt=locationOf(g.p)
    d.left=left
  }
  d.paused=true
  d.stopSoon=false
  g.itinerary=[]
  g.suspended=[]
  g.speed=1
}
