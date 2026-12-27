import test from 'node:test'
import assert from 'node:assert/strict'
import {places,planDay} from '../src/dayRoute.ts'
import {leaveDay,startDay} from '../src/dayPlanner.ts'
import {decode,encode} from '../src/save.ts'
import {ports} from '../src/harbourLayout.ts'
import {advance,newGame} from '../src/journey.ts'
import {distance} from '../src/network.ts'
import {lines,waitPoint} from '../src/transit.ts'

const tour=['草地球場邊','天星碼頭','中環行人天橋','藍屋','文利大廈']
function run(stops,choice,origin){
  const g=newGame()
  if(origin)Object.assign(g.p,{...origin,y:origin.y??.22})
  const initial=structuredClone(g.p)
  const legs=planDay(g.p,stops,choice)
  assert.deepEqual(g.p,initial)
  assert.equal(legs?.length,stops.length)
  for(const [i,steps] of legs.entries()){
    assert.equal(steps.at(-1),stops[i])
    assert(!steps.some(step=>step.startsWith('!h2k!')))
    g.itinerary=steps.slice()
    for(let j=0;j<90000;j++){
      advance(g,.08)
      if(g.error||(g.phase==='foot'&&!g.itinerary.length))break
    }
    assert.equal(g.error,'',JSON.stringify([stops[i],steps,g.error]))
    assert.equal(g.phase,'foot')
    assert(!g.itinerary.length&&!g.suspended.length)
    assert(distance(g.p,ports.get(stops[i]))<.02,stops[i])
  }
  return {steps:legs.flat(),g}
}

test('single and mixed stops resolve from the real location without mutating it',()=>{
  assert.equal(new Set(places).size,places.length)
  assert(places.length>=15&&places.every(name=>ports.has(name)))
  for(const name of [...tour,'修頓看台','鐘樓','女人街'])assert(places.includes(name))
  const p=newGame().p
  assert.equal(planDay(p,[],'few'),undefined)
  assert.equal(planDay(p,['鐘樓','@CEN-A'],'deck'),undefined)
  assert.equal(planDay({...p,x:NaN},tour,'deck'),undefined)
  assert.equal(planDay({x:1e5,z:1e5},tour,'rain'),undefined)
  assert.deepEqual(planDay(ports.get('鐘樓'),['鐘樓','鐘樓'],'few'),[['鐘樓'],['鐘樓']])
  const {steps}=run(['天星碼頭'],'shore',ports.get('中環行人天橋'))
  assert(steps.includes('&11'))
})

test('a programmable day reaches all five landmarks by H2, upper deck, rail, eastbound tram and rail',()=>{
  const {steps,g}=run(tour,'deck')
  const order=['香港西九龍站 M','草地球場邊','!h2!CTB:003772!CTB:001587','天星碼頭','&02',
    '中環行人天橋','@CEN-A','^WAC-A3','41E · 盧押道','~021','藍屋','@WAC-D','^A1','文利大廈']
  assert.deepEqual(steps.filter(t=>order.includes(t)),order)
  assert.deepEqual([g.trips,g.voyages,g.rides,g.tramTrips],[1,1,2,1])
})

test('shore, fewer transfers and rain select distinct playable alternatives',()=>{
  const promenade=run(tour,'shore'),few=run(tour,'few'),rain=run(tour,'rain')
  assert(promenade.steps.includes('海濱長廊')&&promenade.steps.includes('&02'))
  const boardings=g=>g.trips+g.voyages+g.rides+g.tramTrips
  assert(boardings(few.g)<boardings(rain.g))
  assert(rain.g.p.distance<few.g.p.distance&&rain.g.p.distance<promenade.g.p.distance)
})

test('a saved shore walk resumes from the stretch already reached in either direction',()=>{
  for(const [from,to,forward] of [
    ['海濱長廊','天星碼頭',['鐘樓','天星碼頭']],
    ['鐘樓','海濱長廊',['海濱長廊']],
  ]){
    const g=newGame(),origin=ports.get(from)
    Object.assign(g.p,origin)
    assert(startDay(g,[from,to],'shore'))
    assert.deepEqual(g.itinerary,[from,...forward])
    for(let i=0;i<300&&Math.abs(g.p.z-origin.z)<14;i++)advance(g,.1)
    assert.equal(g.phase,'approach')
    assert(Math.abs(g.p.z-origin.z)>=14)
    leaveDay(g)
    const h=decode(encode(g))
    assert(h.plan.paused)
    assert(startDay(h,h.plan.remaining,h.plan.choice,-1,true))
    assert.deepEqual(h.p,g.p)
    assert.deepEqual(h.itinerary,forward)
    for(let i=0;i<1500&&!h.plan.paused;i++)advance(h,.1)
    assert.deepEqual(h.plan.visited,[from,to])
    assert(distance(h.p,ports.get(to))<.02)
  }
})

test('unconnected pavements require actual vehicles, including transfers at the edge of the map',()=>{
  const remote=run(['女人街','修頓看台'],'few',ports.get('赤柱市場'))
  assert(remote.steps.some(s=>s.startsWith('!h4!')))
  assert(remote.steps.includes('@OCP-A')&&remote.steps.includes('>MOK'))
  const airport=run(['文利大廈'],'rain',waitPoint(lines.a21.stops[1]))
  assert(airport.steps[0].startsWith('!a21!'))
})
