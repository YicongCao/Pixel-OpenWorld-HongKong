import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Box3, Matrix4, Scene, Texture, Triangle, Vector3 } from 'three'
import { ground, half, junction } from '../src/walk.ts'

// Run the actual builders and instancing code in Node. Skip only texture I/O
// and rasterisation, with no Vite server, browser or files written.
async function modelScene() {
  const hooks = registerHooks({
    resolve(id, ctx, next) {
      return next(/^\.\/\w+$/.test(id) ? id + '.ts' : id, ctx)
    },
    load(url, ctx, next) {
      if (url.endsWith('.png')) return { shortCircuit: true, format: 'module', source: "export default ''" }
      return next(url, ctx)
    },
  })
  const scene = new Scene()
  const pen = new Proxy({}, { get: () => () => pen })
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document')
  try {
    const { buildings } = await import('../src/shops.ts')
    globalThis.document ??= { createElement: () => ({ getContext: () => pen }) }
    buildings(scene, new Proxy({}, { get: () => new Texture() }))
    scene.updateMatrixWorld(true)
    return scene
  } finally {
    hooks.deregister()
    if (original) Object.defineProperty(globalThis, 'document', original)
    else delete globalThis.document
  }
}

test('building geometry and every instance leave both walking corridors clear', async t => {
  const scene = await modelScene()
  const passage = (x, width, a, b) => new Box3(new Vector3(x - width, ground, a), new Vector3(x + width, 2.15, b))
  const paths = [passage(0, half - 0.5, -5.52, -0.52), passage(junction, 2.61, -19.5, -5.52)]
  const matrix = new Matrix4(), bounds = new Box3(), tri = new Triangle()
  let checked = 0
  scene.traverse(mesh => {
    if (!mesh.isMesh) return
    const g = mesh.geometry, p = g.attributes.position
    const name = mesh.parent.name + ' / ' + g.type
    assert(p.count >= 3 && p.itemSize === 3, name)
    if (g.index) assert(g.index.array.every(i => i >= 0 && i < p.count), name)
    for (const attribute of Object.values(g.attributes)) assert(attribute.array.every(Number.isFinite), name)
    g.computeBoundingBox()
    assert(g.boundingBox.getSize(new Vector3()).toArray().filter(n => n > 0).length >= 2, name)
    const count = mesh.isInstancedMesh ? mesh.count : 1
    assert(count > 0, name)
    for (let i = 0; i < count; i++) {
      matrix.identity()
      if (mesh.isInstancedMesh) mesh.getMatrixAt(i, matrix)
      matrix.premultiply(mesh.matrixWorld)
      assert(matrix.elements.every(Number.isFinite) && matrix.determinant() > 0, name + ' #' + i)
      checked++
      bounds.copy(g.boundingBox).applyMatrix4(matrix)
      for (const path of paths) {
        if (!path.intersectsBox(bounds)) continue
        // A rotated panel's bounding box can clip a corner of the passage.
        for (let j = 0; j < (g.index?.count ?? p.count); j += 3) {
          tri.setFromAttributeAndIndices(p, ...[j, j + 1, j + 2].map(k => g.index?.getX(k) ?? k))
          for (const point of [tri.a, tri.b, tri.c]) point.applyMatrix4(matrix)
          assert(!path.intersectsTriangle(tri), name + ' #' + i + ' intrudes at ' + JSON.stringify(bounds))
        }
      }
    }
  })
  assert(checked > 0)
  t.diagnostic(checked + ' building instances checked')
})
