import test from 'node:test'
import assert from 'node:assert/strict'
import {launchGame,playStep,startCruise,stopCruise} from '../src/autoPlay.ts'
import {setHour} from '../src/day.ts'
import {encode,decode} from '../src/save.ts'
import {isOpen} from '../src/journey.ts'
import {gap,tour,xiqu,waitPoint} from '../src/transit.ts'
import {ports} from '../src/harbourLayout.ts'

function until(g,check,limit=150){
  for(let i=0;i<limit*20;i++){
    if(check(g))return
    playStep(g,.05)
    assert.equal(g.error,'')
  }
  assert.fail([g.phase,g.time,g.destination,g.itinerary].join(' '))
}

test('New game walks to the H2, boards via the staircase and returns twice by ferry',()=>{
  let g=launchGame()
  assert.equal(g.hour,17.25)
  const start={...g.p}
  assert.equal(g.phase,'foot')
  assert(g.autoPlay&&gap(g.p,waitPoint(xiqu))>15)
  for(const phase of ['approach','queue','boarding','seated','leaving','ferry']){
    until(g,g=>g.phase===phase,800)
    assert(g.autoPlay)
    g=decode(encode(g))
    if(phase==='ferry')assert(g.hour>17.9&&g.hour<18.4)
    if(phase==='queue'){
      assert(g.time>4&&g.time<6)
      assert(gap(g.p,start)>15&&gap(g.p,waitPoint(xiqu))<.01)
    }
    if(phase==='boarding'){
      until(g,g=>g.p.y>1)
      assert.equal(g.phase,'boarding')
      assert(g.p.y<2.45)
    }
    if(phase==='seated'){
      assert(g.time<20&&g.time>16&&g.p.y>2.5&&isOpen(g))
      assert.equal(g.line,'h2')
      assert.equal(tour.stops[g.from],xiqu)
    }
  }
  for(let lap=1;lap<=2;lap++){
    until(g,g=>g.voyages===lap&&g.phase==='seated',2100)
    assert(g.autoPlay&&isOpen(g))
    assert.equal(g.trips,lap)
    assert.equal(g.from,0)
  }
})

test('Manual entry, saved time and starting a tour in the street preserve the player clock',()=>{
  const g=launchGame(false)
  assert.equal(g.hour,14)
  setHour(g,8.75)
  startCruise(g)
  assert(g.autoPlay)
  assert.equal(decode(encode(g)).hour,8.75)
})

test('Take over while walking or waiting, then restart at the same position',()=>{
  for(const phase of ['approach','queue']){
    const g=launchGame()
    until(g,g=>g.phase===phase)
    playStep(g,.02,1)
    assert(!g.autoPlay&&!g.board&&!g.itinerary.length)
    assert.equal(g.phase,'foot')
    const p={...g.p}
    startCruise(g)
    assert(g.autoPlay)
    assert.deepEqual(g.p,p)
    until(g,g=>g.phase==='seated',500)
  }
})

test('Stopping on the stairs or on the upper deck requests the next stop, including after reload',()=>{
  for(const phase of ['boarding','seated']){
    let g=launchGame()
    until(g,g=>g.phase===phase)
    stopCruise(g)
    g=decode(encode(g))
    until(g,g=>g.bell)
    assert.equal(g.to,g.from+1)
    until(g,g=>g.phase==='foot')
    for(let i=0;i<40;i++)playStep(g,.05)
    assert(!g.autoPlay&&!g.stopOnBoard&&!g.itinerary.length)
    assert.equal(g.phase,'foot')
  }
})

test('Pre-tour saves remain manual and a restart outside Kowloon uses a connection',()=>{
  const data=JSON.parse(encode(launchGame(false)))
  delete data.game.autoPlay
  delete data.game.stopOnBoard
  const g=decode(JSON.stringify(data))
  playStep(g,.05)
  assert(!g.autoPlay&&g.phase==='foot')
  Object.assign(g.p,ports.get('沙田公園'))
  const p={...g.p}
  startCruise(g)
  assert(g.autoPlay)
  assert.deepEqual(g.p,p)
  until(g,g=>g.phase==='seated'&&g.line==='h2',1200)
  assert(g.rides>0)
})
