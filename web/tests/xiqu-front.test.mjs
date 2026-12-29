import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Box3, Matrix4, Scene, Texture, Vector3 } from 'three'
import { ground } from '../src/walk.ts'

test('the Xiqu stop stays outside the school gates and park, with bridge supports cut alongside their decks', async t => {
  const hooks = registerHooks({
    resolve(id, ctx, next) { return next(/^\.\/\w+$/.test(id) ? id + '.ts' : id, ctx) },
    load(url, ctx, next) {
      if (url.endsWith('.png')) return {shortCircuit:true, format:'module', source:"export default ''"}
      return next(url, ctx)
    },
  })
  t.after(() => { hooks.deregister(); delete globalThis.document })
  const pen = new Proxy({}, {get: () => () => pen})
  globalThis.document = {createElement: () => ({getContext: () => pen})}
  const {cantonNorth} = await import('../src/cantonNorth.ts')
  const scene = new Scene()
  cantonNorth(scene, new Proxy({}, {get: () => new Texture()}))
  scene.updateMatrixWorld()
  const footway = new Box3(new Vector3(-148, ground + 0.05, -5.99), new Vector3(-36.9, ground + 2.1, 0))
  const lane = new Box3(new Vector3(-148, 0.1, 0), new Vector3(-36.9, 4.65, 11.5))
  const bridges = new Set()
  let east = 0
  const box = new Box3(), matrix = new Matrix4()
  for (const root of scene.children) {
    const bridge = root.name.startsWith('Bridge ·')
    if (!bridge && !root.name.startsWith('North · E ·')) continue
    if (!bridge && (root.position.x < -148 || root.position.x >= -36.9)) continue
    if (!bridge) east++
    for (const mesh of root.children) {
      mesh.geometry.computeBoundingBox()
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix)
        box.copy(mesh.geometry.boundingBox).applyMatrix4(matrix.premultiply(mesh.matrixWorld))
        assert(!footway.intersectsBox(box), root.name + ' enters the footway')
        assert(!lane.intersectsBox(box), root.name + ' enters the road')
        if (bridge && box.min.y < 5 && box.max.z < -6) bridges.add(root.name)
      }
    }
  }
  assert.equal(east, 6)
  assert.deepEqual(bridges, new Set(['Bridge · Kowloon Park Drive', 'Bridge · Kowloon Park']))
})
