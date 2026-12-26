import assert from 'node:assert/strict'
import test from 'node:test'
import {advance,cross,newGame} from '../src/journey.ts'
import {planWalk,distance} from '../src/network.ts'
import {walk} from '../src/walk.ts'
import {encode,decode} from '../src/save.ts'
import {stationEntry,stationExit,stationExits} from '../src/transfer.ts'
import {crossingFrom,activeArm} from '../src/sideStreets.ts'
import {mongKokCrossings,mongKokClear,mokE2,mongKokPorts,mongKokRamps} from '../src/mongKokLayout.ts'
import {mokE1} from '../src/nathanLayout.ts'
import {ports} from '../src/harbourLayout.ts'

function checkSignal(arms,clear,limit=25){
  let waited=0
  for(const [index,endpoints] of arms.entries())for(const [a,b] of [endpoints,endpoints.toReversed()]){
    const dx=b.x-a.x,dz=b.z-a.z
    const direct=planWalk(a,b)
    assert.deepEqual(direct.map(p=>p.link),['signal'])
    const facing=Math.abs(dx)>Math.abs(dz)?dx>0?'right':'left':dz>0?'front':'back'
    const hero={...newGame().p,...a,facing}
    assert.deepEqual(crossingFrom(hero).target,b)
    for(let n=0;n<28;n++)walk(hero,dx,dz,true,.05)
    assert(distance(a,hero)<1.6,'walked straight into traffic')
    assert.deepEqual(crossingFrom(hero).target,b)
    for(const offset of [0,3.14,6.7,12.81,23.55,61.33]){
      let g=newGame()
      g.clock+=offset
      Object.assign(g.p,a,{facing})
      cross(g)
      assert.equal(g.phase,'approach')
      let mid=false,wait=0
      for(let n=0;n<20*limit&&g.phase!=='foot';n++){
        advance(g,.05)
        if(g.phase==='signal')wait++
        if(g.phase!=='crossing')continue
        assert.equal(activeArm(g.p,b,arms),index)
        assert(clear(g.p.x,g.p.z,g.clock),index+' conflict at '+JSON.stringify(g.p))
        if(!mid&&distance(g.p,b)<distance(a,b)*.5){
          mid=true
          g=decode(encode(g))
        }
      }
      assert(mid)
      assert.equal(g.phase,'foot')
      assert(distance(g.p,b)<.001)
      if(wait>2)waited++
    }
  }
  assert(waited>0)
}

test('all eight Mong Kok arms work both ways with occupied lanes, manual turns and a reload',()=>{
  checkSignal(mongKokCrossings,mongKokClear)
})

test('Mong Kok east and west exits, both escalators and the eight arms stay distinct',()=>{
  const g=newGame()
  Object.assign(g.p,mokE2)
  assert(!stationEntry(g,'E1'))
  assert(stationEntry(g,'MOK-E2'))
  assert.deepEqual(stationExits(g.rail),['E1','MOK-E2','MOK-D3'])
  assert(stationExit(g,'E1'))
  assert.equal(distance(g.p,mokE1),0)
  assert(planWalk(ports.get('旺角站 D3'),ports.get('惠豐中心')).some(s=>s.link==='signal'))
  assert(planWalk(mokE1,mokE2).some(s=>s.link==='signal'))
  for(const [label,p] of mongKokPorts){
    assert.deepEqual(ports.get(label),p)
    for(const source of [mokE2,mokE1])assert(planWalk(source,p).length&&planWalk(p,source).length,label)
  }
  const garden=ports.get('空中花園')
  const joins=(a,b)=>planWalk(a,b).filter(p=>p.link==='ramp').map(p=>p.y)
  assert.deepEqual(joins(mokE2,garden),mongKokRamps.map(([a,b])=>b.y))
  assert.deepEqual(joins(garden,mokE2),mongKokRamps.toReversed().map(([a,b])=>a.y??.22))
})
