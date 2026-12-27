import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from './road-clearance.mjs'
import {h4,vehicleAt} from '../src/transit.ts'
import {gap,waitPoint} from '../src/road.ts'
import {southStops,southWalkable,repulseWalk} from '../src/southLayout.ts'

test('Repulse Bay · a beach party climbs to the H4 queue in time, with luggage and weather cover',async()=>{
  let draw,pose
  const scene=await build(async(scene,art)=>{
    const life=await import('../src/repulseLife.ts')
    draw=life.repulseLife(scene,art)
    pose=life.beachDeparture
  })
  const arrival=h4.arrivals[2]-h4.offset+2*h4.duration
  const stop=waitPoint(southStops[7])
  assert(vehicleAt('h4',arrival+.5).parked)
  for(let i=0;i<3;i++){
    let last,minY=0,steps=0
    for(let dt=-133;dt<=0;dt+=.25){
      const q=pose(arrival+dt,17,2,false,i)
      if(!q)continue
      minY=Math.min(minY,q.y)
      if(last)assert(Math.hypot(gap(last,q),last.y-q.y)<.35)
      assert(q.distance>=0&&q.alpha>=0&&q.alpha<=1)
      if(q.y===.22||q.y===-5.82)assert(southWalkable(q.x,q.z,q.y))
      steps++
      last=q
    }
    assert(minY< -5.8&&steps>300)
    assert(!last.moving&&gap(last,stop)<5.1&&last.y===.22)
    assert(!pose(arrival+10,17,2,false,i))
    assert(!pose(arrival-43,1,2,false,i))
  }
  const time=arrival-77
  const g=pose(time,17,1,true,0)
  const p={x:g.x+4,z:g.z}
  assert(draw(p,.2,time,17,1,true)>=3)
  function visible(name){
    let n=0
    scene.traverseVisible(o=>{if(o.name===name)n++})
    return n
  }
  assert(visible('umbrella')>=3&&visible('Repulse · beach gear')>=3)
  draw(p,.2,time,17,1,false)
  assert.equal(visible('umbrella'),0)
  assert.equal(draw(repulseWalk[22],.2,time,3,1,false),0)
  assert.equal(draw({x:0,z:0},0,time,17,1,false),0)
})
