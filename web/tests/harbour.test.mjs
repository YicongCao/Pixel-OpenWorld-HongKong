import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, book, newGame, requestStop, seafront } from '../src/journey.ts'
import { eastTst, gap, peking, tour, xiqu, timetable } from '../src/transit.ts'
import { a1, jLower, jTop, ports } from '../src/harbourLayout.ts'
import { walkable, ground } from '../src/walk.ts'
import { planWalk, distance } from '../src/network.ts'

const origin=tour.stops.indexOf(xiqu), end=tour.stops.indexOf(eastTst)
test('H2 stays in the same seat past Peking Road and continues via J, waterfront, pier and market to A1', t=>{
  const g=newGame()
  book(g,'h2',origin,end,0,'start')
  g.itinerary=Object.keys(seafront)
  const stages=new Set()
  let passed=false
  for(let i=0;i<12000;i++){
    const before={...g.p}
    advance(g,.05)
    const {phase,p}=g
    assert(distance(p,before)<.4)
    if(phase==='seated') {
      const bus=timetable(g.clock).h2
      if(bus.parked && bus.index===end-1) passed=true
      assert.equal(g.pass,bus.cycle)
      assert.equal(g.seat,0)
    }
    if(phase==='approach'||phase==='foot') assert(walkable(p.x,p.z,p.y),JSON.stringify(p))
    if(phase==='ramp'||phase==='lift'||phase==='crossing') stages.add(phase)
    if(!g.itinerary.length && g.phase==='foot') break
  }
  assert.equal(g.error,'')
  assert.equal(g.trips,1)
  assert(gap(g.p,a1)<.01 && passed)
  assert.deepEqual([...stages],['ramp','lift','crossing'])
  t.diagnostic('Elapsed city seconds including the approach to A1: '+g.time.toFixed(1))
})

test('ringing before the intermediate stop ends the itinerary on its pavement',()=>{
  const g=newGame()
  book(g,'h2',origin,end,2,'start')
  g.itinerary=Object.keys(seafront)
  for(let n=0;n<1900 && g.phase!=='foot';n++) {
    advance(g,.05)
    if(g.phase==='seated' && !g.bell) requestStop(g)
  }
  assert.equal(g.trips,1)
  assert.equal(g.itinerary.length,0)
  assert.equal(g.to,tour.stops.indexOf(peking))
  assert(gap(g.p,peking)<6)
})

test('all walking destinations connect in both directions, with explicit portals and no projected shortcuts',()=>{
  const values=[...ports.values()].filter(p=>p.x>-100 && p.x<320 && p.z>-320)
  assert(values.length>=9)
  const failures=[]
  for(const start of values)for(const end of values){
    if(start===end)continue
    let here=start
    const path=planWalk(start,end)
    assert(path.length && distance(path.at(-1),end)<.01)
    for(const next of path){
      const steps=Math.ceil(distance(here,next)/.12)
      if(!next.link) {
        assert((here.y??ground)===(next.y??ground))
        for(let i=0;i<=steps;i++){
          const t=steps?i/steps:1
          const x=here.x+(next.x-here.x)*t,z=here.z+(next.z-here.z)*t
          if(!walkable(x,z,here.y??ground)) { failures.push([here,next,x,z]); break }
        }
      }
      here=next
    }
  }
  assert.equal(failures.length,0,JSON.stringify(failures.slice(0,3)))
  assert.equal(planWalk(jLower,jTop).at(-1).link,'ramp')
})
