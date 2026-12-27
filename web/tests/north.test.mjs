import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {roadClearance} from './road-clearance.mjs'
import {expoPaths,expoCrossings,expoStairs,expoSlopes,expoSurface,expoWalkable} from '../src/expoLayout.ts'
import {expoGreen,oncoming} from '../src/expoTraffic.ts'
import {advance,newGame,go,cross,canCross} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {gap} from '../src/road.ts'
import {planWalk} from '../src/network.ts'
import {planDay} from '../src/dayRoute.ts'
import {walkable} from '../src/walk.ts'
import {decode,encode} from '../src/save.ts'
import {coach,tour} from '../src/transit.ts'
import {setHour} from '../src/day.ts'

const start=ports.get('會展港灣道入口'),end=ports.get('金鐘站 A'),pier=ports.get('金鐘海濱')
test('North shore · footways, crossings and all rises have support and headroom',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    for(const name of ['island','foreshore','admiralty','crossHarbour','expoStreet','expoFront']){
      const create=(await import('../src/'+name+'.ts'))[name]
      create(scene,art)
    }
  },m=>m.parent.name.includes(' · rain')||m.parent.name.includes(' · lunch'))
  const box=new Box3(new Vector3(-.19,.22,-.19),new Vector3(.19,2.16,.19))
  for(const path of [...expoPaths,...expoCrossings,...expoSlopes,...expoStairs])for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],len=gap(a,b),n=Math.ceil(len/.12)
    const arm=expoCrossings.indexOf(path)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
      const y=[4,8,9].includes(arm)?expoSurface({x,z},arm):(a.y??.22)+((b.y??.22)-(a.y??.22))*j/n
      if(expoPaths.includes(path)||!j||j===n)assert(walkable(x,z,y),[x,y,z].join())
      const shoulder=expoPaths.indexOf(path)===2?.35:expoPaths.includes(path)?.95:.48
      for(const v of [0,shoulder,-shoulder])clear({x:x+(a.z-b.z)*v/len,z:z+(b.x-a.x)*v/len,y},box)
    }
  }
  assert(!expoWalkable(start.x,start.z,.22))
  assert(!expoWalkable(795,268,.22))
  const bus=new Box3(new Vector3(-5.81,.28,-1.26),new Vector3(5.81,4.84,1.26))
  const leg=tour.legs.at(-2)
  for(let t=leg.start;t<leg.end;t+=.06){
    const p=coach(tour,t)
    if(p.z> -40&&p.z<295)clear(p,bus)
  }
})
test('North shore · both directions, three times of day, reload on the steps and in the carriageway',()=>{
  for(const [a,b] of [[start,end],[end,start],[pier,start],[start,pier],[end,pier],[pier,end]])
    for(const hour of [7.5,13,21]){
      let g=newGame()
      setHour(g,hour)
      g.rain=hour===13
      Object.assign(g.p,a,{y:a.y??.22})
      const path=planWalk(g.p,b)
      assert(path.length&&path.some(q=>q.link==='ramp'))
      assert.equal(path.filter(q=>q.link==='signal').length,[a,b].includes(start)?9:0)
      go(g,b)
      for(let i=0;g.phase!=='foot';i++){
        assert(i<6800&&!g.error,g.error||g.phase)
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
  const places=['港灣道天橋','金鐘海濱','添馬公園']
  assert.deepEqual(planDay(start,places,'few'),places.map(n=>[n]))
})
test('North shore · manual departures from both ends of each crossing',()=>{
  for(const [i,[a,b]] of expoCrossings.entries())for(const [from,to] of [[a,b],[b,a]]){
    const g=newGame(),x=to.x-from.x,z=to.z-from.z
    Object.assign(g.p,from,{facing:Math.abs(x)>Math.abs(z)?x>0?'right':'left':z>0?'front':'back'})
    cross(g)
    assert(gap(g.waypoints[0],to)<.01,String(i))
    if([3,4,5,8,9].includes(i)){
      for(g.clock=0;g.clock<45&&canCross(g);g.clock+=.137){}
      assert(g.clock<45)
      advance(g,.01)
      assert.equal(g.phase,'signal')
    }
    for(let j=0;g.phase!=='foot';j++){
      assert(j<640&&!g.error)
      advance(g,.04)
      if(g.phase==='crossing')assert(expoGreen(i,g.clock))
    }
    assert(gap(g.p,to)<.02)
  }
})
test('North shore · main crossings stay clear of H2 and counterflow during every green',()=>{
  for(let t=0;t<tour.duration;t+=.1)for(const i of [4,8,9]){
    if(!expoGreen(i,t))continue
    const [a,b]=expoCrossings[i],length=gap(a,b)
    function check(q,d){
      const x=q.x-a.x,z=q.z-a.z
      if(Math.hypot(x,z)>length+10)return
      const u=(x*(b.x-a.x)+z*(b.z-a.z))/length
      const v=(x*(b.z-a.z)-z*(b.x-a.x))/length
      assert(u< -1.6||u>length+1.6||Math.abs(v)>d,[i,t,q.x,q.z].join())
    }
    check(coach(tour,t),7.6)
    for(let j=0;j<16;j++)check(oncoming(j,t),3.92)
  }
})
