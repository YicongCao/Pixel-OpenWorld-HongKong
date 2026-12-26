import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Hand-set pixels keep tiny signs consistent without bundling a CJK font.
const taxi = [
  '11111 01110 10001 111',
  '00100 10001 01010 010',
  '00100 11111 00100 010',
  '00100 10001 01010 010',
  '00100 10001 10001 111',
]
const door = [
  '010001000 000010000',
  '111101111 000010000',
  '100110001 000010000',
  '100100001 111111111',
  '111101001 000010000',
  '100100101 000010000',
  '100100001 000010000',
  '111100001 000010000',
  '100100110 011111110',
]

/** Canton Road urban taxi. Metres, +X forward, pivot on the road. */
export function createTaxi(): THREE.Group {
  const car = new THREE.Group()
  const parts: THREE.BufferGeometry[] = []
  const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })
  const red = 0xe12c32, trim = 0x252634, silver = 0xcbd3d4, white = 0xfff8dd
  const sides = [-1, 1]

  function part(geometry: THREE.BufferGeometry, color: number) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const rgb = new THREE.Color(color)
    const colors = new Float32Array(g.getAttribute('position').count * 3)
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i)
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    parts.push(g)
  }
  function box(c: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    part(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c)
  }
  function mark(rows: string[], c: number, x: number, y: number, z: number, pixel: number) {
    rows.forEach((row, j) => {
      for (const run of row.matchAll(/1+/g)) {
        const width = run[0].length
        const dx = run.index + (width - row.length) / 2
        const dy = (rows.length - 1) / 2 - j
        part(new THREE.PlaneGeometry(pixel * width, pixel)
          .rotateY(z < 0 ? Math.PI : 0)
          .translate(x + Math.sign(z) * pixel * dx, y + pixel * dy, z), c)
      }
    })
  }
  function batch(name: string) {
    const mesh = new THREE.Mesh(mergeGeometries(parts.splice(0)), paint)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = true
    car.add(mesh)
    return mesh
  }

  // Two real wheel cutouts, rounded rocker panels and a stepped bonnet.
  const body = new THREE.Shape()
  body.moveTo(-2.22, 0.32)
  for (const s of sides) {
    const x = s * 1.38
    body.lineTo(x - 0.39, 0.25)
    body.absarc(x, 0.32, 0.39, Math.PI, 0, true)
    body.lineTo(x + 0.39, 0.25)
  }
  body.lineTo(2.22, 0.32).lineTo(2.22, 0.78).lineTo(1.28, 0.92)
    .lineTo(-1.36, 0.94).lineTo(-2.22, 0.89).closePath()
  const shell = new THREE.ExtrudeGeometry(body, {
    depth: 1.64, bevelSize: 0.035, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 6,
  })
  part(shell.translate(0, 0, -0.82), red)
  box(trim, 0, 0.33, 0, 4.3, 0.27, 1.32)

  // Narrow the greenhouse towards the roof. All pillars share its taper.
  function cabin(c: number, x0: number, x1: number, top0: number, top1: number, half: number, solid = false) {
    const shape = new THREE.Shape()
    shape.moveTo(x0, 0.95).lineTo(x1, 0.95).lineTo(top1, 1.49).lineTo(top0, 1.49)
    const depth = solid ? 2 * half : 0.07
    for (const z of solid ? [-half] : [-half, half - depth]) {
      const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
      const p = g.translate(0, 0, z).getAttribute('position')
      for (let i = 0; i < p.count; i++) {
        p.setZ(i, p.getZ(i) * (1 - (p.getY(i) - 0.95) * 0.25))
      }
      g.computeVertexNormals()
      part(g, c)
    }
  }
  cabin(0x244156, -1.39, 1.24, -0.91, 0.59, 0.805, true)
  cabin(silver, -1.46, -1.21, -0.97, -0.83, 0.82)
  cabin(trim, -0.23, -0.14, -0.25, -0.16, 0.813)
  cabin(silver, 1.12, 1.28, 0.53, 0.64, 0.82)
  cabin(0x507687, 0.58, 0.72, 0.08, 0.22, 0.81)
  box(silver, -0.16, 1.51, 0, 1.59, 0.068, 1.44)
  box(trim, -0.1, 1.56, 0, 0.65, 0.04, 0.34)
  box(white, -0.1, 1.68, 0, 0.61, 0.21, 0.31)
  for (const s of sides) {
    mark(taxi, 0xb31524, -0.1, 1.68, s * 0.16, 0.025)
    mark(door, white, -0.63, 0.734, s * 0.866, 0.018)
    mark(taxi, white, -0.63, 0.588, s * 0.866, 0.018)
    box(trim, 0, 0.484, s * 0.86, 1.98, 0.07, 0.03)
    box(0x922132, 0, 0.286, s * 0.856, 1.99, 0.055, 0.02)
    box(silver, -0.11, 0.922, s * 0.86, 2.81, 0.028, 0.025)
    box(trim, -0.18, 0.683, s * 0.86, 0.018, 0.448, 0.01)
    for (const x of [-0.93, 0.03]) box(silver, x, 0.824, s * 0.873, 0.16, 0.04, 0.03)
    box(trim, 1.02, 1.025, s * 0.838, 0.06, 0.06, 0.2)
    box(trim, 1.02, 1.09, s * 0.98, 0.17, 0.13, 0.15)
    box(trim, s * 2.215, 0.452, 0, 0.21, 0.17, 1.765)
    box(silver, s * 2.28, 0.545, 0, 0.07, 0.028, 1.73)
    box(s > 0 ? white : 0xffb424, s * 2.326, 0.45, 0, 0.02, 0.14, 0.45)
    box(white, 2.26, 0.69, s * 0.58, 0.04, 0.17, 0.37)
    box(0xff942a, 2.16, 0.69, s * 0.803, 0.21, 0.146, 0.116)
    box(0xa11127, -2.2, 0.718, s * 0.66, 0.15, 0.205, 0.4)
    box(0xff9a33, -2.21, 0.767, s * 0.72, 0.15, 0.08, 0.29)
  }
  box(trim, 2.26, 0.69, 0, 0.04, 0.213, 0.8)
  for (let j = 0; j < 4; j++) box(silver, 2.286, 0.61 + 0.05 * j, 0, 0.02, 0.02, 0.79)
  batch('Taxi-urban')

  // Each axle can roll around its own Z pivot by -distance / 0.32 radians.
  for (const s of sides) {
    function disc(c: number, r: number, z: number, d: number) {
      part(new THREE.CylinderGeometry(r, r, d, 20).rotateX(Math.PI / 2).translate(0, 0, z * s), c)
    }
    disc(0x171922, 0.32, 0.757, 0.226)
    disc(silver, 0.198, 0.87, 0.023)
    disc(0x434957, 0.163, 0.886, 0.012)
    disc(silver, 0.084, 0.896, 0.018)
    for (let i = 0; i < 6; i++) {
      part(new THREE.BoxGeometry(0.053, 0.11, 0.018)
        .translate(0, 0.12, s * 0.896).rotateZ(i * Math.PI / 3), silver)
    }
  }
  const rear = batch('rearAxle')
  rear.position.set(-1.38, 0.32, 0)
  const front = rear.clone()
  front.name = 'frontAxle'
  front.position.x = 1.38
  car.add(front)
  return car
}
