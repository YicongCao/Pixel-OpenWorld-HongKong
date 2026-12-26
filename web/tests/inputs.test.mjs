import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createBus } from '../src/bus.ts'
import { createTaxi } from '../src/taxi.ts'
import { Box3 } from 'three'

const canton = '../assets/blocks/tst-canton-demo'
const hero = '../assets/blocks/tst-nathan-haiphong/generated/hero'
const data = '../data/blocks/tst-canton-demo'
const json = path => JSON.parse(readFileSync(path, 'utf8'))
function verify(path, hash) {
  assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), hash, path)
}

test('adopted textures and street layout match their source manifests', () => {
  const { outputs } = json(data + '/manifest.json')
  for (const file of ['layout.json', 'buildings.geojson', 'bus.json']) verify(data + '/' + file, outputs[file])
  const polish = canton + '/generated/polish-v1'
  const hashes = json(polish + '/manifest.json').sha256
  for (const file of ['pedestrians.png', 'street-props.png', 'material-atlas.png']) {
    verify(polish + '/' + file, hashes[file])
  }
  for (const directory of [hero, canton + '/generated/apple-bay-v1', canton + '/authored/brands-v1', canton + '/generated/brands-v1']) {
    const manifest = json(directory + '/manifest.json')
    verify(directory + '/' + (manifest.asset ?? manifest.file), manifest.sha256)
  }
})

test('white hat uses four rows of seven foot-anchored frames', () => {
  const { width, height, frames } = json(hero + '/frames.json')
  assert.equal(frames.length, 28)
  frames.forEach(({ direction, column, rect: r }, i) => {
    assert.equal(direction, ['front', 'right', 'back', 'left'][Math.floor(i / 7)])
    assert.equal(column, i % 7)
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.width <= width && r.y + r.height <= height)
  })
})

test('traffic bodies sit on the road and each axle exists', () => {
  for (const [model, names] of [[createBus(), ['axle0', 'axle1', 'axle2']], [createTaxi(), ['frontAxle', 'rearAxle']]]) {
    const bounds = new Box3().setFromObject(model)
    assert.ok(Math.abs(bounds.min.y) < 1e-5 && bounds.max.y > 1)
    for (const name of names) assert.ok(model.getObjectByName(name))
    model.traverse(mesh => {
      if (mesh.isMesh) assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
    })
  }
})
