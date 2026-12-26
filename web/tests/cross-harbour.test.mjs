import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { Box3, Euler, Matrix4, Ray, Scene, Texture, Triangle, Vector3 } from 'three'
import { crossStops, crossPaths, crossRamps, crossPorts, crossWalkable, tunnelAmount } from '../src/crossHarbourLayout.ts'
import { coach, gap, tour, waitPoint } from '../src/transit.ts'
import { ground } from '../src/walk.ts'

// Keep the geometry and the actual coach timetable. Stub browser-only artwork.
async function build() {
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
    const { crossHarbour }=await import('../src/crossHarbour.ts')
    const art = new Proxy({}, { get:()=>new Texture() })
    const scene = new Scene()
    crossHarbour(scene,art)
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
const matrix = new Matrix4(), box = new Box3(), bins = new Map()
function cells(b, visit) {
  for(let x=Math.floor(b.min.x/14);x<=Math.floor(b.max.x/14);x++)
    for(let z=Math.floor(b.min.z/14);z<=Math.floor(b.max.z/14);z++)visit(x*1000+z)
}
const scene = await build()
scene.traverse(mesh=>{
  if (!mesh.isMesh || !mesh.material.depthWrite) return
  const g=mesh.geometry, vertices=g.attributes.position
  g.computeBoundingBox()
  for(let i=0; i<(mesh.isInstancedMesh?mesh.count:1); i++) {
    matrix.identity()
    if (mesh.isInstancedMesh) mesh.getMatrixAt(i,matrix)
    matrix.premultiply(mesh.matrixWorld)
    assert(matrix.determinant()>0 && matrix.elements.every(Number.isFinite),mesh.parent.name)
    box.copy(g.boundingBox).applyMatrix4(matrix)
    if (box.max.y<-9.4 || box.min.y>15) continue
    for(let j=0;j<(g.index?.count??vertices.count);j+=3) {
      const t=new Triangle().setFromAttributeAndIndices(vertices,...[j,j+1,j+2].map(k=>g.index?.getX(k)??k))
      for(const p of [t.a,t.b,t.c])p.applyMatrix4(matrix)
      const bounds=new Box3().setFromPoints([t.a,t.b,t.c])
      if(bounds.max.y<-9.4 || bounds.min.y>15)continue
      const part={t,bounds,name:mesh.parent.name}
      cells(bounds,k=>{
        if(!bins.has(k))bins.set(k,[])
        bins.get(k).push(part)
      })
    }
  }
})

const tri=new Triangle(), ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3()
function clear({x,z,y=ground,yaw=0},body,grade=0) {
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

test('H2 clears all new turns and the tunnel, never dipping below the road in Hung Hom',()=>{
  const ix=tour.stops.findIndex(s=>s.id===crossStops[0].id)
  assert.deepEqual(tour.stops.slice(ix,ix+4).map(s=>s.id),crossStops.map(s=>s.id))
  const body=new Box3(new Vector3(-6,.126,-1.29),new Vector3(6,4.62,1.29))
  let deepest=0
  for(let t=tour.legs[ix].start;t<tour.legs[ix+4].end;t+=.05) {
    const p=coach(tour,t)
    if (p.index===ix && p.z>-368)continue
    if (p.index===ix) assert.equal(p.y,0)
    deepest=Math.min(deepest,p.y)
    clear(p,body,p.pitch)
  }
  assert.equal(deepest,-9.2)
})

test('the interchange pavement connects to the exterior of D1 by stairs and footbridge',()=>{
  const body=new Box3(new Vector3(-.24,.09,-.24),new Vector3(.24,1.91,.24))
  const steps=new Box3(new Vector3(-.19,.24,-.19),new Vector3(.19,1.91,.19))
  assert.deepEqual(crossPorts[0][1],waitPoint(crossStops[0]))
  for(const line of [...crossPaths,...crossRamps]) for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],n=Math.ceil(gap(a,b)/.14)
    const up=(b.y??ground)-(a.y??ground)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=(a.y??ground)+up*j/n
      if(!up || j===0 || j===n)assert(crossWalkable(x,z,y),'unexpected barrier at '+[x,y,z])
      clear({x,z,y},up?steps:body)
    }
  }
  const gate=crossPorts[1][1]
  assert(!crossWalkable(gate.x,gate.z,ground))
  assert.equal(tunnelAmount(gate.x,gate.z),0)
})
