import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { Box3, Matrix4, Raycaster, Scene, Texture, Triangle, Vector3 } from 'three'
import { coach, dock, frontDoor, gap, local, timetable, tour, waitPoint, xiqu } from '../src/transit.ts'
import { beside, galleryPath, shorePath, tunnels, westPalacePath, westPath, westStop, westWalkable } from '../src/westLayout.ts'
import { ground, walkable } from '../src/walk.ts'

// Keep production geometry, atlas animation and vehicle timing. Only the pixel
// source and canvas rasterisation are stubbed, as in models.test.mjs.
async function build() {
  const hooks = registerHooks({
    resolve(id, ctx, next) { return next(/^\.\/\w+$/.test(id) ? id + '.ts' : id, ctx) },
    load(url, ctx, next) {
      if (url.endsWith('.png')) return { shortCircuit: true, format: 'module', source: "export default ''" }
      if (url.endsWith('frames.json')) return next(url, { ...ctx, importAttributes: { type: 'json' } })
      return next(url, ctx)
    },
  })
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document')
  try {
    const pen = new Proxy({}, { get: () => () => pen })
    globalThis.document ??= { createElement: () => ({ getContext: () => pen }) }
    const art = new Proxy({}, { get: () => new Texture() })
    const { westKowloon } = await import('../src/westKowloon.ts')
    const { westLife } = await import('../src/westLife.ts')
    const { passengers } = await import('../src/passengers.ts')
    const scene = new Scene(), cast = new Scene()
    westKowloon(scene, art)
    scene.updateMatrixWorld(true)
    return { scene, cast, update: westLife(cast, art), ride: passengers(cast, art) }
  } finally {
    hooks.deregister()
    if (original) Object.defineProperty(globalThis, 'document', original)
    else delete globalThis.document
  }
}

const { scene, cast, update, ride } = await build()
const ix = tour.stops.findIndex(s => s.id === westStop.id)
assert(ix >= 0 && tour.stops[ix+1]?.id === xiqu.id)
const arrival = tour.arrivals[ix]

// Index world-space triangles near ground level by Z. Transform only candidates
// into the moving body's frame. A world-aligned rectangle clips the round island.
const bins = new Map()
const bin = z => Math.floor(z/12)
const bounds = new Box3(), matrix = new Matrix4()
scene.traverse(mesh => {
  if (!mesh.isMesh || !mesh.material.depthWrite) return
  const g = mesh.geometry, points = g.attributes.position
  g.computeBoundingBox()
  for (let i=0; i<(mesh.isInstancedMesh ? mesh.count : 1); i++) {
    matrix.identity()
    if (mesh.isInstancedMesh) mesh.getMatrixAt(i, matrix)
    matrix.premultiply(mesh.matrixWorld)
    assert(matrix.determinant() > 0 && matrix.elements.every(Number.isFinite), mesh.parent.name)
    bounds.copy(g.boundingBox).applyMatrix4(matrix)
    if (bounds.max.y < .1 || bounds.min.y > 4.62) continue
    for (let j=0; j<(g.index?.count ?? points.count); j+=3) {
      const t = new Triangle().setFromAttributeAndIndices(points, ...[j,j+1,j+2].map(k => g.index?.getX(k) ?? k))
      for (const v of [t.a,t.b,t.c]) v.applyMatrix4(matrix)
      const box = new Box3().setFromPoints([t.a,t.b,t.c])
      if (box.max.y < .1 || box.min.y > 4.62) continue
      const item = { box, t, name: mesh.parent.name }
      for (let k=bin(box.min.z); k<=bin(box.max.z); k++) {
        if (!bins.has(k)) bins.set(k, [])
        bins.get(k).push(item)
      }
    }
  }
})

const shape = new Triangle()
function clear({x,z,yaw=0}, body) {
  matrix.makeRotationY(yaw).setPosition(x,0,z)
  bounds.copy(body).applyMatrix4(matrix)
  matrix.invert()
  for (let k=bin(bounds.min.z); k<=bin(bounds.max.z); k++) for (const part of bins.get(k) ?? []) {
    if (!bounds.intersectsBox(part.box)) continue
    shape.copy(part.t)
    for (const v of [shape.a, shape.b, shape.c]) v.applyMatrix4(matrix)
    if (body.intersectsTriangle(shape)) assert.fail(part.name + ' intersects at ' + [x,z])
  }
}

test('the 12 m H2 clears the kerb, turning island, piers and both tunnel portals', () => {
  const bus = new Box3(new Vector3(-6,.1,-1.29), new Vector3(6,4.62,1.29))
  const stopped = coach(tour, arrival + 1)
  assert(stopped.parked && gap(local(stopped,frontDoor,-dock), westStop) < .001)
  const overhead = scene.children.filter(o => /^west · (bridge|tunnel) ·/.test(o.name))
  assert.equal(overhead.filter(o => o.name.startsWith('west · tunnel')).length,2)
  const seen = new Set()
  for (let t=Math.max(tour.legs[ix].start,arrival-12); t<tour.arrivals[ix+1]; t+=.05) {
    const p = coach(tour,t)
    clear(p,bus)
    for (const side of [-1.29,1.29]) for (const u of [-6,0,6]) {
      const q = local(p,u,side)
      assert(!westWalkable(q.x,q.z))
    }
    const ray = new Raycaster(new Vector3(p.x,0,p.z),new Vector3(0,1,0))
    for (const root of overhead) {
      if (seen.has(root)) continue
      const hit = ray.intersectObject(root,true)[0]
      if (hit) { assert(hit.distance >= 6,root.name); seen.add(root) }
    }
  }
  assert.equal(seen.size, tunnels.length+1, 'missed an elevated or covered road')
})

test('the platform, palace fork, promenade and M+ stay connected and physically clear', () => {
  const body = new Box3(new Vector3(-.24,ground+.08,-.24),new Vector3(.24,ground+1.89,.24))
  assert.deepEqual(westPath[0],waitPoint(westStop))
  for (const path of [westPath, westPalacePath, shorePath, galleryPath]) {
    // The promenade joins at an interior point of the long waterfront segment.
    if (path !== westPath) assert(westPath.some(p => path.some((q,i) => i && beside(p,path[i-1],q)<.01)))
    for (let i=1;i<path.length;i++) {
      const a=path[i-1], b=path[i], steps=Math.ceil(gap(a,b)/.2)
      for (let j=0;j<=steps;j++) {
        const x=a.x+(b.x-a.x)*j/steps, z=a.z+(b.z-a.z)*j/steps
        assert(westWalkable(x,z) && walkable(x,z), 'blocked at '+[x,z])
        clear({x,z},body)
      }
    }
  }
})

test('museum visitors queue separately, leave room to board and split after departure', () => {
  const visitors = cast.getObjectByName('west · museum visitors').children.filter(m => m.name.startsWith('west · museum visitor '))
  const riders = cast.getObjectByName('Bus passengers').children.filter(m => m.name==='H2 passenger')
  assert(riders.length > 0)
  const snapshots = []
  for (let tick=-2100;tick<=3000;tick++) {
    const since=tick/20, time=tour.duration+arrival+since
    const {h2,kmb}=timetable(time)
    ride(time,h2,kmb,westStop.yaw,'','')
    const {audience,crowd,diverted}=update(time,westStop.yaw,since,.5)
    const group=visitors.filter(m=>m.visible).map(m=>m.position)
    assert.equal(group.length,audience)
    if ([-80,-20,0,30,140].includes(since)) snapshots.push([audience,crowd,diverted])
    for (const [i,p] of group.entries()) {
      assert(westWalkable(p.x,p.z) && gap(p,waitPoint(westStop))>.8)
      for (let j=0;j<i;j++) assert(gap(p,group[j])>.7, 'visitors overlap at '+since)
      for (const m of riders) if (m.visible) assert(gap(p,m.position)>.7, 'passenger conflict at '+since)
    }
  }
  assert.deepEqual(snapshots,[[4,0,0],[8,3,0],[8,8,0],[8,0,4],[0,0,0]])
})
