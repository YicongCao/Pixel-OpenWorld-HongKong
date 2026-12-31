import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { build, roadClearance } from './road-clearance.mjs'
import { crossStops } from '../src/crossHarbourLayout.ts'
import { local } from '../src/road.ts'

const [south] = crossStops

test('southbound illuminated fascia leaves both door approaches and the stair link clear', async () => {
  const clear = await roadClearance(async (scene, art) => {
    const { crossHarbour } = await import('../src/crossHarbour.ts')
    const { huhInterchange } = await import('../src/huhPlatforms.ts')
    crossHarbour(scene, art)
    huhInterchange(scene)
  })
  const body = new Box3(new Vector3(-.245,.085,-.245),new Vector3(.245,1.94,.245))
  for(let i=-34; i<34; i+=.24) {
    for(const v of [-1.18,-2.3,-3.21,-4.4]) clear(local(south,i,v),body)
  }
  for(const u of [-12.72,-12,-11.28]) {
    for(let v=-4.3; v>=-8.55; v-=.18) clear(local(south,u,v),body)
  }
})

test('commuters move during the stop and vanish outside the interchange', async () => {
  let update
  const scene=await build(async(root,art)=>{
    const {waitingRoom}=await import('../src/huhPlatforms.ts')
    update=waitingRoom(root,art)
  })
  const people=scene.children.filter(x=>x.material.emissiveMap)
  update(south,south.yaw,273)
  const start=people.map(p=>p.position.clone())
  update(south,south.yaw,278)
  const moved=people.filter((p,i)=>p.position.distanceTo(start[i])>.15)
  assert(moved.length>0 && moved.length<people.length)
  for(const p of people) {
    const v=(p.position.x-south.x)*Math.sin(south.yaw)+(p.position.z-south.z)*Math.cos(south.yaw)
    assert(p.visible && v < -.8 && v > -5.45)
  }
  update({x:0,z:0},0,300)
  assert(people.every(p=>!p.visible))
})
