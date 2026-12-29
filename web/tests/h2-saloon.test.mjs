import test from 'node:test'
import assert from 'node:assert/strict'
import { createBus, saloonLight } from '../src/bus.ts'

test('H2 lamps dim inside, preserve the windscreen and reuse existing batches', () => {
  const bus = createBus()
  const mesh = name => bus.getObjectByName(name)
  const count = () => {
    let n = 0
    bus.traverse(o => { if (o.isMesh || o.isLight) n++ })
    return n
  }
  const baseline = count()
  const update = saloonLight(bus)
  const paint = mesh('Lower cabin').material
  const glass = mesh('Offside glass').material
  assert.equal(count(), baseline)
  assert.equal(mesh('Stairs').material, paint)
  assert.equal(mesh('canopy').material, paint)
  assert.equal(mesh('Lower cabin glass').material.emissiveMap, null)
  assert.equal(mesh('Mezzanine glass').material.emissiveMap, null)
  update(1, false)
  const full = glass.emissiveIntensity
  const glow = paint.emissiveIntensity
  assert(full > 0 && glow > 0)
  update(1, true)
  assert(glass.emissiveIntensity < full / 10 && paint.emissiveIntensity < glow)
  update(.25, false)
  assert(paint.emissiveIntensity > 0 && paint.emissiveIntensity < glow)
  update(0, false)
  assert.equal(paint.emissiveIntensity + glass.emissiveIntensity, 0)
  assert.equal(mesh('Upper seats').material.color.getHex(), 0xffffff)
  for (const route of ['H1', 'H2K', 'H3', 'H4', 'A21', 'R8']) {
    const other = createBus(route)
    saloonLight(other)(1, false)
    assert.equal(other.getObjectByName('Stairs').material.emissiveMap, null, route)
    assert.equal(other.getObjectByName('Offside glass').material.emissiveMap, null, route)
  }
})
