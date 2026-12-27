import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {build} from './road-clearance.mjs'
import {cantonLights} from '../src/cantonLights.ts'

async function setup(){
  let light
  const scene=await build(async(root,art)=>{
    const {street}=await import('../src/street.ts')
    const {buildings}=await import('../src/shops.ts')
    const top=new T.Group()
    root.add(top)
    street(top,art)
    buildings(top,art)
    light=cantonLights(top)
  })
  return {scene,light,layer:scene.getObjectByName('Canton · local lights')}
}

test('Canton lighting keeps the mounted lamp lenses, shop bays and pavement levels aligned',async()=>{
  const {scene,layer}=await setup()
  const lens=layer.getObjectByName('Canton · illuminated lamp glass')
  const sources=[],m=new T.Matrix4(),p=new T.Vector3()
  scene.traverse(node=>{
    if(node.isLight)assert.fail('local lighting must not add whole-scene light sources')
    if(!node.isInstancedMesh||node.geometry.type!=='SphereGeometry'||node.parent===layer)return
    for(let i=0;i<node.count;i++){
      node.getMatrixAt(i,m)
      if(Math.abs(p.setFromMatrixScale(m).x-.429)>.001)continue
      sources.push(p.setFromMatrixPosition(m).applyMatrix4(node.matrixWorld).clone())
    }
  })
  assert.equal(sources.length,33)
  assert.equal(lens.count,sources.length)
  for(let i=0;i<lens.count;i++){
    lens.getMatrixAt(i,m)
    p.setFromMatrixPosition(m)
    assert.ok(sources.some(q=>q.distanceTo(p)<.001))
  }
  const floor=layer.getObjectByName('Canton · threshold spill and wet road')
  const {position,profile,axis,radiance}=floor.geometry.attributes
  const bays=[]
  for(let i=0;i<position.count;i+=4){
    const y=position.getY(i)
    for(let j=i;j<i+4;j++)assert.equal(position.getY(j),y)
    const z=(position.getZ(i)+position.getZ(i+3))*.5
    assert.ok(Math.abs(y-(z>0&&z<11.8?.009:.231))<.0001)
    if(axis.getZ(i)||profile.getY(i)!==0)continue
    const x=(position.getX(i)+position.getX(i+1))*.5
    const edge=(position.getZ(i)+position.getZ(i+1))*.5
    bays.push({x,z:edge,r:radiance.getX(i),b:radiance.getZ(i)})
  }
  const at=(x,z)=>bays.find(p=>Math.abs(p.x-x)<.005&&Math.abs(p.z-z)<.005)
  const apple=at(-11.9,-6),sa=at(.28,-6.06),hanley=at(15.845,-6)
  assert.ok(apple.b>apple.r&&sa.r>sa.b&&hanley.r>3*hanley.b)
  assert.ok(at(23.1045,-12.18),'Imperial has a separate Haiphong return')
  assert.ok(bays.some(q=>q.z>17),'opposite Harbour City glazing')
  layer.traverse(o=>{
    if(o.isMesh)assert.ok(o.material.transparent&&!o.material.depthWrite&&o.material.depthTest&&!o.castShadow)
  })
})

test('Canton dry and wet controls reuse their batches and return to the unlit daytime colours',async()=>{
  const {scene,layer,light}=await setup()
  const here={x:3.3,z:-2.6},far={x:1202,z:-2.6}
  const room=scene.getObjectByName('Manley House · upper storeys').getObjectByName('Canton · occupied windows')
  const floor=layer.getObjectByName('Canton · threshold spill and wet road')
  const uniforms=floor.material.uniforms
  const shelf=scene.getObjectByName('Manley House · Sa Sa').children.find(o=>
    o.isInstancedMesh&&o.material.isMeshLambertMaterial&&o.geometry.type==='BoxGeometry')
  const day=shelf.instanceColor.array.slice()
  assert.ok(!room.visible&&!layer.visible)
  light(here,20,1,0,37)
  assert.ok(room.visible&&layer.visible)
  assert.notDeepEqual(shelf.instanceColor.array,day)
  const {version}=shelf.instanceColor
  const schedule=room.geometry.attributes.room
  assert.ok(new Set(Array.from({length:schedule.count},(_,i)=>schedule.getX(i))).size>6)
  assert.equal(room.material.uniforms.hour.value,20)
  assert.equal(uniforms.wet.value,0)
  light(here,23,1,.68,75)
  assert.equal(room.material.uniforms.hour.value,23)
  assert.equal(uniforms.wet.value,.68)
  assert.equal(uniforms.time.value,75)
  assert.equal(shelf.instanceColor.version,version,'steady light does not re-upload shop geometry')
  light(far,23,1,1,80)
  assert.ok(!room.visible&&!layer.visible)
  assert.deepEqual(shelf.instanceColor.array,day)
  light(here,0,1,1,90)
  light(here,14,0,1,101)
  assert.ok(!room.visible&&!layer.visible)
  assert.deepEqual(shelf.instanceColor.array,day)
})
