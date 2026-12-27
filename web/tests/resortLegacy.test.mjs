import assert from 'node:assert/strict'
import test from 'node:test'
import {advance,book,newGame} from '../src/journey.ts'
import {decode,encode} from '../src/save.ts'
import {walkable} from '../src/walk.ts'
import {planWalk,distance} from '../src/network.ts'
import {driveCrossing,disLake} from '../src/resortLayout.ts'

// ded3ac7 resortLayout.ts, from the subway to Inspiration Lake, before R8.
const oldWalk=[
  [-1971.11,5794.48,-3.42],[-1965.71,5806.7],[-1968.37,5812.49],
  [-1978.12,5810.89],[-1979.2,5817.69],[-1979.08,5825.39],[-1977.38,5832.65],
  [-1980.33,5836.54],[-1987.38,5836.49],[-1992.88,5838.54],[-1997.48,5845.82],
  [-2013.64,5839.06],
].map(([x,z,y=.22])=>({x,z,y}))
const legacy=g=>decode(JSON.stringify({...JSON.parse(encode(g)),version:'4.1'}))

test('4.1 free walkers on the removed lake road can move and plan again',()=>{
  for(const p of oldWalk.slice(2,5)){
    const g=newGame()
    Object.assign(g.p,p)
    const q=legacy(g)
    assert(walkable(q.p.x,q.p.z,q.p.y))
    assert(planWalk(q.p,disLake).length&&planWalk(q.p,oldWalk[0]).length)
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])advance(q,.05,dx,dz)
    assert(q.p.distance>0)
  }
})

test('4.1 walks in both directions retain the ramp and use the new signal',()=>{
  for(const steps of [oldWalk,oldWalk.toReversed()]){
    for(const pos of [steps[0],oldWalk[4]]){
      const g=newGame()
      Object.assign(g.p,pos)
      g.phase='approach'
      const remaining=steps.slice(steps.indexOf(pos))
      g.waypoints=remaining.slice(1).map((p,i)=>p.y!==remaining[i].y?{...p,link:'ramp'}:p)
      if(g.waypoints[0].link==='ramp')advance(g,.05)
      let q=legacy(g)
      assert.equal(q.clock,g.clock)
      assert.equal(q.time,g.time)
      assert.equal(q.phase,g.phase)
      assert.equal(q.waypoints.filter(p=>p.link==='signal').length,1)
      const seen=new Set()
      for(let i=0;i<1800&&q.phase!=='foot';i++){
        advance(q,.05)
        if(q.phase==='crossing'&&!seen.has(q.phase)){
          const restored=decode(encode(q))
          assert.deepEqual(restored,JSON.parse(JSON.stringify(q)))
          q=restored
        }
        seen.add(q.phase)
        if(q.phase==='approach')assert(walkable(q.p.x,q.p.z,q.p.y))
      }
      assert(seen.has('signal')&&seen.has('crossing'))
      assert.equal(seen.has('ramp'),remaining.includes(oldWalk[0]))
      assert.equal(q.phase,'foot')
      assert(distance(q.p,steps.at(-1))<.01)
    }
  }
})

test('valid 4.1 positions and A21 trips decode unchanged',()=>{
  const g=newGame()
  Object.assign(g.p,driveCrossing[1])
  const check=()=>assert.deepEqual(legacy(g),JSON.parse(JSON.stringify(g)))
  check()
  book(g,'a21',0,2,2,'start')
  const seen=new Set()
  for(let i=0;i<18000&&!g.trips;i++){
    if(!seen.has(g.phase)){check();seen.add(g.phase)}
    advance(g,.05)
  }
  assert.deepEqual([...seen],['queue','boarding','seated','leaving'])
  check()
})
