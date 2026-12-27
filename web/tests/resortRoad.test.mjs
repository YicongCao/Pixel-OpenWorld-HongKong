import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {build} from './road-clearance.mjs'
import {driveSweep} from './drive-sweep.mjs'
import {resortCalls,resortPoint} from '../src/resortDriveLayout.ts'
import {newGame} from '../src/journey.ts'

test('both R8 directions clear the railway bridges, motorway, lake and interchange bays',async()=>{
  const scene=await build(async(root,art)=>{
    const {flyover}=await import('../src/flyover.ts')
    const {resort}=await import('../src/resort.ts')
    resort(root,art)
    const update=flyover(root,art)
    const g=newGame()
    g.line='r8a'
    for(const [a,b] of [[0,2135],[6923,9159]]){
      for(let s=a;s<b;s+=86){
        g.p={...g.p,...resortPoint(s)}
        update(g,g.p.yaw,true)
      }
    }
  })
  const samples=[]
  for(const [a,b] of [[resortCalls[0],resortCalls[2]],[resortCalls[3],resortCalls[5]]]){
    for(let s=a;s<=b;s+=.24)samples.push({...resortPoint(s),s:Number(s.toFixed(2))})
  }
  const bounds=new Box3(new Vector3(-6.025,.167,-1.262),new Vector3(6.025,4.695,1.262))
  const run=driveSweep(samples,bounds)
  // Test the forward mirror arms at their own height. They project beyond
  // the side of the cabin but have no wheel contact of their own.
  const mirrors=driveSweep(samples,new Box3(new Vector3(5.413,1.942,-1.387),new Vector3(5.621,2.33,1.387)))
  // Moving traffic is checked at the matching time in resortService.
  const fleet=scene.getObjectByName('A21 · motorway traffic')
  fleet?.removeFromParent()
  scene.traverse(run.test)
  scene.traverse(mirrors.test)
  assert.deepEqual(run.violations(),[])
  assert.deepEqual(mirrors.violations().filter(([kind])=>kind!=='no support'),[])
})
