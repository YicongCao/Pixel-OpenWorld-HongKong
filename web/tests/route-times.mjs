// Measure travel time without rendering or wall-clock drift. The game's
// skipped waits advance the simulated timetable, not this frame counter.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { newGame, advance } from '../src/journey.ts'
import { routes, available } from '../src/packages.ts'
import { beginRoute, rangeOf } from '../src/leisure.ts'
import { title } from '../src/transit.ts'
import { ports } from '../src/harbourLayout.ts'
import { gap } from '../src/road.ts'
import { walkable } from '../src/walk.ts'
import {entryName,lakeOpen} from '../src/airLakeAccess.ts'
import { hours } from '../src/day.ts'

const scenarios={
  times:{day:5,period:0,rain:false,seat:0},
  wet:{day:0,period:3,rain:true,seat:2},
  night:{day:6,period:4,rain:false,seat:1},
}
const run=process.argv[2]??'times'
assert(Object.hasOwn(scenarios,run),'Use times, wet or night')
const {day,period,rain,seat}=scenarios[run]
const report=[]
for(const [index,plan] of routes.entries()){
  const g=newGame()
  Object.assign(g,{day,rain,seat})
  const fromSpawn=available(g,index)
  if(!fromSpawn)Object.assign(g.p,plan.start)
  assert(beginRoute(g,index,plan.steps.length,period),plan.title)
  const buses=[]
  let steps=0
  do{
    const old=g.phase
    advance(g,.05)
    assert(!g.error,plan.title+' '+g.error)
    if(g.phase==='seated'&&old!=='seated')buses.push(title(g.line))
    assert(++steps<126000,'Exceeded 105 min on '+plan.title)
  }while(g.phase!=='foot'||g.rail||g.itinerary.length)
  const requested=plan.steps.at(-1)
  const end=requested==='迪欣湖'&&!lakeOpen(g.hour)?entryName:requested
  if(end!==requested)assert.equal(g.destination,entryName)
  assert(gap(g.p,ports.get(end))<.02&&walkable(g.p.x,g.p.z,g.p.y),plan.title+' → '+end)
  assert.equal(g.trips,buses.length,plan.title)
  const shower=index===58&&period!==0
  assert.equal(g.rain,rain||shower,plan.title)
  assert.equal(g.rainAmount,Number(rain||shower),plan.title)
  assert(g.shop.elapsed>0&&g.time>0)
  report.push({index,title:plan.title,range:rangeOf(index),fromSpawn,end,day,hour:hours[period],
    rain,endRain:g.rain,seat,seconds:steps/20,rail:g.rides,buses})
}
await mkdir('../.local/route-times',{recursive:true})
await writeFile('../.local/route-times/'+run+'.json',JSON.stringify(report,null,2)+'\n')
console.log(report.length+' journeys completed, '+report.filter(r=>r.fromSpawn).length+' from spawn')
