import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, BoxGeometry, Matrix4, Mesh, Raycaster, Vector3 } from 'three'
import { build, roadClearance } from './road-clearance.mjs'
import { cameraClearance } from './camera-clearance.mjs'
import { stallHooks, stallOrigin } from '../src/stallLayout.ts'
import { mongKokPorts, mongKokYaw } from '../src/mongKokLayout.ts'

const shopping=mongKokPorts.find(([name])=>name==='女人街')[1]
const {x,z}=stallOrigin
const name=id=>'Tung Choi · '+id
const helper=async group=>(await import('../src/marketStall.ts')).marketStall(group)

test('Tung Choi carts leave the pitch, assemble and replay stock without duplicating carried pieces',async()=>{
  let update
  const scene=await build(async parent=>{ update=await helper(parent) })
  const cabinet=scene.getObjectByName(name('mobile counters'))
  const packed=scene.getObjectByName(name('packed rails'))
  const pockets=scene.getObjectByName(name('locker pockets'))
  const bags=stallHooks.map((_,i)=>scene.getObjectByName(name('bag '+i)))
  const position=new Vector3()
  for(const [i,p] of stallHooks.entries()){
    bags[i].getWorldPosition(position)
    assert.ok(position.distanceTo(new Vector3(p.x,p.y,p.z))<1e-7)
    const box=new Box3().setFromObject(bags[i])
    assert.ok(box.min.y>1.41&&box.max.y<2.12&&box.getSize(position).x<.62)
  }
  const play=(open,stock,packing=false,p=shopping)=>{
    update(p,mongKokYaw(p)??0,12.272,open,1,stock,packing)
    scene.updateMatrixWorld(true)
    const visible=[]
    scene.traverseVisible(o=>{if(o.isMesh)visible.push(o)})
    return visible
  }
  assert.ok(play(false,0).every(o=>o.parent.name===name('pitch')))
  play(false,0,true)
  assert.ok(cabinet.visible&&packed.visible&&!pockets.visible)
  for(const count of [0,1,2,3,4,0,3]){
    const meshes=play(true,count)
    assert.ok(cabinet.visible&&!packed.visible&&pockets.visible)
    assert.deepEqual(bags.map(b=>b.visible),bags.map((_,i)=>i<count))
    assert.ok(meshes.length<=24,'stay within the local stall draw budget')
    assert.ok(meshes.every(o=>o.isInstancedMesh))
  }
  const snapshot=play(true,3).map(o=>o.uuid)
  const drops=scene.getObjectByName(name('runoff'))
  const water=drops.instanceMatrix.array.slice()
  assert.equal(play(true,3,false,{x:0,z:0}).length,0)
  update(shopping,0,70,true,.3,1)
  assert.deepEqual(play(true,3).map(o=>o.uuid),snapshot)
  assert.deepEqual(drops.instanceMatrix.array,water)
})

test('rain lowers the leading edge over the drain while all four peg faces remain in view',async()=>{
  let update
  const scene=await build(async parent=>{ update=await helper(parent) })
  const fly=scene.getObjectByName(name('rain fly'))
  const drops=scene.getObjectByName(name('runoff'))
  const m=new Matrix4(),point=new Vector3()
  let lastY=Infinity
  for(const wet of [0,.22,.5,.87,1]){
    update(shopping,0,34.15,true,wet,4)
    scene.updateMatrixWorld(true)
    const edge=fly.localToWorld(new Vector3(0,0,1.939))
    assert.ok(edge.y<lastY&&edge.y>2.32)
    lastY=edge.y
    assert.equal(drops.visible,wet>0)
    if(drops.visible)for(let i=0;i<drops.count;i++){
      drops.getMatrixAt(i,m)
      point.setFromMatrixPosition(m.premultiply(drops.matrixWorld))
      assert.ok(Math.abs(point.x-x+1.71)<.19&&Math.abs(point.z-z-.99)<.21)
      assert.ok(point.y>.24&&point.y<edge.y)
    }
    const meshes=[]
    scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
    const pitch=25*Math.PI/180
    for(const yaw of [0,-Math.PI/9,Math.PI/9]){
      const camera=new Vector3(shopping.x+20*Math.sin(yaw)*Math.cos(pitch),
        1.84+20*Math.sin(pitch),shopping.z+20*Math.cos(yaw)*Math.cos(pitch))
      for(const [i,p] of stallHooks.entries()){
        const ray=new Raycaster(camera,new Vector3(p.x,p.y-.374,p.z+.102).sub(camera).normalize())
        const first=ray.intersectObjects(meshes,false)[0]
        assert.equal(first?.object.parent.name,name('bag '+i))
      }
    }
  }
})

test('the rolling counters clear the seller and all three shopping lanes in either direction',async()=>{
  const clear=await roadClearance(async parent=>{
    const floor=new Mesh(new BoxGeometry(15,.22,14))
    floor.position.set(x,.11,z+2.24)
    parent.add(floor)
    const update=await helper(parent)
    update(shopping,0,21,true,1,4)
  })
  const body=new Box3(new Vector3(-.184,.079,-.184),new Vector3(.184,1.99,.184))
  const paths=[]
  for(const lane of [-248.16,-243.66,-239.16]){
    for(const d of [-.89,0,.89]){
      const a=lane+d
      paths.push([{x:x-4.4,z:a},{x:x+4.4,z:a}])
      for(let i=-23;i<=23;i++)clear({x:x+i*.1,z:a},body)
    }
  }
  for(let i=-15;i<=15;i++)clear({x:x+i*.1,z:-244.9},body)
  const inspect=await cameraClearance(async parent=>{
    const update=await helper(parent)
    return (p,yaw)=>update(p,yaw,12,true,1,4)
  })
  for(const [distance,rise] of [[20,1.62],[27,2.65],[36,3]]){
    for(const orbit of [-Math.PI/9,0,Math.PI/9])for(const height of [1.05,1.56]){
      const hits=inspect(paths,mongKokYaw,{stride:.42,distance,rise,orbit,height})
      assert.deepEqual(hits.slice(0,1),[])
    }
  }
})
