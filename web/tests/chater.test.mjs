import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {roadClearance} from './road-clearance.mjs'
import {chaterPaths,chaterCrossings,chaterStairs,chaterGreen,chaterSunday,chaterWalkable} from '../src/chaterLayout.ts'

import {advance,newGame,go,cross,canCross} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {gap} from '../src/road.ts'
import {planWalk} from '../src/network.ts'
import {planDay} from '../src/dayRoute.ts'
import {walkable} from '../src/walk.ts'
import {decode,encode} from '../src/save.ts'

import {setHour} from '../src/day.ts'

const start=ports.get('中環站 A'),end=ports.get('金鐘站 A'),pier=ports.get('中環7號碼頭')
test('Chater Road · footways, crossings and all rises have support and headroom',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    for(const name of ['island','foreshore','admiralty','crossHarbour','chaterStreet','chaterFront','islandRail']){
      const create=(await import('../src/'+name+'.ts'))[name==='islandRail'?'islandEntrances':name]
      create(scene,art)
    }
  },m=>m.parent.name==='Chater · shared lunch')
  const box=new Box3(new Vector3(-.19,.22,-.19),new Vector3(.19,2.16,.19))
  for(const path of [...chaterPaths,...chaterCrossings,...chaterStairs])for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],len=gap(a,b),n=Math.ceil(len/.12)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
      const y=(a.y??.22)+((b.y??.22)-(a.y??.22))*j/n
      if(chaterPaths.includes(path)||!j||j===n)assert(walkable(x,z,y),[x,y,z].join())
      const shoulder=chaterPaths.includes(path)?.95:.48
      for(const v of [0,shoulder,-shoulder])clear({x:x+(a.z-b.z)*v/len,z:z+(b.x-a.x)*v/len,y},box)
    }
  }
  assert(!chaterWalkable(882.5,467.31,.22))
  assert(!chaterWalkable(915.29,342.96,6.6))
})
test('Chater Road · Sunday starts at seven and clears at midnight',()=>{
  assert(!chaterSunday(5,12)&&!chaterSunday(6,6.99))
  assert(chaterSunday(6,7)&&chaterSunday(13,23.98)&&!chaterSunday(14,0))
})
test('Chater Road · both directions, three times of day, reload on the steps and in the carriageway',()=>{
  for(const [a,b] of [[start,end],[end,start],[pier,start],[start,pier],[end,pier],[pier,end]])
    for(const hour of [7.5,13,21]){
      let g=newGame()
      setHour(g,hour)
      g.day=hour===13?6:1
      g.rain=hour===13
      Object.assign(g.p,a,{y:a.y??.22})
      const path=planWalk(g.p,b)
      assert(path.length&&path.some(q=>q.link==='ramp'))
      assert.equal(path.filter(q=>q.link==='signal').length,[a,b].includes(end)?11:0)
      go(g,b)
      for(let i=0;g.phase!=='foot';i++){
        assert(i<10800&&!g.error,g.error||g.phase)
        const old=g.phase
        advance(g,.05)
        if(old!==g.phase&&['ramp','crossing'].includes(g.phase)){
          const phase=g.phase
          g=decode(encode(g))
          assert.equal(g.phase,phase)
        }
      }
      assert(gap(g.p,b)<.02)
    }
  const places=['畢打街','遮打道','紅棉路天橋','德立街']
  assert.deepEqual(planDay(start,places,'few'),places.map(n=>[n]))
})
test('Chater Road · manual departures from both ends of each crossing',()=>{
  for(const [i,[a,b]] of chaterCrossings.entries())for(const [from,to] of [[a,b],[b,a]]){
    const g=newGame(),x=to.x-from.x,z=to.z-from.z
    Object.assign(g.p,from,{facing:Math.abs(x)>Math.abs(z)?x>0?'right':'left':z>0?'front':'back'})
    cross(g)
    assert(gap(g.waypoints[0],to)<.01,String(i))
    if([0,1,3,4].includes(i)){
      for(g.clock=0;g.clock<45&&canCross(g);g.clock+=.137){}
      assert(g.clock<45)
      advance(g,.01)
      assert.equal(g.phase,'signal')
    }
    for(let j=0;g.phase!=='foot';j++){
      assert(j<640&&!g.error)
      advance(g,.04)
      if(g.phase==='crossing')assert(chaterGreen(i,g.clock))
    }
    assert(gap(g.p,to)<.02)
  }
})
