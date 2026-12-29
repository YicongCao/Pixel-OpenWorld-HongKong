import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, PerspectiveCamera, Scene, Vector3 } from 'three'
import { keepHeroVisible } from '../src/occlusion.ts'
import { earlyStops, kowloonLane } from '../src/kowloonDriveLayout.ts'
import { local } from '../src/road.ts'

test('H2 section stays parallel to the chassis across Nathan and the turn to West Kowloon',()=>{
  const scene=new Scene(), mesh=new Mesh(), camera=new PerspectiveCamera()
  scene.add(mesh)
  const expose=keepHeroVisible(scene)
  const shader={uniforms:{},vertexShader:'',fragmentShader:''}
  mesh.material.onBeforeCompile(shader)
  const axis=shader.uniforms.streetSide.value
  for(const {yaw} of [...earlyStops,...kowloonLane]){
    camera.rotation.set(-.43,yaw+.32,0,'YXZ')
    expose(camera,0,2.36,0,true,{code:'H2',index:4,yaw})
    for(const side of [-9,-1.3,1.3,9]){
      const {x,z}=local({x:0,z:0,yaw},6,side)
      const eye=new Vector3(x,5,z).applyMatrix4(camera.matrixWorldInverse)
      assert.ok(Math.abs(eye.dot(axis)-side)<1e-6)
    }
  }
  for(const bus of [{code:'H2',index:5,yaw:0},{code:'H1',index:0,yaw:0},undefined]){
    expose(camera,0,2.36,0,!!bus,bus)
    assert.equal(axis.lengthSq(),0)
  }
})
