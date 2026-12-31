import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Vector3} from 'three'
import {build} from './road-clearance.mjs'
import {launchGame,playStep} from '../src/autoPlay.ts'
import {decode,encode} from '../src/save.ts'
import {streetYaw} from '../src/harbourLayout.ts'
import {harbourRuns,launchAt} from '../src/quayLayout.ts'
import {pierWalk} from '../src/pierWalk.ts'

test('the red sails fit the channel and resume at the same position after a clock skip',async()=>{
  const scene=await build(async root=>{
    const {harbourJunk}=await import('../src/harbourJunk.ts')
    harbourJunk(root)
  })
  const ship=scene.getObjectByName('Harbour · red sails')
  assert.equal(ship.children.length,3)
  const bounds=new Box3().setFromObject(ship)
  assert(new Box3(new Vector3(-13.6,-1,-4.2),new Vector3(14.8,23.9,4.2)).containsBox(bounds))
  assert(bounds.max.y>22)
  for(let t=0;t<harbourRuns[0].period;t+=.5){
    const a=launchAt(0,t),b=launchAt(0,t+harbourRuns[0].period)
    assert(Math.hypot(a.x-b.x,a.z-b.z,Math.sin(a.yaw-b.yaw))<1e-9)
  }
})

test('inbound cruise resumes alongside the junk and walks from the pier to the clock without reversing the lens',()=>{
  let g=launchGame(),last,sea=0,gallery=0
  for(let i=1;i<=926*30;i++){
    playStep(g,1/30)
    if(i===781*30){
      assert.equal(g.sail.step,'seat')
      const a=launchAt(0,g.clock)
      g=decode(encode(g))
      assert.deepEqual(launchAt(0,g.clock),a)
      assert(Math.hypot(a.x-g.p.x,a.z-g.p.z)<140)
    }
    if(i<880*30)continue
    assert(g.autoPlay&&!g.error)
    assert.equal(pierWalk(g,1),undefined)
    const pier=pierWalk(g,0)
    const yaw=pier?.turn??streetYaw(g.p,g.west,g.bay)
    if(last!==undefined)assert(Math.abs(yaw-last)<.06,'turn at '+i/30)
    if(pier?.sea>.98)sea++
    if(pier?.gallery>.98)gallery++
    last=yaw
  }
  assert(sea>=225&&gallery>=130)
  assert.equal(pierWalk({...g,autoPlay:false},0),undefined)
})

test('scene links advance the regular tour, and manual or unknown starts stay put',()=>{
  const g=launchGame()
  let frame=0
  for(const [name,seconds] of [['harbour',781],['pier',893],['west',1442]]){
    while(frame<30*seconds){playStep(g,1/30);frame++}
    const start=launchGame(true,name)
    assert.equal(encode(start),encode(g))
    assert(start.autoPlay&&!start.error)
  }
  assert.equal(encode(launchGame(true,'999999')),encode(launchGame()))
  assert.equal(encode(launchGame(false,'harbour')),encode(launchGame(false)))
})
