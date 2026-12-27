import {gap,local} from './road.ts'
import {crossRoad} from './crossHarbourLayout.ts'
import {coach,tour} from './transit.ts'
import {lungHop,harbourRefuge} from './expoLayout.ts'

function boulevard() {
  const [_,exit,wan,central]=crossRoad
  const chain=[...exit.filter(p=>p.x>856),...wan,...central]
  const d=[0]
  for(let i=1;i<chain.length;i++)d.push(d[i-1]+gap(chain[i],chain[i-1]))
  const length=d.at(-1)!
  function at(m:number) {
    let lo=0,hi=chain.length-1
    while(hi-lo>1){
      const k=(hi+lo)>>1
      if(d[k]>m)hi=k
      else lo=k
    }
    const a=chain[lo],b=chain[hi],t=(m-d[lo])/(d[hi]-d[lo])
    return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,yaw:Math.atan2(a.z-b.z,b.x-a.x)}
  }
  return {chain,length,at,d}
}
export const shoreRoad=boulevard()

const span=shoreRoad.length-73,speed=7.16,count=16
export function oncoming(i:number,clock:number) {
  const q=shoreRoad.at(shoreRoad.length-(clock*speed+i*span/count)%span)
  return {...local(q,0,2.88),yaw:q.yaw+Math.PI}
}
// Predict both streams from the very same clock and geometry as the models.
// Test the entire crossing interval, including red phases shorter than a walk.
function passage(site:typeof lungHop) {
  const leg=tour.legs[tour.stops.length-1]
  let closest=Infinity,pass=0
  for(let t=leg.start;t<leg.end;t+=.05){
    const d=gap(coach(tour,t),site)
    if(d<closest){closest=d;pass=t}
  }
  const distance=shoreRoad.d[shoreRoad.chain.indexOf(site)]
  const counter=(shoreRoad.length-distance)/speed
  return (clock:number,duration:number)=>{
    const clear=(start:number,period:number,r:number)=>{
      const dt=clock-start
      return dt-Math.floor((dt-r)/period)*period+duration<period-r
    }
    return clear(counter,span/(speed*count),1.63)&&clear(pass-tour.offset,tour.duration,2.86)
  }
}
const lung=passage(lungHop),harbour=passage(harbourRefuge)
export const expoGreen=(i:number,clock:number,duration=0)=>
  i===8||i===9?harbour(clock,duration):i>=3&&i<=5?lung(clock,duration):true
