import { lockCrossings, lockPhase } from './lockhartLayout.ts'
import { ease, track } from './modyActivity.ts'
import { gap } from './road.ts'

// Coordinates at a south-side doorway. +u is westbound, v=4.72 is the
// kerb. Local errands use elapsed time; crossings use the traffic clock.
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const span=(t:number,a:number,b:number,c:number,d:number)=>ease(t,a,b)-ease(t,c,d)
export const deliveryPeriod=44
export const roadY=.10

export function delivery(time:number,rain:number) {
  const t=time%deliveryPeriod
  const roll=span(t,1,8,25,32)
  // Leave the small sloping apron clear of the street-side castors.
  const bay=5.46
  const cart={u:mix(-5.68,0,roll),v:mix(5.83,bay,roll)}
  const round=span(t,8.1,10.2,14.7,16.8)
  const porter={
    u:cart.u-1.15+1.46*round,v:cart.v+1.01*ease(round,0,.46),
    du:t<14.7?1:-1,dv:0,distance:5.68*roll+1.84*round,
    move:roll>0&&roll<1||round>0&&round<1,alpha:1,
  }
  const clerk=track(t,[
    [12,-.18,-1.25],[18,-.18,4.39],[20,-.18,4.39],
    [26,-.18,-1.14],[32,-.18,-1.14],[34,-.18,-1.28],
  ])
  // One bound pack: rear sill → driver's hands → trolley bed → receiving
  // clerk → trestle. The next pack appears inside the closed cargo box.
  const unload=ease(t,10.5,12),lower=ease(t,12,13.7)
  const lift=ease(t,18.1,19.5),shelve=ease(t,26,27.5)
  const parcel={
    u:1.59-.99*unload-.60*lower+.26*lift+.46*shelve,
    v:mix(mix(5.99,bay,lower),mix((clerk?.v??-1.14)+.13,-1.14,shelve),lift),
    y:roadY*(1-lift)+.71+.26*unload-.68*lower+.695*lift-.453*shelve,
    alpha:1-ease(t,33,34),
  }
  // A passer-by leaves the wet kerb, passes under the canopy, then
  // rejoins the footway. The clerk only crosses after the aisle clears.
  const p=t<24?t-2:t-27, sign=t<24?-1:1
  const inside=span(p,1.5,4.8,8.6,11.9)
  const passer=track(p,[[0,-7.8*sign,2.61],[13.4,7.8*sign,2.61]])
  if(passer)passer.v-=inside*(1.16+.48*rain)
  return {t,cart,porter,clerk,parcel,passer,shutter:span(t,5,7.8,21,23.8),
    open:rain*(1-span(p,2.7,4.5,8.8,10.6))}
}

// The two customers approach from opposite ends. The second waits for
// the first to leave, then advances to the same counter.
export function takeaway(time:number,rain:number,busy:boolean) {
  const t=time%32, aisle=2.52-.64*rain
  const staff=track(t,[
    [0,.69,-1.09],[4,.58,-.63],[10,.58,-.63],[12,.69,-1.09],
    [14,.69,-1.09],[16,.58,-.63],[20,.58,-.63],[23,.69,-1.09],
  ])
  const first=track(t,[
    [0,-7.55,aisle],[4,-2.29,aisle],[6.4,-.55,.22],
    [10,-.55,.22],[12.6,-2.45,aisle],[16.8,-7.55,aisle],
  ])
  const second=busy?track(t,[
    [3,7.55,aisle],[7,2.47,aisle],[8.9,1.32,.89],[12.4,1.32,.89],
    [14.2,-.55,.22],[19.9,-.55,.22],[22.43,2.36,aisle],[26.8,7.55,aisle],
  ]):undefined
  function bag(person:typeof first,start:number,handover:number){
    const pass=ease(t,handover,handover+1)
    return person&&t>start?{
      u:mix((staff?.u??0)-.39,person.u+.36,pass),v:mix((staff?.v??0)+.29,person.v+.15,pass),
      y:1.13+.114*Math.sin(Math.PI*pass)-.19*pass,
      alpha:person.alpha*ease(t,start,start+1),
    }:undefined
  }
  if(!busy&&staff)staff.alpha*=1-ease(t,11.7,13)
  return {t,first,second,staff,bagA:bag(first,3,8),bagB:bag(second,15,17.5),
    a:rain*(1-span(t,4,5.8,10.7,12.5)),b:rain*(1-span(t,7,8.3,21,22.63))}
}

export function meet(time:number,rain:number) {
  const t=time%31, aisle=2.68-.46*rain
  const friend=track(t,[
    [0,7.74,aisle],[4,2.75,aisle],[6,1.06,.74],[13,1.06,.74],
    [14.7,2.28,aisle],[19.7,7.75,aisle],
  ])
  const worker=track(t,[
    [8,-.43,-1.15],[10,-.43,.55],[14.6,-.43,.55],
    [16.8,1.96,aisle],[21.7,7.75,aisle],
  ])
  return {t,friend,worker,a:rain*(1-span(t,3.9,5.7,13.4,14.7)),b:rain*ease(t,15.5,16.9)}
}

export function crossing(i:number,clock:number,j:number) {
  const [a,b]=lockCrossings[i],len=gap(a,b)
  const phase=lockPhase(i,clock)
  // Across the wrap (red → green) both walkers are already waiting at
  // the kerb. Queue along one side, leaving the centre for the white hat.
  const t=(phase>14?phase-28:phase)-j*1.55
  const end=.75+len/1.32
  return track(t,[
    [-8,-5.75,-.78],[-3.45,-.67-1.62*j,-.78],[.24,-.67-1.62*j,-.78],
    [end,len,-.78],[end+1,len+1.22,-.78],
    i===6?[end+2.9,len+1.63,-3.12]:[end+2.9,len+3.54,-.78],
  ])
}

// One commuter joins at each green. They use the refuge for a complete
// signal change. Two actors alternate so neither teleports between arms.
export function refuge(clock:number,j:number) {
  const t=((clock+20+7+j*28)%56+56)%56-7
  return track(t,[
    [-6.7,-5.63,.82],[-2,-.7,.82],[.34,-.7,.82],
    [5.87,6.51,.82],[7.45,8.74,.82],[28.35,8.74,.82],
    [33.98,15.91,.82],[37.5,16.53,5.38],
  ])
}
