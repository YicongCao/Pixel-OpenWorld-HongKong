import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Vector3} from 'three'
import {build} from './road-clearance.mjs'
import {cameraClearance} from './camera-clearance.mjs'
import {driveSweep} from './drive-sweep.mjs'
import {flightCalls,flightPavements,flightPose} from '../src/flyoverService.ts'
import {canopyLevel,columnLines,columnRows,dropoff,portLocal,portOrigin,roof,upper} from '../src/hzmbLayout.ts'

const port=flightPose(flightCalls[1])
const setup=async(scene,art)=>{
  const {hzmbPort}=await import('../src/hzmbPort.ts')
  return hzmbPort(scene,art)
}

test('A21 port bay remains on the lower level with an uninterrupted upper drop-off and wave roof',()=>{
  const centre=portLocal(port)
  assert.ok(Math.abs(centre.x+4.99)<.03&&Math.abs(centre.z)<.03)
  const queue=flightPavements[1].map(portLocal)
  assert.ok(queue.every(p=>p.z< -3&&p.z> -3.67))
  assert.ok(Math.abs(queue[1].x)<.03)
  assert.equal(columnLines.length*columnRows.length,50)
  const peaks=[]
  for(let i=0;i<=80;i++)peaks.push(canopyLevel(roof.start+(roof.end-roof.start)*i/80,0))
  assert.equal(peaks.filter((v,i)=>v>peaks[i-1]&&v>peaks[i+1]).length,4)
  assert.ok(Math.min(...peaks)>upper+5.5)
  const a=dropoff.at(0),b=dropoff.at(dropoff.total)
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.1)
})

test('Interchange, cases, taxis and moving coaches clear the A21 throughout the pickup and turn',async()=>{
  let tick
  const scene=await build(async(scene,art)=>{
    tick=await setup(scene,art)
    const {flyoverDeck}=await import('../src/flyoverDeck.ts')
    flyoverDeck(scene)(port,700)
  })
  const poses=[]
  for(let s=600;s<=1800;s+=.625)poses.push({...flightPose(s),s})
  const run=driveSweep(poses,new Box3(new Vector3(-6.025,.167,-1.262),new Vector3(6.025,4.51,1.262)))
  scene.traverse(run.test)
  const vehicles=scene.getObjectByName('HZMB · traffic')
  const people=scene.getObjectByName('HZMB · travellers')
  const cases=people.getObjectByName('luggage cart')
  const visits=new Set(),movement=new Set()
  for(let i=0;i<96;i++){
    const clock=i*.827
    const count=tick(port,port.yaw-Math.PI/2,clock,13,0,false)
    assert.ok(count>0)
    visits.add(count)
    if(cases.visible)movement.add(cases.position.x.toFixed(1))
    vehicles.updateWorldMatrix(true,true)
    people.updateWorldMatrix(true,true)
    vehicles.traverse(run.test)
    people.traverseVisible(run.test)
  }
  assert.deepEqual(run.violations(),[])
  assert.ok(visits.size>=3&&movement.size>24,'arrivals and their luggage move in waves')
  const day=tick(port,port.yaw-Math.PI/2,31,14,0,false)
  const night=tick(port,port.yaw-Math.PI/2,31,1,1,false)
  assert.ok(day>night&&night>0)
  assert.equal(tick({x:0,z:0},0,0,14,0,false),0)
  assert.equal(people.parent.visible,false)
})

test('The platform and the U-turn stay visible under the upper roadway at both orbit limits',async()=>{
  const camera=await cameraClearance(async(scene,art)=>{
    const tick=await setup(scene,art)
    return (p,yaw)=>tick(p,yaw,11.3,13,0,true)
  })
  const route=[]
  for(let s=1010;s<=1640;s+=1.9)route.push([flightPose(s)])
  for(const orbit of [0,Math.PI/9,-Math.PI/9]){
    let index=0
    const hits=camera(route,()=>route[index++][0].yaw,{orbit,distance:25,rise:5.114,height:2.32})
    assert.deepEqual(hits.slice(0,2),[])
    const standing=camera([flightPavements[1]],()=>portOrigin.yaw,{orbit})
    assert.deepEqual(standing.slice(0,2),[])
  }
})

test('T1 can warm the port in steps or resume directly without a partial world or duplicate hall',async()=>{
  const cases=[]
  for(const count of [0,1,3,5,6]){
    await build(async(scene,art)=>{
      const {hzmbPort,portStages}=await import('../src/hzmbPort.ts')
      const pending=portStages(scene,art)
      let tick
      for(let j=0;j<count;j++){
        const step=pending.next()
        if(step.done)tick=step.value
        assert.equal(scene.getObjectByName('A21 · Hong Kong Port').visible,false)
      }
      tick??=hzmbPort(scene,art,pending)
      const crowd=tick(port,port.yaw,726,12,false,true)
      const items=[],rendered=[]
      scene.traverse(n=>{if(n.name)items.push(n.name)})
      scene.traverseVisible(n=>{if(n.isMesh)rendered.push(n.geometry.attributes.position.count)})
      assert.equal(items.filter(n=>n==='A21 · Hong Kong Port').length,1)
      assert(rendered.length>8)
      cases.push({crowd,items,rendered})
    })
  }
  for(const result of cases.slice(1))assert.deepEqual(result,cases[0])
})
