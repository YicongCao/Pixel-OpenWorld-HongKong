import assert from 'node:assert/strict'
import test from 'node:test'
import archive from '../../data/blocks/tst-canton-demo/repulse-walk.json' with {type:'json'}
import {advance,canCross,cross,newGame} from '../src/journey.ts'
import {repulseGreen} from '../src/repulseSignal.ts'
import {gap,local} from '../src/road.ts'
import {encode,decode} from '../src/save.ts'
import {crossingFrom,crossingWindow} from '../src/sideStreets.ts'
import {southCrossings} from '../src/southLayout.ts'
import {lines,vehicleAt} from '../src/transit.ts'

const [a,b]=southCrossings[1],duration=gap(a,b)/3.45+.32
const forBoth=[[a,b],[b,a]]
const base=lines.h3.stops.find(s=>s.id==='CTB:002252')
const c=Math.cos(base.yaw),s=Math.sin(base.yaw)

test('Repulse Bay Road · only the surveyed inland-to-beach signal controls this arm',()=>{
  const {routes:{beach:{crossingRuns,uv}}}=archive
  assert.deepEqual(crossingRuns.map(r=>[r.type,...r.ids]),[[30,270009076],[32,270009046]])
  const [i,j]=crossingRuns[0].vertices
  const u=(uv[i][0]+uv[j][0])/2
  assert(gap(a,local(base,u,-1.8))<.02&&gap(b,local(base,u,13.6))<.02)
  assert(!repulseGreen(16)&&!repulseGreen(15,duration))
  for(const [p,q] of forBoth){
    let g=newGame()
    Object.assign(g.p,p)
    g.clock=17
    assert.equal(crossingFrom(g.p).name,'淺水灣道')
    cross(g)
    advance(g,.05)
    assert.equal(g.phase,'signal')
    g=decode(encode(g))
    let saved=false
    for(let n=0;n<1100&&g.phase!=='foot';n++){
      advance(g,.05)
      if(g.phase==='signal')assert(gap(g.p,p)<.01)
      if(g.phase==='crossing'){
        assert(repulseGreen(g.clock))
        if(!saved&&gap(g.p,p)>4){g=decode(encode(g));saved=true}
      }
    }
    assert(saved&&gap(g.p,q)<.01)
  }
})

test('H3 pulls away and H4 brakes · neither occupies the pedestrian green or blocks it while parked',()=>{
  const g=newGame()
  for(const line of ['h3','h4']){
    const route=lines[line],id=line==='h3'?'CTB:002252':'CTB:002241'
    const arrival=route.arrivals[route.stops.findIndex(p=>p.id===id)]-route.offset
    let seen=0,parkedGreen=0
    for(let cycle=-1;cycle<=3;cycle++){
      const t=arrival+cycle*route.duration
      for(let k=-160;k<=320;k++){
        const clock=t+k/10,bus=vehicleAt(line,clock)
        const u=(bus.x-a.x)*c-(bus.z-a.z)*s
        if(Math.abs(u)<8){
          seen++
          assert(!repulseGreen(clock))
          assert(!bus.parked)
        }
        if(bus.parked&&repulseGreen(clock,duration))parkedGreen++
        for(const [from,to] of forBoth){
          Object.assign(g.p,from)
          g.waypoints=[{...to,link:'signal'}]
          g.clock=clock
          const go=repulseGreen(clock,duration)
          assert.equal(crossingWindow(from,to,clock),go)
          if(k%5===0)assert.equal(canCross(g),go)
          if(go)for(let n=0;n<=duration;n+=.12)assert(repulseGreen(clock+n))
        }
      }
    }
    assert(seen>70&&parkedGreen>0)
  }
  let wait=0
  for(let t=0;t<2*Math.max(lines.h3.duration,lines.h4.duration);t+=.2){
    wait=repulseGreen(t,duration)?0:wait+.2
    assert(wait<52)
  }
})
