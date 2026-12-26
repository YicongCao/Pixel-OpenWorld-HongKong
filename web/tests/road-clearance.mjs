import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Box3, Euler, Matrix4, Ray, Scene, Texture, Triangle, Vector3 } from 'three'
import { ground } from '../src/walk.ts'

// Keep the geometry and the actual coach timetable. Stub browser-only artwork.
export async function build(create) {
  const hooks = registerHooks({
    resolve(id, ctx, next) { return next(/^\.\/\w+$/.test(id) ? id + '.ts' : id, ctx) },
    load(url, ctx, next) {
      if (url.endsWith('.png')) return { shortCircuit:true, format:'module', source:"export default ''" }
      if (url.endsWith('frames.json')) return next(url, { ...ctx, importAttributes:{type:'json'} })
      return next(url, ctx)
    },
  })
  const old = Object.getOwnPropertyDescriptor(globalThis,'document')
  try {
    const pen = new Proxy({}, { get:()=>()=>pen })
    globalThis.document ??= { createElement:()=>({getContext:()=>pen}) }
    const art = new Proxy({}, { get:()=>new Texture() })
    const scene = new Scene()
    await create(scene,art)
    scene.updateMatrixWorld(true)
    return scene
  } finally {
    hooks.deregister()
    if (old) Object.defineProperty(globalThis,'document',old)
    else delete globalThis.document
  }
}

// World triangles indexed in horizontal cells. Test oriented boxes rather than
// axis-aligned envelopes that cut into the inside of several turns.
export async function roadClearance(create, skip = () => false) {
  const matrix = new Matrix4(), box = new Box3(), bins = new Map()
  function cells(b, visit) {
    for(let x=Math.floor(b.min.x/14);x<=Math.floor(b.max.x/14);x++)
      for(let z=Math.floor(b.min.z/14);z<=Math.floor(b.max.z/14);z++)visit(x*1000+z)
  }
  const scene = await build(create)
  scene.traverse(mesh=>{
    if (!mesh.isMesh || !mesh.material.depthWrite || skip(mesh)) return
    const g=mesh.geometry, vertices=g.attributes.position
    g.computeBoundingBox()
    for(let i=0; i<(mesh.isInstancedMesh?mesh.count:1); i++) {
      matrix.identity()
      if (mesh.isInstancedMesh) mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      assert(matrix.determinant()>0 && matrix.elements.every(Number.isFinite),mesh.parent.name)
      box.copy(g.boundingBox).applyMatrix4(matrix)
      if (box.max.y<-9.4 || box.min.y>17) continue
      for(let j=0;j<(g.index?.count??vertices.count);j+=3) {
        const t=new Triangle().setFromAttributeAndIndices(vertices,...[j,j+1,j+2].map(k=>g.index?.getX(k)??k))
        for(const p of [t.a,t.b,t.c])p.applyMatrix4(matrix)
        const bounds=new Box3().setFromPoints([t.a,t.b,t.c])
        if(bounds.max.y<-9.4 || bounds.min.y>17)continue
        const part={t,bounds,name:mesh.parent.name}
        cells(bounds,k=>{
          if(!bins.has(k))bins.set(k,[])
          bins.get(k).push(part)
        })
      }
    }
  })

  const tri=new Triangle(), ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3()
  return function clear({x,z,y=ground,yaw=0},body,grade=0) {
    matrix.makeRotationFromEuler(new Euler(0,yaw,grade,'YXZ')).setPosition(x,y,z)
    box.copy(body).applyMatrix4(matrix)
    matrix.invert()
    ray.origin.set(x,y+.15,z)
    let support=false
    cells(box,k=>{
      for(const p of bins.get(k)??[]) {
        const {a,b,c}=p.t
        if(!support && ray.intersectTriangle(a,b,c,false,hit) && Math.abs(hit.y-y)<.125) support=true
        if (!box.intersectsBox(p.bounds))continue
        tri.copy(p.t)
        for(const q of [tri.a,tri.b,tri.c])q.applyMatrix4(matrix)
        if(body.intersectsTriangle(tri))assert.fail(p.name+' intrudes at '+[x,y,z]+' triangle '+p.bounds.min.toArray())
      }
    })
    assert(support,'no deck at '+[x,y,z])
  }
}
