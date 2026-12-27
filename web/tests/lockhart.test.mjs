import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {roadClearance} from './road-clearance.mjs'
import {lockPaths,lockCrossings,lockPorts,junctionCar,lockGreen,lockWalkable,canal,lockClear} from '../src/lockhartLayout.ts'
import {advance,newGame,go,cross,canCross} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {gap} from '../src/road.ts'
import {planWalk} from '../src/network.ts'
import {planDay} from '../src/dayRoute.ts'
import {walkable} from '../src/walk.ts'
import {decode,encode} from '../src/save.ts'
import {tramPose} from '../src/wanTramLayout.ts'

const start=ports.get('波斯富街'),end=ports.get('菲林明道')
test('Lockhart · ground floor is continuous under the flyover and clear at every landing',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    for(const name of ['island','wanChai','foreshore','lockhartStreet','lockhartFront']){
      const create=(await import('../src/'+name+'.ts'))[name]
      create(scene,art)
    }
  },m=>m.parent.name.includes(' · people · ')||m.parent.name==='umbrella')
  const box=new Box3(new Vector3(-.21,.115,-.21),new Vector3(.21,2.16,.21))
  for(const path of [...lockPaths,...lockCrossings])for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],len=gap(a,b),n=Math.ceil(len/.12)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
      if(lockPaths.includes(path)||!j||j===n)assert(walkable(x,z,.22),[x,z].join())
      const shoulder=a.z>=-176?.86:1.15
      for(const v of [0,shoulder,-shoulder])clear({x:x+(a.z-b.z)*v/len,z:z+(b.x-a.x)*v/len},box)
    }
  }
  assert(!lockWalkable(canal.x,canal.z,7.83))
  assert(!planWalk({...canal,y:7.83},start).length)
})
test('Lockhart · both Johnston tram tracks stay outside new walls and signs',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    for(const name of ['lockhartStreet','lockhartFront']){
      const create=(await import('../src/'+name+'.ts'))[name]
      create(scene,art)
    }
    const {Module}=await import('../src/art.ts')
    const base=new Module()
    base.box('#444',1120,-.1,-146,60,.2,84)
    base.finish(scene,'existing rail bed')
  })
  const car=new Box3(new Vector3(-4.61,.23,-1.077),new Vector3(4.61,4.72,1.077))
  for(const d of [-1,1])for(let z=-172;z< -113;z+=.17)clear({...tramPose(z,d),y:0},car)
})
test('Lockhart · eleven crossings each way, including two Hennessy arms and a separate Johnston slip',()=>{
  for(const [a,b] of [[start,end],[end,start]]){
    let g=newGame()
    Object.assign(g.p,a,{y:.22})
    const path=planWalk(g.p,b)
    assert.equal(path.filter(q=>q.link==='signal').length,11)
    assert(!path.some(q=>q.link==='ramp'))
    go(g,b)
    let count=0
    for(let i=0;g.phase!=='foot';i++){
      assert(i<4100&&!g.error,g.error||g.phase)
      const old=g.phase
      advance(g,.06)
      if(g.phase==='crossing'){
        assert(lockClear(g.p.x,g.p.z,g.clock),[i,g.clock,g.p.x,g.p.z].join())
        if(old!==g.phase){
          count++
          g=decode(encode(g))
          assert.equal(g.phase,'crossing')
        }
      }
    }
    assert.equal(count,11)
    assert(gap(g.p,b)<.02)
  }
  const places=lockPorts.map(([n])=>n).filter(n=>n!=='軒尼詩道安全島')
  assert.deepEqual(planDay(start,[...places,'菲林明道'],'few'),[...places,'菲林明道'].map(n=>[n]))
})
test('Lockhart · manual crossing waits for traffic underneath and for enough green at each signal',()=>{
  for(const [i,[a,b]] of lockCrossings.entries())for(const [from,to] of [[a,b],[b,a]]){
    const g=newGame(),x=to.x-from.x,z=to.z-from.z
    Object.assign(g.p,from,{facing:Math.abs(x)>Math.abs(z)?x>0?'right':'left':z>0?'front':'back'})
    cross(g)
    assert(gap(g.waypoints[0],to)<.01,String(i))
    if(i===2||i>=4&&i<=8){
      for(g.clock=0;g.clock<45&&canCross(g);g.clock+=.137){}
      assert(g.clock<45)
      advance(g,.01)
      assert.equal(g.phase,'signal')
      assert(!canCross(g))
    }
    for(let j=0;g.phase!=='foot';j++){
      assert(j<640&&!g.error)
      advance(g,.04)
      if(g.phase==='crossing')assert(lockGreen(i,g.clock)&&lockClear(g.p.x,g.p.z,g.clock),[i,g.clock,g.p.x,g.p.z].join())
    }
    assert(gap(g.p,to)<.02)
  }
})

test('Lockhart · no car enters the two-stage crossing while the pedestrian light is green',()=>{
  for(let j=0;j<2800;j++){
    const t=j/100
    for(let i=0;i<4;i++){
      const a=junctionCar(i,t)
      if(lockGreen(7,t))assert(Math.abs(a.z+189)>4.06)
      if(i<2)assert(Math.abs(a.z-junctionCar(i+2,t).z)>5.3)
    }
  }
})

test('Lockhart · circulating cars clear every pavement including the station C approach',async()=>{
  const {cabWalk}=await import('../src/islandLayout.ts')
  const {lockCar}=await import('../src/lockhartLayout.ts')
  const kerbs=[]
  for(const path of [cabWalk,...lockPaths])for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],n=Math.ceil(gap(a,b)*4)
    for(let j=0;j<=n;j++)kerbs.push({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n})
  }
  for(let j=0;j<1800;j++){
    const q=lockCar(0,j/40),c=Math.cos(q.yaw),s=Math.sin(q.yaw)
    for(const p of kerbs){
      const x=p.x-q.x,z=p.z-q.z
      if(Math.abs(z)>6||Math.abs(x)>6)continue
      assert(Math.abs(x*c-z*s)>3.66||Math.abs(x*s+z*c)>2.38,[p.x,p.z,q.x,q.z].join())
    }
  }
})
