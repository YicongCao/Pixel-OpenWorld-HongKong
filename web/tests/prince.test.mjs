import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3,Vector3 } from 'three'
import { roadClearance } from './road-clearance.mjs'
import { cameraClearance } from './camera-clearance.mjs'
import { princePaths,princeRamps,princeEscalators,princeCrossings,princeLights,princeGreen,
  princePorts,mkkB,preB2,stalls } from '../src/princeLayout.ts'
import { newGame,go,cross,advance } from '../src/journey.ts'
import { planWalk } from '../src/network.ts'
import { manley,streetYaw } from '../src/harbourLayout.ts'
import { mokE2 } from '../src/mongKokLayout.ts'
import { gap } from '../src/road.ts'
import { setHour } from '../src/day.ts'
import { planDay } from '../src/dayRoute.ts'
import { encode,decode } from '../src/save.ts'

const paths=[...princePaths,...princeRamps,...princeCrossings,...princeEscalators]
async function build(scene,art){
  const render={}
  for(const id of ['princeStreet','argyle','mongKok','flyoverCity']){
    const hook=(await import('../src/'+id+'.ts'))[id]
    render[id]=hook(scene,art)
  }
  const g=newGame()
  return (p,yaw)=>{
    Object.assign(g.p,p)
    render.princeStreet(g,yaw)
    render.argyle(p,yaw,0,11,false,1)
    render.mongKok(p,yaw,0,11,false,1)
    render.flyoverCity(p,yaw,0,11,0,true)
  }
}
const staticOnly=m=>m.isMesh&&!m.isInstancedMesh||m.name.includes(' · passing')||m.name.includes(' · trolley')

test('Prince Edward · continuous floor, shoulder room and stair headroom with old skyline',async()=>{
  const clear=await roadClearance(build,staticOnly)
  const box=new Box3(new Vector3(-.18,.245,-.18),new Vector3(.18,2.12,.18))
  for(const [id,path] of paths.entries())for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],len=gap(a,b),n=Math.ceil(len/.152)
    const narrow=id===0&&i<=4||id>=8&&id<=11||id>=16&&id<=19
    const r=narrow?.39:princePaths.includes(path)?.57:princeEscalators.includes(path)?.37:.42
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=a.y+(b.y-a.y)*j/n
      for(const v of [0,r,-r])clear({x:x+(a.z-b.z)*v/len,z:z+(b.x-a.x)*v/len,y},box)
    }
  }
})
test('Prince Edward · retain the hat on both landings and under the bridge',async()=>{
  const scan=await cameraClearance(build,{skip:staticOnly})
  for(const orbit of [0,Math.PI/9,-Math.PI/9])for(const height of [1.53,1.05]){
    const hits=scan(paths,p=>streetYaw(p,false),{stride:.69,height,distance:27,orbit})
    assert.deepEqual(hits.slice(0,2),[])
  }
})
test('Prince Edward · independently directed escalators and supported return after reload',()=>{
  const names=princePorts.map(([name])=>name)
  assert(princePorts.every(([,p])=>planWalk(manley,p).length&&planWalk(p,manley).length))
  assert.deepEqual(planDay(mokE2,names,'few'),names.map(k=>[k]))
  for(const [a,b] of princeEscalators){
    const forward=planWalk(a,b).filter(p=>p.link==='ramp'),back=planWalk(b,a).filter(p=>p.link==='ramp')
    assert.equal(forward.length,1)
    assert.equal(back.length,1)
    assert(gap(forward[0],b)<.01&&gap(back[0],a)>1.5)
  }
  const trip=[mokE2,mkkB,stalls,preB2]
  for(const [hour,points] of [[7,trip],[19.2,trip.slice().reverse()]]){
    let g=newGame()
    setHour(g,hour)
    Object.assign(g.p,points[0])
    let changes=0
    for(const p of points.slice(1)){
      go(g,p)
      for(let i=0;g.phase!=='foot';i++){
        assert(i<4100&&!g.error)
        const phase=g.phase
        advance(g,.05)
        if(phase!==g.phase&&g.phase==='ramp'){
          changes++
          g=decode(encode(g))
        }
      }
      assert(gap(g.p,p)<.01)
    }
    assert.equal(changes,6)
  }
})
test('Prince Edward · manual crossing on both legs of each island and on the upper PTI',()=>{
  for(const [i,[a,b]] of princeCrossings.entries())for(const [p,q] of [[a,b],[b,a]]){
    const g=newGame(),x=q.x-p.x,z=q.z-p.z
    Object.assign(g.p,p,{facing:Math.abs(x)>Math.abs(z)?x>0?'right':'left':z>0?'front':'back'})
    if(princeLights(i))while(princeGreen(i,g.clock))g.clock+=.41
    cross(g)
    assert(g.waypoints[0]?.link==='signal'&&gap(g.waypoints[0],q)<.01,String(i))
    for(let j=0;g.phase!=='foot';j++){
      assert(j<420&&!g.error)
      advance(g,.047)
      if(g.phase==='crossing')assert(princeGreen(i,g.clock))
    }
    assert(gap(g.p,q)<.01&&g.p.y===q.y)
  }
})

test('Prince Edward · unloaded, trading and packing states preserve the north market aisle',async()=>{
  const { build:withArt }=await import('./road-clearance.mjs')
  let render
  const scene=await withArt(async(scene,art)=>{render=(await import('../src/princeStreet.ts')).princeStreet(scene,art)})
  const g=newGame()
  Object.assign(g.p,stalls)
  const cargo=scene.getObjectByName('Prince · goods'),barrow=cargo.parent
  function observe(hour,time){
    g.hour=hour
    g.clock=time
    render(g,.11)
    if(barrow.visible)assert(barrow.position.z< -266.46)
    return barrow.visible?cargo.visible?'laden':'empty':'parked'
  }
  g.day=1
  // The barrow moves west of the origin. Walk through every sprite frame
  // on both legs so negative world coordinates cannot index the atlas.
  for(const hour of [7,19])for(let tick=0;tick<340;tick++)observe(hour,tick/10)
  assert.equal(observe(7,8),'laden')
  assert.equal(observe(7,22),'empty')
  assert.equal(observe(13,4),'parked')
  const goods=[]
  scene.traverseVisible(c=>{if(c.name==='Prince · produce')goods.push(c)})
  assert(goods.length>=5)
  assert.equal(observe(19,8),'empty')
  assert.equal(observe(19,22),'laden')
  assert.equal(observe(23,8),'parked')
  assert(goods.every(c=>!c.visible))
  g.day=6
  assert.equal(observe(20,22),'laden')
})
