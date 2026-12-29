import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3,Vector3 } from 'three'
import { roadClearance } from './road-clearance.mjs'
import { cameraClearance } from './camera-clearance.mjs'
import { preB2 } from '../src/princeLayout.ts'
import { sspPaths,sspCrossings,sspPorts,c2,sspLight,sspGreen } from '../src/sspLayout.ts'
import { newGame,go,cross,advance } from '../src/journey.ts'
import { planWalk } from '../src/network.ts'
import { manley,streetYaw } from '../src/harbourLayout.ts'
import { gap } from '../src/road.ts'
import { encode,decode } from '../src/save.ts'

const paths=[...sspPaths,...sspCrossings]
async function build(scene,art){
  const draw=(await import('../src/sspStreet.ts')).sspStreet(scene,art)
  const old=(await import('../src/princeStreet.ts')).princeStreet(scene,art)
  const city=(await import('../src/flyoverCity.ts')).flyoverCity(scene,art)
  const g=newGame()
  return (p,yaw)=>{
    Object.assign(g.p,p)
    draw(g,yaw)
    old(g,yaw)
    city(p,yaw,0,11,0,true)
  }
}
function skip(m){
  if(m.isMesh&&!m.isInstancedMesh)return true
  for(let o=m;o;o=o.parent)if(o.name==='SSP · people'||o.name.includes(' · passing')||o.name.includes(' · trolley'))return true
  return false
}

test('Sham Shui Po · pavements and islands have support and shoulder room',async()=>{
  const clear=await roadClearance(build,skip)
  const box=new Box3(new Vector3(-.18,.245,-.18),new Vector3(.18,2.12,.18))
  for(const path of paths)for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],len=gap(a,b),n=Math.ceil(len/.15)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
      for(const v of [0,.59,-.59])clear({x:x+(a.z-b.z)*v/len,z:z+(b.x-a.x)*v/len,y:a.y},box)
    }
  }
})
test('Sham Shui Po · camera passes the district boundary and both station entrances',async()=>{
  const scan=await cameraClearance(build,{skip})
  for(const orbit of [0,Math.PI/9,-Math.PI/9])for(const height of [1.53,1.05]){
    const hits=scan(paths,p=>streetYaw(p,false),{stride:.69,height,distance:27,orbit})
    assert.deepEqual(hits.slice(0,2),[])
  }
})
test('Sham Shui Po · both stations and Apliu Street are reachable on foot in both directions',()=>{
  for(const [,p] of sspPorts)assert(planWalk(manley,p).length&&planWalk(p,manley).length)
  for(const [a,b] of [[preB2,c2],[c2,preB2]]){
    let g=newGame()
    Object.assign(g.p,a)
    assert.equal(planWalk(a,b).filter(w=>w.link==='signal').length,13)
    go(g,b)
    let changes=0
    for(let i=0;g.phase!=='foot';i++){
      assert(i<5300&&!g.error)
      const phase=g.phase
      advance(g,.05)
      if(phase!==g.phase&&g.phase==='crossing'){
        changes++
        g=decode(encode(g))
      }
    }
    assert.equal(changes,13)
    assert(gap(g.p,b)<.01)
  }
})
test('Sham Shui Po · hand crossing in both directions waits for each light',()=>{
  for(const [i,[a,b]] of sspCrossings.entries())for(const [p,q] of [[a,b],[b,a]]){
    const g=newGame(),x=q.x-p.x,z=q.z-p.z
    Object.assign(g.p,p,{facing:Math.abs(x)>Math.abs(z)?x>0?'right':'left':z>0?'front':'back'})
    if(sspLight(i))while(sspGreen(i,g.clock))g.clock+=.41
    cross(g)
    assert(g.waypoints[0]?.link==='signal'&&gap(g.waypoints[0],q)<.01,String(i))
    for(let j=0;g.phase!=='foot';j++){
      assert(j<420&&!g.error)
      advance(g,.047)
      if(g.phase==='crossing')assert(sspGreen(i,g.clock))
    }
    assert(gap(g.p,q)<.01)
  }
})
test('Apliu Street · both gates stay in view, tools lift, awnings extend and shutters close',async()=>{
  const { build:withArt }=await import('./road-clearance.mjs')
  let render
  const scene=await withArt(async(scene,art)=>{render=(await import('../src/sspStreet.ts')).sspStreet(scene,art)})
  const g=newGame()
  function observe(p,hour,clock,wet=0){
    Object.assign(g.p,p)
    Object.assign(g,{hour,clock,rain:!!wet,rainAmount:wet})
    render(g,streetYaw(p,false))
  }
  for(const [name,p] of sspPorts){
    if(!name.includes('站'))continue
    observe(p,11,8)
    assert(scene.getObjectByName('SSP · gate '+name.split(' ')[1]).visible)
  }
  const ap=sspPorts.find(([name])=>name==='鴨寮街')[1]
  const tool=scene.getObjectByName('SSP · tool'),stock=scene.getObjectByName('SSP · stock')
  const tarp=scene.getObjectByName('SSP · tarp'),shutter=scene.getObjectByName('SSP · shutter')
  observe(ap,11,1)
  assert(tool.visible&&stock.visible&&!shutter.visible)
  const start=tool.position.y,depth=tarp.scale.z
  observe(ap,11,8,1)
  assert(tool.position.y>start+.23&&tarp.scale.z>depth)
  observe(ap,21,7)
  assert(!tool.visible&&!stock.visible&&shutter.visible&&tarp.scale.z<depth)
})
