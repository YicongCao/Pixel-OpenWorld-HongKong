import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,advance,isOpen} from '../src/journey.ts'
import {recommended,startDay,forecast,leaveDay} from '../src/dayPlanner.ts'
import {ports} from '../src/harbourLayout.ts'
import {portals} from '../src/transfer.ts'
import {decode,encode} from '../src/save.ts'
import {distance} from '../src/network.ts'

function until(g,match,seconds=3000){
  for(let j=0;j<seconds*20;j++){
    advance(g,.05)
    assert(!g.error,g.error)
    if(match(g))return
  }
  assert.fail('no arrival at '+g.destination+' '+g.phase)
}
const finished=g=>g.plan.paused&&!g.plan.remaining.length
function expectLoop(g){
  assert.equal(g.phase,'foot')
  assert.equal(g.itinerary.length,0)
  assert.deepEqual(g.plan.visited,recommended)
  assert(distance(g.p,ports.get('文利大廈'))<.01)
  assert.deepEqual([g.trips,g.voyages,g.rides,g.tramTrips],[1,1,2,1])
}

test('forecast includes real stops and game waits without spending player time',()=>{
  const g=newGame(),before=structuredClone(g)
  const seen=forecast(g,recommended,'deck',4)
  assert.deepEqual(g,before)
  assert.deepEqual(seen.modes,['H2','天星小輪','港鐵','電車','港鐵'])
  assert.equal(seen.rides[3].to,'45E · 菲林明道')
  assert.equal(seen.rides[0].to,'尖東站')
  assert(startDay(g,recommended,'deck',4))
  let n=0
  until(g,s=>{n++;return finished(s)})
  assert(Math.abs(seen.minutes-n/1200)<1)
  assert(g.time>n/20+500) // existing bus wait advances service time
  expectLoop(g)
})

test('two detours, a reload and a passenger seat on every leg',()=>{
  let g=newGame()
  assert(startDay(g,recommended,'deck'))
  until(g,s=>s.phase==='seated')
  assert(isOpen(g))
  leaveDay(g)
  assert(g.plan.stopSoon)
  leaveDay(g)
  assert(!g.plan.stopSoon)
  leaveDay(g)
  until(g,s=>s.plan.paused)
  assert.equal(g.phase,'foot')
  assert.deepEqual(g.plan.visited,recommended.slice(0,1))
  for(let i=0;i<8;i++)advance(g,.05,1)
  const old=structuredClone(g.p)
  g=decode(encode(g))
  assert(startDay(g,g.plan.remaining,'deck',-1,true))
  assert.deepEqual(g.p,old)
  until(g,s=>s.voyages===1&&s.phase==='approach'&&s.plan.visited.length===3)
  leaveDay(g)
  assert(g.plan.paused)
  assert.deepEqual(g.plan.visited,recommended.slice(0,3))
  const position=structuredClone(g)
  assert(!startDay(g,['not a station'],'deck',3,true))
  assert.deepEqual(g,position)
  assert(startDay(g,g.plan.remaining,'deck',-1,true))
  until(g,s=>s.tram?.step==='seat')
  g=decode(encode(g))
  until(g,finished)
  expectLoop(g)
})

test('choosing a covered seat and replacing remaining destinations retains actual progress',()=>{
  const g=newGame()
  assert(startDay(g,recommended,'deck'))
  until(g,s=>s.plan.visited.length===1&&s.phase==='approach')
  leaveDay(g)
  g.rain=true
  const p=structuredClone(g.p)
  assert(startDay(g,['鐘樓','文利大廈'],'rain',-1,true))
  assert.deepEqual(g.p,p)
  assert(!isOpen(g))
  until(g,finished)
  assert.deepEqual(g.plan.visited,['草地球場邊','鐘樓','文利大廈'])
})

test('an unpaid hall permits an immediate exit and a stair completes before a break',()=>{
  const g=newGame()
  Object.assign(g.p,portals['OCP-A'].point)
  assert(startDay(g,['T1 觀景窗'],'rain'))
  until(g,s=>s.rail?.phase==='hall')
  leaveDay(g)
  assert(g.plan.paused&&!g.rail&&g.phase==='foot')
  assert.equal(g.rides,0)
  assert(distance(g.p,portals['OCP-A'].point)<.01)
  const h=newGame()
  assert(startDay(h,recommended,'deck'))
  until(h,s=>s.phase==='ramp')
  const end=h.waypoints[0]
  leaveDay(h)
  assert(h.plan.stopSoon&&!h.plan.paused)
  until(h,s=>s.plan.paused)
  assert(distance(h.p,end)<.01)
})

test('4.5 migrations and rejected edits do not discard the current save',()=>{
  const g=newGame(),save=JSON.parse(encode(g))
  delete save.game.plan;save.version='4.5'
  assert.deepEqual(decode(JSON.stringify(save)),g)
  assert(startDay(g,['天星碼頭','中環行人天橋','文利大廈'],'few'))
  for(const change of [{remaining:['@A1']},{choice:'bad'},{tails:[0,1,2]},{paused:1}]){
    assert.throws(()=>decode(encode({...g,plan:{...g.plan,...change}})))
  }
  assert.deepEqual(decode(encode(g)),g)
})
