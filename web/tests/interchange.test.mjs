import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance,book,newGame,taxis } from '../src/journey.ts'
import { decode,encode } from '../src/save.ts'
import { gap, eastTst, xiqu, tour, timetable, waitPoint } from '../src/transit.ts'
import { jordanTrip, returnTrip, stationEntry, stationExit, portals } from '../src/transfer.ts'
import { manley } from '../src/harbourLayout.ts'
import { westStop } from '../src/westLayout.ts'
import { walkable } from '../src/walk.ts'

function begin(i=0) {
  const g=newGame()
  book(g,'h2',tour.stops.indexOf(westStop),tour.stops.indexOf(eastTst),i,'start')
  g.itinerary=[...jordanTrip,...returnTrip]
  return g
}

test('ten uninterrupted West Kowloon to Jordan round trips, reloading at each transition', t=>{
  const times=[]
  for(let trial=0;trial<10;trial++) {
    let g=begin(trial%4)
    const start=g.clock, pass=g.pass
    const states=new Set()
    let prior=''
    for(let frame=0;frame<29000;frame++) {
      const dt=[1/30,.044,.017,.048,.029][(frame+trial)%5]
      const state=g.rail ? g.rail.id+':'+g.rail.phase : g.phase
      const saved=state===prior?null:decode(encode(g))
      states.add(state)
      prior=state
      advance(g,dt)
      if(saved) {
        advance(saved,dt)
        assert.equal(encode(g),encode(saved))
        g=saved
      }
      if(g.phase==='seated') {
        const v=timetable(g.clock).h2
        assert.equal(g.pass,v.cycle)
        assert.equal(g.seat,trial%4)
      }
      assert.equal(g.error,'')
      assert.equal(g.pass,pass)
      if(['approach','foot','queue'].includes(g.phase)) assert(walkable(g.p.x,g.p.z,g.p.y))
      if(!g.itinerary.length && g.phase==='foot') break
    }
    assert(gap(g.p,manley)<.01)
    assert.equal(g.rides,2)
    assert.equal(g.trips,1)
    for(const s of ['ramp','TST:hall','TST:gateIn','TST:seated','JOR:gateOut','JOR:seated','TST:gateOut']) assert(states.has(s))
    times.push(g.clock-start)
  }
  t.diagnostic('Simulated time per tour '+Math.min(...times).toFixed(2)+'–'+Math.max(...times).toFixed(2)+' s')
})

test('a mismatched route uses the last confirmed stop, never the next stop or an invalid seat',()=>{
  const g=begin()
  while (g.clock%tour.duration<tour.arrivals[tour.stops.indexOf(xiqu)]+22) advance(g,.05)
  const save=JSON.parse(encode(g))
  assert.equal(g.phase,'seated')
  assert.equal(save.fallback,xiqu.id)
  save.route='old'
  const fresh=decode(JSON.stringify(save))
  assert.equal(fresh.phase,'foot')
  assert(gap(fresh.p,waitPoint(xiqu))<.01)
  assert(walkable(fresh.p.x,fresh.p.z,fresh.p.y))
  const r=newGame()
  Object.assign(r.p,portals.B1.point)
  assert(!stationEntry(r,'A1'))
  assert(stationEntry(r,'B1'))
  assert(!stationExit(r,'J'))
  const old=JSON.parse(encode(r))
  old.version='old'
  const exit=decode(JSON.stringify(old))
  assert(gap(exit.p,portals.B1.point)<.01 && exit.phase==='foot')
})

test('malformed journeys are rejected before the scene sees them',()=>{
  for(const patch of [{to:-2},{pass:1.5},{seat:9},{phase:'rail'},{phase:'approach',waypoints:[null]}, {speed:-1}]) {
    const save=JSON.parse(encode(begin()))
    Object.assign(save.game,patch)
    assert.throws(()=>decode(JSON.stringify(save)))
  }
  const g=begin()
  while(!g.rail) advance(g,.04)
  const save=JSON.parse(encode(g))
  save.game.rail.to='missing'
  assert.throws(()=>decode(JSON.stringify(save)))
})

test('taxis on the waterfront follow a continuous quarter turn in both directions',()=>{
  let previous=taxis(0)
  const turns=new Set()
  for(let i=1;i<=3000;i++) {
    const next=taxis(i*.05)
    next.forEach((p,j)=>{
      if(Math.abs(p.x-previous[j].x)>300) {
        assert(p.x<-230||p.z<-370)
      } else assert(gap(p,previous[j])<.351)
      if(p.x>218.5&&p.z>-9) {
        const out=p.yaw<Math.PI
        assert(Math.abs(Math.hypot(p.x-218.5,p.z+9)-(out?15.55:18.48))<1e-6)
        turns.add(out)
      }
    })
    previous=next
  }
  assert.equal(turns.size,2)
})
