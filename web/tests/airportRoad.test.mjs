import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {build} from './road-clearance.mjs'
import {driveSweep} from './drive-sweep.mjs'
import {flightCalls,flightPose} from '../src/flyoverService.ts'
import {newGame} from '../src/journey.ts'

test('A21 podium, pavement, poles, ramps and bridges clear a full-height coach from bay to bay',async()=>{
  const scene=await build(async(root,art)=>{
    const {flyover}=await import('../src/flyover.ts')
    const {airport}=await import('../src/airport.ts')
    const {nathan}=await import('../src/nathan.ts')
    airport(root,art)
    nathan(root,art)
    const update=flyover(root,art)
    const g=newGame()
    g.line='a21'
    for(let s=111;s<14460;s+=420){
      g.p={...g.p,...flightPose(s)}
      update(g,g.p.yaw,true)
    }
  })
  const samples=[]
  for(let s=flightCalls[0];s<flightCalls.at(-1);s+=s<1760||s>12400?.5:1){
    samples.push({...flightPose(s),s:Number(s.toFixed(2))})
  }
  for(const call of flightCalls.slice(1,-1)){
    for(let step=-400;step<=400;step++){
      const s=call+step/10
      samples.push({...flightPose(s),s:Number(s.toFixed(3))})
    }
  }
  const bounds=new Box3(new Vector3(-6.025,.167,-1.262),new Vector3(6.025,4.51,1.262))
  const run=driveSweep(samples,bounds)
  scene.traverse(run.test)
  assert.deepEqual(run.violations(),[])
})
