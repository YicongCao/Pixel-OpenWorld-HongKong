import {distance,planWalk} from './network.ts'
import {stationExit,portals} from './transfer.ts'
import {lines,title,type Line} from './transit.ts'
import {tramNames,parseTram} from './tramRide.ts'
import {parseSail,sailNames} from './starTrip.ts'
import {places,planDay,type Choice} from './dayRoute.ts'
import {maxStops,locationOf,type Spot,type DayPlan,pauseDay} from './dayState.ts'
import {advance,cancel,type Game} from './journey.ts'
import {setHour,hours} from './day.ts'

export const recommended=['草地球場邊','天星碼頭','中環行人天橋','藍屋','文利大廈']
export const choices:Record<Choice,string>={deck:'露天上層',shore:'沿海旁',few:'少轉車',rain:'避雨少步行'}
export function validPlan(d:DayPlan){
  const spot=(p:Spot)=>p&&[p.x,p.y,p.z].every(Number.isFinite)
  return !!d&&spot(d.origin)&&(d.breakAt===undefined||spot(d.breakAt)&&Number.isSafeInteger(d.left)&&(d.left??0)>0)
    &&Array.isArray(d.visited)&&Array.isArray(d.remaining)&&Array.isArray(d.tails)
    &&d.remaining.length===d.tails.length&&d.tails.every((t,i)=>Number.isSafeInteger(t)&&t>=0&&(!i||t<d.tails[i-1]))
    &&[...d.visited,...d.remaining].every(s=>places.includes(s))
    &&d.remaining.length<=maxStops&&Object.hasOwn(choices,d.choice)
    &&typeof d.paused==='boolean'&&typeof d.stopSoon==='boolean'&&(d.paused||d.remaining.length>0)
}

export function leaveDay(g:Game){
  const d=g.plan
  if(!d||d.paused)return
  if(g.rail?.phase==='hall'&&!g.rail.paid&&g.itinerary[0]?.startsWith('>')){
    stationExit(g,g.entrance)
  }
  if(g.phase==='foot'){pauseDay(g);return}
  // Finish the crossing, vehicle or stair movement before giving up control.
  cancel(g)
  if(!d.paused)d.stopSoon=!d.stopSoon
}

// Preserve the unfinished part of a leg after a short stroll. Regenerate it
// from the original start and count back from its destination, never from
// arbitrary command text in a save. Longer detours use the new walking graph.
function rejoin(g:Game,target:string,choice:Choice){
  const d=g.plan
  if(!d?.paused||!d.breakAt||!d.left||choice!==d.choice||target!==d.remaining[0])return
  const path=planWalk(g.p,d.breakAt)
  const length=path.reduce((n,p,i)=>n+distance(i?path[i-1]:g.p,p),0)
  if(!path.length||length>32)return
  const leg=planDay(d.origin,[target],choice)?.[0]
  if(!leg||leg.length<d.left)return
  let start=leg.length-d.left
  // Retrace the short walk to a gate instead of boarding from the detour.
  while(start>0&&'&~@>^'.includes(leg[start][0]))start--
  return leg.slice(start)
}
export function startDay(g:Game,stops:string[],choice:Choice,when=-1,continuing=false){
  if(g.phase!=='foot'||g.itinerary.length||stops.length>maxStops||!stops.length)return false
  const legs=planDay(g.p,stops,choice)
  if(!legs)return false
  const partial=continuing&&rejoin(g,stops[0],choice)
  if(partial)legs[0]=partial
  const origin=partial?g.plan!.origin:locationOf(g.p)
  const all=legs.flat()
  let left=all.length
  const tails=legs.map(s=>left-=s.length)
  if(hours[when]!==undefined)setHour(g,hours[when])
  g.plan={origin,remaining:[...stops],visited:continuing&&g.plan?[...g.plan.visited]:[],choice,tails,paused:false,stopSoon:false}
  g.seat=choice==='rain'||choice!=='deck'&&g.rain?2:0
  g.suspended=[]
  g.lastPlan=-1
  g.error=''
  g.itinerary=all
  return true
}

function connections(actions:string[]){
  return actions.flatMap((s,i)=>{
    if(s.startsWith('!')){
      const [,key,a,b]=s.split('!'),line=key as Line
      const label=(id:string)=>lines[line].stops.find(p=>p.id===id)!.name
      return [{mode:title(line),from:label(a),to:label(b)}]
    }
    if(s.startsWith('@'))return [{mode:'港鐵',from:portals[s.slice(1)].name,to:portals[actions[i+2].slice(1)].name}]
    const tram=parseTram(s)
    if(tram)return [{mode:'電車',from:tramNames[tram.from],to:tramNames[tram.to]}]
    const ship=parseSail(s)
    if(ship)return [{mode:'天星小輪',from:sailNames[ship.from],to:sailNames[1-ship.from]}]
    return []
  })
}

// Use the actual signal, gangway, dwell, platform and boarding clocks.
// Run only on selection changes. Never mutate the player's time or stock.
export function forecast(g:Game,stops:string[],choice:Choice,when:number,continuing=false){
  const probe=structuredClone(g)
  if(!startDay(probe,stops,choice,when,continuing))return
  const actions=probe.itinerary.slice()
  let ticks=0
  const step=.06
  while(!probe.plan!.paused&&!probe.error&&ticks<450000){advance(probe,step);ticks++}
  if(probe.error||probe.plan!.remaining.length)return
  const rides=connections(actions)
  const modes=rides.length?rides.map(r=>r.mode):['步行']
  return {minutes:Math.max(1,Math.round(ticks*step/60)),modes,rides,actions}
}
