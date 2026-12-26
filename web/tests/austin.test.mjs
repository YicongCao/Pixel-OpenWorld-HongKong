import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Box3, Matrix4, Raycaster, Scene, Texture, Triangle, Vector3 } from 'three'
import { ausF, austinCross, austinPath, austinWalkable } from '../src/austinLayout.ts'
import { planWalk } from '../src/network.ts'
import { ground, walkable } from '../src/walk.ts'
import { localBus } from '../src/transit.ts'

const [low, high] = austinCross
test('F stays underground until the single two-way ramp to Canton Road', () => {
  const west = {x:-164, z:14.6}
  for (const [a,b] of [[ausF,west],[west,ausF]]) {
    const route=planWalk(a,b)
    const i=route.findIndex(p=>p.link==='ramp')
    assert(i>0)
    assert.equal(route.filter(p=>p.link).length,1)
    assert.deepEqual([route[i-1].x,route[i].x],a===ausF?[low.x,high.x]:[high.x,low.x])
    assert.equal(route.at(-1).x,b.x)
  }
  for(const p of austinPath) {
    assert(walkable(p.x,p.z,p.y))
    assert(!austinWalkable(p.x,p.z,p.y===ausF.y ? ground : ausF.y))
  }
  assert(!austinWalkable(-200,3,ausF.y))
  assert(!austinWalkable((high.x+low.x)/2,low.z,ground))
})

test('the subway, cutaway landing and street are clear, including the 271 merge', async t => {
  const hooks=registerHooks({
    resolve(id,ctx,next) {return next(/^\.\/\w+$/.test(id)?id+'.ts':id,ctx)},
    load(url,ctx,next) {
      if (url.endsWith('.png')) return {shortCircuit:true,format:'module',source:"export default ''"}
      return next(url,ctx)
    },
  })
  t.after(()=>{hooks.deregister();delete globalThis.document})
  const pen=new Proxy({},{get:()=>()=>pen})
  globalThis.document={createElement:()=>({getContext:()=>pen})}
  const art=new Proxy({},{get:()=>new Texture()})
  const {austinBelow,austin}=await import('../src/austin.ts')
  const {street}=await import('../src/street.ts')
  const {westKowloon}=await import('../src/westKowloon.ts')
  const {cantonNorth}=await import('../src/cantonNorth.ts')
  const below=new Scene(), top=new Scene()
  austinBelow(below,art)
  austin(top,art)
  street(top,art)
  westKowloon(top,art)
  cantonNorth(top,art)
  below.updateMatrixWorld()
  top.updateMatrixWorld()
  const ray=new Raycaster(new Vector3(), new Vector3(0,-1,0),0,2.13)
  for(const [i,b] of austinPath.entries()) {
    if(!i) continue
    const a=austinPath[i-1], level=i===austinPath.length-1 ? top:below
    for(let j=0;j<=60;j++) {
      const f=j/60, x=a.x+(b.x-a.x)*f, z=a.z+(b.z-a.z)*f
      const y=(a.y??ground)*(1-f)+(b.y??ground)*f
      if(a!==low) assert(austinWalkable(x,z,y))
      for(const dz of [-.26,0,.26]) {
        ray.ray.origin.set(x,y+2,z+dz)
        const hit=ray.intersectObject(level,true)[0]
        assert(hit && Math.abs(hit.distance-2)<.06,'floor or headroom at '+[x,z+dz,y])
      }
    }
  }
  // The bus runs straight at z=3 until it has passed the end of the turn.
  // Test the swept volume against individual triangles on that stretch.
  const start=localBus.legs[0].path[0]
  assert.equal(start.z,3)
  const lane=new Box3(new Vector3(start.x-6,.1,1.69),new Vector3(-171,4.63,4.31))
  const box=new Box3(), matrix=new Matrix4(), tri=new Triangle()
  top.traverse(o=>{
    if(!o.isMesh || !o.material.depthWrite) return
    const g=o.geometry, points=g.attributes.position
    g.computeBoundingBox()
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++) {
      matrix.identity()
      if(o.isInstancedMesh)o.getMatrixAt(i,matrix)
      matrix.premultiply(o.matrixWorld)
      if(!box.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(lane)) continue
      for(let k=0;k<(g.index?.count??points.count);k+=3) {
        tri.setFromAttributeAndIndices(points,...[k,k+1,k+2].map(n=>g.index?.getX(n)??n))
        for (const v of [tri.a,tri.b,tri.c]) v.applyMatrix4(matrix)
        assert(!lane.intersectsTriangle(tri),o.parent.name+' blocks 271')
      }
    }
  })
})
