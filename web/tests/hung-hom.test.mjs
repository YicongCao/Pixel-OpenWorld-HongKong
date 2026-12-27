import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Scene,Vector3} from 'three'
import {roadClearance} from './road-clearance.mjs'
import {hungPaths,hungStairs,museumArms} from '../src/hungHomLayout.ts'
import {newGame,advance,go,canCross,cross} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {gap} from '../src/road.ts'
import {planWalk} from '../src/network.ts'
import {walkable} from '../src/walk.ts'
import {setHour} from '../src/day.ts'
import {tour,night,h1,coach} from '../src/transit.ts'
import {decode,encode} from '../src/save.ts'
import {planDay} from '../src/dayRoute.ts'

const clear=await roadClearance(async(scene,art)=>{
  for(const name of ['crossHarbour','eastLinks','modyStreet','hungHom']){
    const create=(await import('../src/'+name+'.ts'))[name]
    create(scene,art)
  }
  const {harbour}=await import('../src/harbour.ts')
  harbour(scene,new Scene(),art)
})
test('supported paths from Mody to both levels of the fork, with clear heads and shoulders',()=>{
  const foot=new Box3(new Vector3(-.22,.115,-.22),new Vector3(.22,1.94,.22))
  const stair=new Box3(new Vector3(-.18,.25,-.18),new Vector3(.18,1.94,.18))
  for(const path of [...hungPaths,...museumArms,...hungStairs])for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],len=gap(a,b),n=Math.ceil(len/.122)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,y=a.y+(b.y-a.y)*j/n,z=a.z+(b.z-a.z)*j/n
      if(hungPaths.includes(path)||!j||j===n)assert(walkable(x,z,y),[x,z,y].join())
      for(const side of [0,1.1,-1.1]){
        clear({x:x+(a.z-b.z)*side/len,y,z:z+(b.x-a.x)*side/len},a.y===b.y?foot:stair)
      }
    }
  }
})
for(const line of [tour,night,h1])test(line.code+' clears the arch, columns and sloping stairs',()=>{
  const body=new Box3(new Vector3(-6,.126,-1.29),new Vector3(6,4.62,1.29))
  let count=0
  for(let t=0;t<line.duration;t+=.05){
    const p=coach(line,t)
    if(p.x< -103||p.x>74||p.z< -576||p.z> -465)continue
    clear(p,body,p.pitch)
    count++
  }
  assert(count>100)
})
const mody=ports.get('尖沙咀東 · 麼地道'),station=ports.get('紅磡站 D1 外')
test('Kowloon round trips, no bridge-to-road snap, saves on every stair and crossing',()=>{
  let g=newGame()
  setHour(g,21)
  for(const name of ['紅磡站 D1 外','海隧轉乘站 · 往尖沙咀','海底隧道巴士轉乘站']){
    const end=ports.get(name)
    assert(planWalk(g.p,end).length&&planWalk(end,g.p).length)
    for(const [a,b] of [[mody,end],[end,mody]]){
      Object.assign(g.p,a,{y:a.y??.22})
      const path=planWalk(g.p,b)
      assert.equal(path.filter(q=>q.link==='signal').length,2)
      assert.equal(path.filter(q=>q.link==='ramp').length,end===station?1:2)
      go(g,b)
      for(let i=0;g.phase!=='foot';i++){
        assert(i<2200&&!g.error)
        const phase=g.phase
        advance(g,.06)
        if(g.phase!==phase&&['crossing','ramp'].includes(g.phase))g=decode(encode(g))
      }
      assert(gap(g.p,b)<.02&&Math.abs(g.p.y-(b.y??.22))<.01)
    }
  }
  for(const {x,z,y} of hungPaths[3].slice(1,-1)){
    assert(walkable(x,z,y)&&!walkable(x,z,.22))
    assert(!planWalk({x,z,y:.22},station).length)
  }
  assert.deepEqual(planDay(mody,['科學館徑','暢運道天橋','紅磡站 D1 外'],'few'),
    [['科學館徑'],['暢運道天橋'],['紅磡站 D1 外']])
})
test('refuge lets H2K pass, then a manual crossing can finish on the opposite kerb',()=>{
  const g=newGame(),[a,b]=museumArms[1]
  setHour(g,21)
  Object.assign(g.p,a,{facing:'left'})
  cross(g)
  assert(gap(g.waypoints[0],b)<.01)
  for(g.clock=0;g.clock<night.duration&&canCross(g);g.clock+=.2){}
  assert(g.clock<night.duration)
  for(let j=0;g.phase!=='signal';j++){advance(g,.01);assert(j<4)}
  assert(!canCross(g))
  for(let i=0;g.phase!=='foot';i++){
    assert(i<500)
    advance(g,.05)
    if(g.phase==='signal')assert(gap(g.p,a)<.01)
  }
  assert(gap(g.p,b)<.01)
})
