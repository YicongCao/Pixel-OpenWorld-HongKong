import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Mesh, PerspectiveCamera, Scene, Vector3 } from 'three'
import { keepHeroVisible } from '../src/occlusion.ts'
import { crossHeight, crossRoad, crossStops } from '../src/crossHarbourLayout.ts'
import { coach, tour } from '../src/transit.ts'
import { roadClearance } from './road-clearance.mjs'
import { local } from '../src/road.ts'

test('submerged cutaway follows H2 only in profile, then restores the external view',()=>{
  const camera=new PerspectiveCamera(),mesh=new Mesh(),scene=new Scene()
  scene.add(mesh)
  const expose=keepHeroVisible(scene)
  const shader={uniforms:{},vertexShader:'',fragmentShader:''}
  mesh.material.onBeforeCompile(shader)
  const ix=tour.stops.indexOf(crossStops[1])
  const middle=coach(tour,(tour.legs[ix].start+tour.legs[ix].end)/2)
  const inBore=shader.uniforms.inBore
  expose(camera,middle.x,middle.y+2.36,middle.z,true,middle)
  assert.equal(inBore.value,true)
  expose(camera,middle.x,middle.y+2.36,middle.z)
  assert.equal(inBore.value,false)
  expose(camera,crossStops[1].x,2.36,crossStops[1].z,true,middle)
  assert.equal(inBore.value,false)
})

test('overtaking lane clears the surface balustrade, equipment and tunnel shell',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    const {crossHarbour}=await import('../src/crossHarbour.ts')
    crossHarbour(scene,art)
  },m=>m.parent.name.startsWith('Tunnel traffic'))
  const car=new Box3(new Vector3(-2.24,.12,-1.01),new Vector3(2.24,2.27,1.01))
  for(const p of crossRoad[1].filter(p=>p.x>=32&&p.x<=856&&p.z<-506)){
    const {x,z}=local(p,0,1.45)
    const h=d=>crossHeight(x+d*Math.cos(p.yaw),z-d*Math.sin(p.yaw),p.yaw)
    clear({x,z,y:h(0),yaw:p.yaw},car,Math.atan2(h(2)-h(-2),4))
  }
})
