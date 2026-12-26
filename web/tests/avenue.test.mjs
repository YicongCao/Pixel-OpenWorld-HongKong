import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { Box3, Matrix4, Raycaster, Scene, Texture, Triangle, Vector3 } from 'three'
import { bounds, ground, obstacles, walkable } from '../src/walk.ts'
import {
  berth, coach, crossings, dock, frontDoor, gateway, kmbPeking, local, localBus,
  middleDoor, peking, pull, tour, xiqu,
} from '../src/transit.ts'
import { createBus } from '../src/bus.ts'
import { createKmb } from '../src/kmb.ts'

// Build through the same entry points as the game. Only image loading and canvas pixels
// are stubbed. Keep the real matrices, materials, road paint, foliage cards and bridges.
async function build() {
  const hooks = registerHooks({
    resolve(id, context, next) {
      return next(/^\.\/\w+$/.test(id) ? id + '.ts' : id, context)
    },
    load(url, context, next) {
      if (url.endsWith('.png')) return { shortCircuit: true, format: 'module', source: "export default ''" }
      return next(url, context)
    },
  })
  const document = Object.getOwnPropertyDescriptor(globalThis, 'document')
  try {
    const pen = new Proxy({}, { get: () => () => pen })
    globalThis.document ??= { createElement: () => ({ getContext: () => pen }) }
    const art = new Proxy({}, { get: () => new Texture() })
    const { street } = await import('../src/street.ts')
    const { buildings } = await import('../src/shops.ts')
    const scene = new Scene()
    const signal = street(scene, art) // Includes avenue(scene, art) exactly once.
    buildings(scene, art)
    scene.updateMatrixWorld(true)
    return { scene, signal }
  } finally {
    hooks.deregister()
    if (document) Object.defineProperty(globalThis, 'document', document)
    else delete globalThis.document
  }
}

const { scene, signal } = await build()
const pieces = []
scene.traverse(mesh => {
  if (!mesh.isMesh) return
  const geometry = mesh.geometry
  geometry.computeBoundingBox()
  for (let i = 0; i < (mesh.isInstancedMesh ? mesh.count : 1); i++) {
    const transform = new Matrix4()
    if (mesh.isInstancedMesh) mesh.getMatrixAt(i, transform)
    transform.premultiply(mesh.matrixWorld)
    const name = mesh.parent.name + ' / ' + geometry.type + ' #' + i
    assert(transform.elements.every(Number.isFinite) && transform.determinant() > 0, name)
    const box = geometry.boundingBox.clone().applyMatrix4(transform)
    // Horizontal contact shadows are not physical. Do not skip transparent vertical panes.
    if (!mesh.material.depthWrite && box.max.y - box.min.y < 1e-5) continue
    pieces.push({ name, geometry, transform, box, group: mesh.parent })
  }
})

function clear(label, x0, x1, z0, z1, y0 = ground + 0.01, y1 = ground + 1.93) {
  const path = new Box3(new Vector3(x0, y0, z0), new Vector3(x1, y1, z1))
  const triangle = new Triangle()
  const hits = []
  for (const { name, geometry, transform, box } of pieces) {
    if (!path.intersectsBox(box)) continue
    // Resolve oblique frames and tree foliage with world triangles, not just the coarse box.
    const pos = geometry.attributes.position, index = geometry.index
    for (let j = 0; j < (index?.count ?? pos.count); j += 3) {
      triangle.setFromAttributeAndIndices(pos, ...[j, j + 1, j + 2].map(k => index?.getX(k) ?? k))
      for (const v of [triangle.a, triangle.b, triangle.c]) v.applyMatrix4(transform)
      if (path.intersectsTriangle(triangle)) {
        const region = [...box.min, ...box.max].map(x => x.toFixed(2)).join(', ')
        hits.push(name + ' [' + region + ']')
        break
      }
    }
  }
  assert.equal(hits.length, 0, label + ' obstructed by ' + hits.slice(0, 10).join(' / '))
}

// The movement model stores footprints already inflated for the player's body.
// Test the whole strip as well as the public walk query at its limits.
function traversable(label, x0, x1, z0, z1) {
  for (const [x, z, w, d] of obstacles) {
    assert(x + w <= x0 || x - w >= x1 || z + d <= z0 || z - d >= z1, label + ' footprint at ' + [x, z])
  }
  for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [z0, (z0 + z1) / 2, z1]) {
    assert(walkable(x, z), label + ' unreachable at ' + [x, z])
  }
}

test('both continuous pavement activity strips are open', () => {
  for (const [z0, z1] of [[-4.15, -1.85], [13.5, 15.6]]) {
    const label = z0 < 0 ? 'Eastern pavement' : 'Western pavement'
    traversable(label, bounds.north, bounds.south, z0, z1)
    clear(label, bounds.north, bounds.south, z0 - 0.29, z1 + 0.29)
  }
})

test('four crossings have clear approaches, through paths and independent signal faces', () => {
  assert.equal(new Set(crossings).size, 4)
  const faces = crossings.map(x => {
    const label = 'Crossing ' + x
    traversable(label, x - 1.6, x + 1.6, -2.6, -0.52)
    traversable(label, x - 1.6, x + 1.6, 12.32, 14.6)
    clear(label, x - 1.6, x + 1.6, -2.6, 14.6)
    clear(label + ' road', x - 1.6, x + 1.6, 0.38, 11.42, 0.05, 1.93)
    const group = scene.getObjectByName('Avenue · Crossing ' + x)
    assert(group, label)
    const panels = group.children.filter(m => m.material.map)
    assert.equal(panels.length, 2, label + ' signal types')
    assert(panels.every(m => m.count === 2), label + ' needs both sides')
    return panels.map(m => [m.material, m.material.map])
  })
  for (const active of [...crossings, undefined]) {
    signal(active)
    for (const [i, pair] of faces.entries()) for (const [face, initial] of pair) {
      assert.equal(face.map !== initial, active === crossings[i], 'Unexpected signal at X=' + crossings[i])
    }
  }
})

const buses = [createBus(), createKmb()]
const vehicles = buses.map(bus => new Box3().setFromObject(bus, true))
const roof = Math.max(...vehicles.map(b => b.max.y))
const body = vehicles[0].clone().union(vehicles[1])
for (const stop of [xiqu, gateway, peking, kmbPeking]) {
  test(stop.id + ' keeps both door landings and the docked bus clear', () => {
    const pose = berth(stop)
    for (const offset of [frontDoor, middleDoor]) {
      const { x, z } = local(pose, offset, -dock)
      const label = stop.en + (offset === frontDoor ? ' front door' : ' middle door')
      traversable(label, x - 0.49, x + 0.49, z - 2.1, z - 0.52)
      clear(label, x - 0.78, x + 0.78, z - 2.1, z + 0.25, ground + 0.01, 2.28)
    }
    clear(stop.id, pose.x + body.min.x, pose.x + body.max.x,
      pose.z + body.min.z, pose.z + body.max.z, ground + 0.01, roof + 0.02)
  })
}

test('approach and departure points rotate with a stop and stay within 33 metres', () => {
  for (const dir of [-1, 1]) {
    const rotated = { ...peking, x: -42, z: 35, yaw: 1.16 }
    const pose = berth(rotated)
    const path = pull(rotated, dir)
    assert(path.length > 1)
    if (dir < 0) path.reverse()
    let last = 0
    for (const point of path) {
      const x = point.x - pose.x, z = point.z - pose.z
      const along = dir * (x * Math.cos(pose.yaw) - z * Math.sin(pose.yaw))
      const lateral = x * Math.sin(pose.yaw) + z * Math.cos(pose.yaw)
      assert(along > last && along <= 33.00001)
      assert(lateral >= -1e-6 && lateral <= 1.50001)
      if (!last) assert(along >= 6 && Math.abs(lateral) < 1e-6)
      last = along
    }
  }
})

// Sweep both vehicles through their actual poses, including the lateral swing as
// they turn into a stop. A single full-height box with both mirror tips included
// would put the mirrors at ground level and report spurious hits on lamp bases.
for (const [i, route] of [tour, localBus].entries()) {
  test(route.code + ' body and wing mirror clear the street through every stop', t => {
    const shell = vehicles[i].clone(), mirror = new Box3()
    shell.min.y = ground + 0.01 // kerb, pavement and road markings below this level
    shell.min.z = -1.27
    const side = buses[i].getObjectByName('Kerbside')
    const positions = side.geometry.attributes.position
    const vertex = new Vector3()
    for (let j = 0; j < positions.count; j++) {
      vertex.fromBufferAttribute(positions, j).applyMatrix4(side.matrixWorld)
      if (vertex.z < shell.min.z) mirror.expandByPoint(vertex)
    }
    assert.equal(mirror.min.z, vehicles[i].min.z)
    mirror.max.z = shell.min.z
    const boxes = [shell, mirror], swept = [new Box3(), new Box3()]
    const matrix = new Matrix4(), tmp = new Box3()
    for (let time = 0; time < route.duration; time += 0.01) {
      const { x, yaw, z } = coach(route, time)
      if (x>218 || x<bounds.north-3 || z<0 || z>5) continue // Canton segment, before the turn
      matrix.makeRotationY(yaw).setPosition(x, 0, z)
      for (let j = 0; j < 2; j++) swept[j].union(tmp.copy(boxes[j]).applyMatrix4(matrix))
    }
    for (const [j, { min, max }] of swept.entries()) {
      const label = route.code + (j ? ' mirror' : ' body')
      assert(min.z > 0, label + ' crosses the kerb at Z=' + min.z)
      clear(label, min.x, max.x, min.z, max.z, min.y, max.y)
      t.diagnostic(label + ' closest Z=' + min.z.toFixed(3))
    }
  })
}

test('the double-deck lane runs below three separate bridge spans', t => {
  assert(roof > 4 && roof < 6)
  clear('Southbound bus lane', bounds.north, bounds.south, 3 + body.min.z, 3 + body.max.z, 0.05, roof + 0.02)
  const bridges = scene.children.filter(group => group.name.startsWith('Bridge ·'))
  assert.equal(bridges.length, 3)
  for (const span of bridges) {
    const up = new Raycaster(new Vector3(span.position.x, 0, 5.75), new Vector3(0, 1, 0))
    const underside = up.intersectObject(span, true)[0]?.distance
    const deck = pieces.filter(p => p.group === span && p.box.max.z > 0 && p.box.min.z < 11.8)
    const lowest = Math.min(...deck.map(p => p.box.min.y))
    assert(deck.length && underside >= 6 && lowest >= 6, span.name + ' missing or underside too low at ' + lowest)
    t.diagnostic(span.name + ' lowest Y=' + lowest.toFixed(3) + ', bus roof Y=' + roof.toFixed(3))
  }
})
