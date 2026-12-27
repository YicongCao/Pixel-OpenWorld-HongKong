import test from 'node:test'
import assert from 'node:assert/strict'
import { Fog, PerspectiveCamera, RepeatWrapping, Scene } from 'three'
import { SolarLight } from '../src/solar.ts'
import { skyline } from '../src/skyline.ts'

test('skyline follows the world sun, rain and tunnel fog without rebuilding at midnight', () => {
  const scene = new Scene(), camera = new PerspectiveCamera(), light = new SolarLight()
  const update = skyline(scene)
  const sky = scene.getObjectByName('Skyline · Victoria Harbour / Kowloon')
  const u = sky.material.uniforms, strip = u.strip.value, version = strip.version
  assert.equal(sky.material.depthWrite, false)
  assert.equal(strip.wrapS, RepeatWrapping)
  for (let i = 0; i <= 288; i++) {
    light.sample(i / 12, (i % 24) / 23)
    update(camera, light.night, undefined, light)
    assert.equal(u.urban.value, true)
    assert.equal(u.night.value, light.night)
    assert.equal(u.twilight.value, light.twilight)
    assert.equal(u.wet.value, light.wet)
    assert(u.sun.value.equals(light.dir))
    assert(u.zenith.value.equals(light.sky))
    assert(u.mist.value.equals(light.haze))
    assert.equal(u.strip.value, strip)
    assert.equal(strip.version, version)
  }
  assert(Math.abs(u.drift.value) < 1e-6)
  scene.fog = new Fog(0x3a3938)
  for (const [x, z, override, urban] of [
    [2300, 5000, undefined, true], [2301, 0, undefined, false], [0, 5001, undefined, false],
    [0, 5001, true, true], [0, 0, false, false],
  ]) {
    camera.position.set(x, 3, z)
    update(camera, 1, override, light)
    assert.equal(u.urban.value, urban)
    assert(u.mist.value.equals(scene.fog.color))
    assert(u.haze.value.equals(light.haze))
  }
  assert.deepEqual(scene.children, [sky])
})
