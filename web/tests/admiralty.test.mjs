import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Box3, Matrix4, Raycaster, Scene, Texture, Vector3 } from 'three'
import { admA } from '../src/islandRailLayout.ts'
import { admiraltyPaths, admiraltyWalkable, admiraltyYaw, tamar } from '../src/admiraltyLayout.ts'
import { planWalk } from '../src/network.ts'
import { crossRoad } from '../src/crossHarbourLayout.ts'
import { ground } from '../src/walk.ts'

test('Admiralty A reaches Tamar Park over the road and back without switching levels in plan', () => {
  const head=admiraltyPaths[1]
  for(const [a,b] of [[admA,tamar],[tamar,admA]]) {
    const walk=planWalk(a,b)
    assert.deepEqual(walk.filter(p=>p.link).map(p=>[p.link,p.y]),[['ramp',6.6],['ramp',ground]])
    assert.equal(walk.at(-1).x,b.x)
  }
  for(const n of head){
    assert(admiraltyWalkable(n.x,n.z,n.y))
    assert(!admiraltyWalkable(n.x,n.z))
  }
})

test('the bridge, stairs and park clear the player, follow camera and Lung Wo Road', async t=>{
  const hooks=registerHooks({
    resolve(id,ctx,next) {return next(/^\.\/\w+$/.test(id)?id+'.ts':id,ctx)},
    load(url,ctx,next) {
      if(url.endsWith('.png'))return {shortCircuit:true,format:'module',source:"export default ''"}
      if(url.endsWith('frames.json'))return next(url,{...ctx,importAttributes:{type:'json'}})
      return next(url,ctx)
    },
  })
  t.after(()=>{hooks.deregister();delete globalThis.document})
  const pen=new Proxy({},{get:()=>()=>pen})
  globalThis.document={createElement:()=>({getContext:()=>pen})}
  const art=new Proxy({},{get:()=>new Texture()})
  const {admiralty}=await import('../src/admiralty.ts')
  const {islandEntrances}=await import('../src/islandRail.ts')
  const scene=new Scene()
  const update=admiralty(scene,art)
  islandEntrances(scene,art)
  const fine=update(admA,0,188.7,12,false), wet=update(admA,0,188.7,12,true)
  assert(fine>=wet+10)
  scene.updateMatrixWorld()
  const path=admiraltyPaths.flat()
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,2.17)
  const camera=new Raycaster(new Vector3(),new Vector3(),0,41)
  const angle=25*Math.PI/180
  for(const [i,b] of path.entries()) {
    if(!i) continue
    const a=path[i-1], steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.83)
    for(let j=0;j<=steps;j++) {
      const f=j/steps,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
      const y=(a.y??ground)*(1-f)+(b.y??ground)*f
      const yaw=admiraltyYaw({x,z})
      update({x,z},yaw,109.1)
      const solids=scene.children.filter(o=>o.name && o.visible)
      ray.ray.origin.set(x,y+2,z)
      const hit=ray.intersectObjects(solids)[0]
      assert(hit && Math.abs(hit.distance-2)<.087,'floor or headroom at '+[x,y,z]+': '+hit?.distance)
      camera.ray.origin.set(x,y+1.17,z)
      camera.ray.direction.set(Math.sin(yaw)*Math.cos(angle),Math.sin(angle),Math.cos(yaw)*Math.cos(angle))
      const block=camera.intersectObjects(solids)[0]
      assert(!block,'view at '+[x,y,z]+' blocked by '+block?.object.parent.name)
    }
  }
  const road=crossRoad[3].filter(p=>p.z>205&&p.z<415)
  const bounds=new Box3(), matrix=new Matrix4()
  scene.traverse(o=>{
    if(!o.isMesh)return
    o.geometry.computeBoundingBox()
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++) {
      matrix.identity()
      if(o.isInstancedMesh)o.getMatrixAt(i,matrix)
      matrix.premultiply(o.matrixWorld)
      assert(matrix.elements.every(Number.isFinite))
      bounds.copy(o.geometry.boundingBox).applyMatrix4(matrix)
      if(bounds.max.y<.1 || bounds.min.y>4.66)continue
      for(const p of road) {
        assert(bounds.distanceToPoint(new Vector3(p.x,1,p.z))>6.2,o.parent.name+' at '+[p.x,p.z])
      }
    }
  })
})
