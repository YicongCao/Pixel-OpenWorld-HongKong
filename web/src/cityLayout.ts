import {inCrossing} from './sideStreets.ts'
import { shopRoad } from './haiphongLayout.ts'
import { nathanCentre, nathanCrossings, nathanMarket, nathanSlope, nathanWalkable } from './nathanLayout.ts'
import { earlyStops } from './kowloonDriveLayout.ts'
import { ordinaryPoles } from './locals.ts'
import { gap, local, waitPoint, type Point } from './road.ts'

export const peninsula=earlyStops[0], grand=earlyStops[3], icc=earlyStops[4]
export const nathanPoint=(x:number,west=true)=>({x,z:nathanCentre(x)+(west?7.8:-7.8)})
export const hotelPath=[waitPoint(peninsula),{x:224,z:-72.7}]
export const nearNathan=(p:Point)=>p.x>=-1000 && p.x<=221 &&
  (Math.abs(p.z-nathanCentre(p.x))<11.9 || p.x>=-480 && p.x<=-443 && p.z< -102)
export const northView=(p:Point)=>Math.PI-Math.atan(nathanSlope(p.x))
export const streetStops=[...earlyStops.slice(0,4),...ordinaryPoles]
export const stopPosts=streetStops.map(s=>local(s,1.6,-.56))
export function nathanGate(p:Point) {
  if(!nearNathan(p))return
  const x=nathanCrossings.find(x=>Math.abs(x-p.x)<2.9)
  return x===undefined?undefined:nathanPoint(x,p.z<nathanCentre(x))
}
export const inRoad=(x:number,z:number)=>inCrossing(x,z) || shopRoad(x,z) || x>=-1000 && x<=221 && Math.abs(z-nathanCentre(x))<6.35
export const atNathan=(x:number,z:number)=>{
  if(x>=181 && x<=224.1 && z>=-74.07 && z<=-70.36) return gap({x,z},stopPosts[0])>.5
  if(!nearNathan({x,z}))return false
  // Clear walking lanes from the front pole to the rear-door dispersal path.
  const d=Math.abs(z-nathanCentre(x))
  if(d<7.05 && d>6.3 && streetStops.slice(1).some((s,i)=>
    Math.abs(x-s.x)<7 && Math.abs(z-s.z)<2.6 && gap({x,z},stopPosts[i+1])>.46))return true
  return nathanWalkable(x,z) || gap({x,z},nathanMarket[0])<1.3
}
