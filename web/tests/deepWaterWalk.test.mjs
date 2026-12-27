import assert from 'node:assert/strict'
import test from 'node:test'
import survey from '../../data/blocks/tst-canton-demo/deep-water-walk.json' with {type:'json'}
import { advance, book, cross, go, newGame } from '../src/journey.ts'
import { deepGreen } from '../src/deepWaterSignal.ts'
import { gap, local, waitPoint } from '../src/road.ts'
import { crossingFrom, crossingWindow, inCrossing } from '../src/sideStreets.ts'
import { planWalk } from '../src/network.ts'
import { deepShore, deepWalk, deepAccess, southCrossings, southStops, southWalkable } from '../src/southLayout.ts'
import { lines, vehicleAt } from '../src/transit.ts'
import { decode, encode } from '../src/save.ts'
import { walk, walkable } from '../src/walk.ts'

const [a,b]=southCrossings[2],inland=waitPoint(southStops[1]),coast=waitPoint(southStops[8])
const beach=deepWalk[2],gate=deepAccess[1]

test('Island Road · archived three-dimensional endpoints and the single pedestrian signal',()=>{
  const {routes,chains,excluded}=survey
  for(const branch of [chains.beachSideToH4,chains.beachEntrance]){
    const sequence=[...chains.H3ToBeachSide,...branch]
    assert.deepEqual(sequence.filter(n=>routes[Math.abs(n)].type>=30),[270012834])
    assert.equal(routes[270012834].type,30)
    for(let i=1;i<sequence.length;i++){
      const r=sequence[i-1],s=sequence[i]
      assert.deepEqual(routes[Math.abs(r)][r<0?'start':'end'],routes[Math.abs(s)][s<0?'end':'start'])
    }
  }
  assert(excluded.every(n=>routes[n].type===33))
  for(const [from,to,signals] of [[inland,gate,1],[inland,coast,1],[inland,beach,1],[gate,beach,0],[beach,coast,0]]){
    for(const [p,q] of [[from,to],[to,from]]){
      const path=planWalk(p,q)
      assert(path.length&&gap(path.at(-1),q)<.01)
      assert.equal(path.filter(s=>s.link==='signal').length,signals)
      for(const s of path)assert(southWalkable(s.x,s.z))
    }
  }
  assert(!planWalk(inland,waitPoint(southStops[2])).length)
  assert(!southWalkable(gate.x,gate.z,6.6))
  for(const u of [-57.67,-20.69,0]) {
    const p=local(southStops[1],u,5.9)
    assert(!walkable(p.x,p.z))
  }
})

test('red phases guard both approaches, both bus passages and manual movement',()=>{
  for(const [p,q] of [[a,b],[b,a]]){
    let g=newGame()
    Object.assign(g.p,p)
    g.clock=18
    assert.equal(crossingFrom(g.p).name,'香島道')
    walk(g.p,q.x-p.x,q.z-p.z,true,2)
    assert(gap(g.p,p)<1.2&&!inCrossing(g.p.x,g.p.z))
    Object.assign(g.p,p)
    cross(g)
    advance(g,.05)
    assert.equal(g.phase,'signal')
    g=decode(encode(g))
    let saved=false
    for(let t=0;t<=55&&g.phase!=='foot';t+=.05){
      advance(g,.05)
      if(g.phase==='signal')assert(gap(g.p,p)<.01)
      if(g.phase==='crossing'){
        assert(deepGreen(g.clock))
        if(!saved&&gap(g.p,p)>4){g=decode(encode(g));saved=true}
      }
    }
    assert(saved&&gap(g.p,q)<.01)
  }
  const axis=southStops[1],c=Math.cos(axis.yaw),s=Math.sin(axis.yaw)
  for(const id of ['h3','h4']){
    let seen=0,since=0
    for(let t=0;t<lines[id].duration*2;t+=.1){
      const bus=vehicleAt(id,t),x=bus.x-a.x,z=bus.z-a.z
      const u=x*c-z*s,v=x*s+z*c
      if(Math.abs(u)<8&&v>0&&v<15.4){
        assert(!deepGreen(t))
        seen++
      }
      if(crossingWindow(a,b,t)){
        since=0
        for(let d=0;d<gap(a,b)/3.45;d+=.25)assert(deepGreen(t+d))
      }else since+=.1
      assert(since<52)
    }
    assert(seen>20)
  }
})

test('Ocean Park → H3 → beach loop → H4 → Ocean Park via real door and save states',()=>{
  let g=newGame()
  function settle(){
    let count=0
    for(let i=0;i<54000&&g.phase!=='foot';i++){
      advance(g,.05)
      if(g.phase==='crossing')count++
      assert(!g.error,g.error)
    }
    assert.equal(g.phase,'foot')
    assert(walkable(g.p.x,g.p.z,g.p.y))
    return count
  }
  book(g,'h3',0,1,2,'start')
  settle()
  go(g,gate)
  assert(settle()>75)
  for(const spot of [beach,coast,deepShore[0]]){
    go(g,spot)
    assert.equal(settle(),0)
    assert(gap(g.p,spot)<.01)
    g=decode(encode(g))
  }
  book(g,'h4',3,4,2,'walk')
  settle()
  assert.equal(g.trips,2)
  assert(gap(g.p,southStops[0])<9)
})

test('entrance · rinse spot has solid ground, packed towels and dry weather only spray',async()=>{
  const {roadClearance}=await import('./road-clearance.mjs')
  const {Box3,Vector3}=await import('three')
  let update,guest,water,bundle
  const clear=await roadClearance(async(scene,art)=>{
    const {deepWater}=await import('../src/deepWater.ts')
    update=deepWater(scene,art)
    const group=scene.getObjectByName('Deep Water Bay · rinse and pack')
    guest=group.children.find(m=>m.isMesh&&m.material.alphaTest)
    water=group.getObjectByName('Deep Water Bay · tap')
    bundle=group.getObjectByName('Deep Water Bay · towels')
  },mesh=>mesh.parent.name.startsWith('Deep Water Bay · '))
  const body=new Box3(new Vector3(-.21,.09,-.21),new Vector3(.21,1.86,.21))
  for(const rain of [false,true]){
    let previous,wet=0
    for(let i=0;i<=640;i++){
      const t=i/10
      assert.equal(update(gate,0,t,14,rain,0,t),1)
      const {x,z}=guest.position
      clear({x,z},body)
      if(previous)assert(gap(previous,guest.position)<.17)
      previous={x,z}
      assert.notEqual(water.visible,bundle.visible)
      if(water.visible){
        assert(gap(guest.position,water.position)<1)
        wet++
      }
    }
    assert(rain?wet===0:wet>120)
  }
  assert.equal(update(gate,0,13,22,false,1,41),0)
  assert.equal(update({x:0,z:0},0,13,14,false,0,13),0)
})
