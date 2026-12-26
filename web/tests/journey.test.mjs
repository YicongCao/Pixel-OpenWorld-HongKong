import test from 'node:test'
import assert from 'node:assert/strict'
import { walkable, walk } from '../src/walk.ts'
import { advance, book, cancel, cross, go, lines, newGame, requestStop, seats, skipWait, taxis } from '../src/journey.ts'
import { crossings, frontDoor, gap, gateway, local, middleDoor, peking, timetable, tour, xiqu } from '../src/transit.ts'

function run(g, duration, each) {
  const deadline = g.clock + duration
  while (g.clock < deadline && g.phase !== 'foot') {
    advance(g, 1/60)
    each?.(g)
  }
  assert.equal(g.phase, 'foot', JSON.stringify(g))
}

test('10 consecutive H2 trips, door → stair → occupied seat → middle door → pavement → walk', t => {
  const g = newGame()
  const from = tour.stops.indexOf(xiqu), to = tour.stops.indexOf(peking)
  const passes = new Set()
  for (let i=0;i<10;i++) {
    const prev = g.clock
    book(g,'h2',from,to,i%seats.length,'start')
    assert(g.clock>prev)
    passes.add(g.pass)
    const phases = new Set()
    let old = { ...g.p }, steps = 0
    run(g, 90, ({clock, phase, p}) => {
      const { h2: v } = timetable(clock)
      assert.equal(v.cycle,g.pass)
      assert(gap(p,old) <= .14)
      old = { ...p }
      phases.add(phase)
      if (phase === 'boarding' || phase === 'leaving') {
        assert.equal(v.index, phase === 'boarding' ? from : to)
        assert(v.parked && v.doors === 1 && v.speed < .001)
        if (p.y < .365 && Math.abs(p.z-v.z+1.22)<.08) {
          assert(Math.abs(p.x-v.x-(phase === 'boarding' ? frontDoor : middleDoor))<.05)
          steps++
        }
        if (p.y > .37 && p.y < 2.46) assert(Math.abs(p.z - v.z - .73) < .001)
      }
      if (phase === 'seated') {
        const s = seats[g.seat]
        assert.equal(p.y,2.91)
        assert(gap(p, local(v,s.x,s.z))<1e-5)
        assert(!p.moving)
        if (Math.abs(v.x-gateway.x)<5) assert(v.speed>0 && v.doors===0)
        if (!g.bell && v.speed>1) requestStop(g)
      }
    })
    assert(steps>=6)
    assert.deepEqual([...phases],['queue','boarding','seated','leaving','foot'])
    assert(walkable(g.p.x,g.p.z) && gap(g.p, peking)<6)
    assert.equal(g.trips,i+1)
    const x = g.p.x
    walk(g.p,-1,0,true,.1)
    assert(g.p.x < x)
    go(g,{x:4.5,z:-2.8})
    run(g,55,({p})=>assert(walkable(p.x,p.z)))
  }
  assert.equal(passes.size,10)
  t.diagnostic('10 trips, ' + g.p.distance.toFixed(2) + ' m on foot including staircases')
})

test('all crossings in both directions have a safe phase at different arrival times', t => {
  let longest = 0
  for (const x of crossings) for (let start = 0; start < tour.duration; start += 4.09) {
    const g = newGame()
    g.p.x=x
    g.clock=start
    for (let trip=0;trip<2;trip++) {
      cross(g)
      const time = g.clock
      run(g, 40,({clock,p,phase}) => {
        if (phase!=='crossing') return
        const {h2,kmb} = timetable(clock)
        for (const c of [h2,kmb]) assert(Math.abs(c.x-x)>6.1 || Math.abs(c.z-p.z)>1.65)
        for (const c of taxis(clock)) assert(Math.abs(c.x-x)>3 || Math.abs(c.z-p.z)>1.3)
      })
      longest=Math.max(longest,g.clock-time)
      assert.equal(g.west,!trip)
      assert(walkable(g.p.x,g.p.z))
    }
  }
  t.diagnostic('maximum elapsed with signal wait '+longest.toFixed(2)+' s')
})

test('late or cancelled 271 passengers can wait for another course and walk from the opposite side', () => {
  const g = newGame()
  const destination = lines.kmb.stops.length-1
  book(g,'kmb',0,destination,1,'next')
  advance(g, .04)
  cancel(g)
  assert.equal(g.phase,'foot')
  cross(g)
  run(g,40)
  book(g,'kmb',0,destination,2,'walk')
  for (let i=0;g.phase!=='queue' && i<2000;i++) advance(g,.05)
  assert.equal(g.phase,'queue')
  skipWait(g)
  run(g,75)
  assert.equal(g.trips,1)
  assert(walkable(g.p.x,g.p.z))
  assert(gap(g.p,lines.kmb.stops[destination])<6)
})
