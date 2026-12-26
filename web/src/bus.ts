import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const axles = [-4, -2.75, 3.8]
const radius = 0.49
const route = ['101 111', '101 001', '111 111', '101 100', '101 111']

/**
 * H2, based on the Canton transport-v1 reference. Metres, +X forward, -Z kerb.
 * The Gateway Hotel stop is pass-through only, so both doors stay closed.
 * Rotate axle0…2 around local Z by -distance / 0.49 radians.
 */
export function createBus(): THREE.Group {
  const bus = new THREE.Group()
  bus.name = 'Sightseeing-H2'
  const parts: THREE.BufferGeometry[] = []
  const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.56 })
  const yellow = 0xffbd21, gold = 0xe38a18, blue = 0x135996, sky = 0x49bad9
  const trim = 0x182533, glass = 0x315665, steel = 0xadc4c9, ivory = 0xfff9da
  const sides = [-1, 1]

  function part(g: THREE.BufferGeometry, color: number) {
    const geometry = g.index ? g.toNonIndexed() : g
    const data = new Float32Array(geometry.getAttribute('position').count * 3)
    const tint = new THREE.Color(color)
    for (let i = 0; i < data.length; i += 3) tint.toArray(data, i)
    geometry.setAttribute('color', new THREE.BufferAttribute(data, 3))
    parts.push(geometry)
  }
  function box(c: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    part(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c)
  }
  function batch(name: string) {
    const mesh = new THREE.Mesh(mergeGeometries(parts.splice(0)), paint)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
  function shell(c: number, profile: THREE.Shape, depth: number) {
    part(new THREE.ExtrudeGeometry(profile, {
      depth, bevelEnabled: false, curveSegments: 8,
    }).translate(0, 0, -depth / 2), c)
  }

  // Genuine arch openings around the three axles. The inset chassis provides
  // the dark wheel wells without filling the road gap below each arch.
  const skirt = new THREE.Shape().moveTo(-5.7, 0.4)
  for (const x of axles) {
    skirt.lineTo(x - 0.56, 0.28).absarc(x, radius, 0.56, Math.PI, 0, true)
      .lineTo(x + 0.56, 0.28)
  }
  skirt.lineTo(5.55, 0.31).lineTo(5.76, 0.51).lineTo(5.76, 1.12)
    .lineTo(-5.75, 1.12).closePath()
  shell(yellow, skirt, 2.46)
  box(trim, 0, 0.68, 0, 11.26, 0.72, 1.79)
  shell(trim, new THREE.Shape().moveTo(-5.73, 1.12).lineTo(5.75, 1.12)
    .lineTo(5.62, 2.65).lineTo(-5.73, 2.65), 2.4)
  box(yellow, -5.46, 1.88, 0, 0.58, 1.51, 2.44)
  box(yellow, -0.05, 2.66, 0, 11.34, 0.16, 2.48)
  box(0x55515a, -0.08, 2.75, 0, 11.08, 0.05, 2.35)

  // Sheltered front third, raked windscreens and the curved roof lip.
  shell(trim, new THREE.Shape().moveTo(2.35, 2.72).lineTo(5.64, 2.72)
    .lineTo(5.5, 4.17).lineTo(2.35, 4.17), 2.4)
  shell(yellow, new THREE.Shape().moveTo(2.29, 4.12).lineTo(5.56, 4.12)
    .quadraticCurveTo(5.51, 4.36, 5.21, 4.36).lineTo(2.29, 4.36), 2.5)
  box(0xffd974, 3.84, 4.37, 0, 2.67, 0.045, 2.17)
  for (const z of [-0.71, 0, 0.71]) box(gold, 3.77, 4.4, z, 2.45, 0.02, 0.045)
  for (const [x, y, h] of [[5.697, 1.78, 1.14], [5.558, 3.57, 0.95]]) {
    part(new THREE.BoxGeometry(0.04, h, 2.15).rotateZ(0.09).translate(x, y, 0), glass)
  }

  for (const s of sides) {
    // Surface markings on the outward face only. No fonts or transparent layers.
    function decal(c: number, x: number, y: number, w: number, h: number, z: number) {
      part(new THREE.PlaneGeometry(w, h).rotateY(s < 0 ? Math.PI : 0)
        .translate(x, y, s * z), c)
    }
    function routeNumber(x: number, y: number, unit: number, c: number, z: number) {
      route.forEach((row, j) => {
        for (const run of row.matchAll(/1+/g)) {
          const w = run[0].length
          const dx = run.index + (w - row.length) / 2
          decal(c, x + s * dx * unit, y + (2 - j) * unit, w * unit, unit, z)
        }
      })
    }

    // Cool smoked windows with a band of reflected sky and staggered transoms.
    for (let i = 0; i < 9; i++) {
      const x = -4.59 + i * 1.18
      const cab = i === 8
      decal(i % 3 === 0 ? 0x284453 : glass, x, cab ? 1.69 : 1.83, 1.08, cab ? 1 : 1.26, 1.209)
      decal(0x487883, x, cab ? 2.08 : 2.32, 1.08, 0.14, 1.215)
      if (!cab) decal(trim, x, 2.18, 1.08, 0.052, 1.216)
      decal(steel, x - 0.53, 1.84, 0.022, 1.21, 1.218)
    }
    for (const x of [3.13, 4.65]) {
      decal(glass, x, 3.63, 1.43, 0.87, 1.21)
      decal(0x588692, x, 3.93, 1.43, 0.18, 1.216)
    }
    box(trim, 4.86, 2.386, s * 1.222, 1.21, 0.42, 0.03)
    routeNumber(4.86, 2.386, 0.063, 0xffad32, 1.249)

    // The blue tour wrap has a small harbour skyline printed on its yellow base.
    box(yellow, -0.05, 2.92, s * 1.185, 11.35, 0.52, 0.098)
    decal(blue, -1.46, 2.9, 8.16, 0.47, 1.241)
    decal(sky, -1.46, 2.69, 8.16, 0.064, 1.246)
    routeNumber(3.96, 2.92, 0.086, 0xa51d29, 1.245)
    for (let i = 0; i < 28; i++) {
      const h = 0.08 + ((i * 3) % 7) * 0.041
      const x = -5.36 + 0.284 * i
      decal(i % 4 === 1 ? yellow : ivory, x, 2.736 + h / 2, 0.233, h, 1.25)
      if (i % 7 === 2) decal(ivory, x, 3.087, 0.037, 0.08, 1.25)
    }
    decal(blue, 0.54, 0.73, 5.12, 0.68, 1.236)
    decal(sky, 0.54, 0.48, 5.12, 0.085, 1.245)
    for (const x of [-5.04, -1.67, 1.97, 4.75]) {
      box(gold, x, 0.62, s * 1.241, 0.2, 0.095, 0.028)
    }
    for (let i = 0; i < 6; i++) decal(trim, -5.1, 0.51 + i * 0.091, 0.77, 0.044, 1.24)
    box(trim, 5.49, 2.28, s * 1.274, 0.12, 0.065, 0.18)
    box(trim, 5.46, 2.13, s * 1.362, 0.17, 0.36, 0.085)
    box(ivory, 5.71, 0.71, s * 0.95, 0.13, 0.18, 0.35)
    box(0xc52024, -5.714, 0.78, s * 1.15, 0.11, 0.39, 0.18)
    box(trim, s * 5.68, 0.435, 0, 0.22, 0.139, 2.46)

    // Exposed upper deck with a central aisle. Reclined backs, grab handles,
    // toe rails and the rear barrier remain visible from the street camera.
    box(steel, -1.65, 3.56, s * 1.204, 8.08, 0.052, 0.059)
    for (let i = 0; i < 9; i++) {
      box(steel, -5.65 + i, 3.36, s * 1.204, 0.041, 0.41, 0.048)
    }
    for (let i = 0; i < 7; i++) {
      const x = -4.92 + i * 1.02
      box(trim, x, 2.94, s * 0.715, 0.12, 0.33, 0.62)
      for (const z of [0.5, 0.93]) {
        box(0x2977a3, x, 3.12, s * z, 0.49, 0.12, 0.39)
        part(new THREE.BoxGeometry(0.105, 0.63, 0.39).rotateZ(0.16)
          .translate(x - 0.24, 3.39, s * z), blue)
        box(0x63bad1, x - 0.286, 3.718, s * z, 0.12, 0.066, 0.31)
      }
    }
  }
  box(yellow, -5.66, 2.93, 0, 0.1, 0.53, 2.31)
  box(steel, -5.65, 3.56, 0, 0.052, 0.052, 2.43)
  for (const x of [0.64, 4.99]) {
    box(trim, x, 1.31, -1.246, 1.08, 1.89, 0.019)
    for (const side of sides) {
      box(glass, x + side * 0.246, 1.34, -1.26, 0.406, 1.59, 0.016)
      box(gold, x + side * 0.37, 1.31, -1.274, 0.035, 1.15, 0.014)
    }
  }
  bus.add(batch('H2 coachwork'))

  // Share the two-wheel geometry across all three independently rotating axles.
  for (const s of sides) {
    function disc(c: number, r: number, z: number, depth: number) {
      part(new THREE.CylinderGeometry(r, r, depth, 24).rotateX(Math.PI / 2)
        .translate(0, 0, z * s), c)
    }
    disc(0x1e1e26, radius, 1.056, 0.334)
    disc(steel, 0.304, 1.23, 0.028)
    disc(trim, 0.244, 1.247, 0.016)
    disc(steel, 0.139, 1.255, 0.025)
    for (let i = 0; i < 8; i++) {
      part(new THREE.BoxGeometry(0.07, 0.134, 0.023)
        .translate(0, 0.19, s * 1.249).rotateZ(i * Math.PI / 4), steel)
    }
  }
  const wheels = batch('H2 wheels')
  axles.forEach((x, i) => {
    const axle = new THREE.Group()
    axle.name = `axle${i}`
    axle.position.set(x, radius, 0)
    axle.add(wheels.clone())
    bus.add(axle)
  })
  return bus
}
