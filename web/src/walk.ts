import {beyondGate,lakeOpen} from './airLakeAccess.ts'
import {tstWalkable} from './starTstLayout.ts'
import {centralWalkable} from './starCentralLayout.ts'
import {islandWalkable} from './tramIsland.ts'
import {westIndoorWalk} from './westWalkLayout.ts'
import {nextWalkable} from './islandNetwork.ts'
import {austinWalkable} from './austinLayout.ts'
import {kowloonWalkable} from './kowloonDriveLayout.ts'
import {atNathan,inRoad} from './cityLayout.ts'
import { westWalkable } from './westLayout.ts'
import { jordanWalkable } from './jordanLayout.ts'
import { harbourWalkable, subWalkable } from './harbourLayout.ts'
import { obstacles as avenueObstacles } from './avenueLayout.ts'
import street from '../../data/blocks/tst-canton-demo/layout.json' with { type: 'json' }
import traffic from '../../data/blocks/tst-canton-demo/transport-v1/design-instances.json' with { type: 'json' }

// Unity design coordinates are left-handed. In the web view east points away from the camera.
export const route = street.route.map(({ x, y, z }) => ({ x, y, z: -z }))
export const half = street.designLengthM / 2
export const ground = route[0].y
export const junction = route[3].x
export const end = route[3].z - 1
export const stop = { x: traffic.stop.position[0], z: -traffic.stop.position[2] }
export const trafficLanes = {
  bus: -traffic.bus.position[2], taxi: -traffic.urbanTaxis[0].position[2],
}
export const bounds = { north: -171, south: 224 }
export const trees = [-28, -18.4, -8.2, 14.48, 22.3, 37.85]
export const planters = [-21, -3, 7.31, 10.18, 18.62, 30.7]
export const crates = [1, 6.3, -24]
export const bin = { x: 7.6, z: -1.05 }
export const sign = { x: 19.6, z: -0.47 }

// A single level. Bounds and prop footprints include a 0.29 m clearance at the feet.
export const obstacles = [
  ...avenueObstacles,
  ...trees.map(x => [x, -0.96, 0.89, 0.81]),
  ...planters.map(x => [x, -5.16, 0.61, 0.58]),
  ...crates.map(x => [x, -4.92, 1, 0.67]),
  [bin.x, bin.z, 0.59, 0.59], [stop.x, stop.z, 0.57, 0.52], [sign.x, sign.z, 0.42, 0.42],
]
export function walkable(x: number, z: number, y = ground) {
  if(tstWalkable(x,z,y)||centralWalkable(x,z,y))return true
  if(islandWalkable(x,z,y)||westIndoorWalk(x,z,y)||nextWalkable(x,z,y))return true
  if(austinWalkable(x,z,y))return true
  if (y < 0) return subWalkable(x,z)
  if (y>.3) return kowloonWalkable(x,z,y)
  if (kowloonWalkable(x,z,y)||atNathan(x,z) || westWalkable(x,z) || jordanWalkable(x,z) || harbourWalkable(x,z)) return true
  const sidewalk = x >= bounds.north && x <= bounds.south && (
    (z >= -5.52 && z <= -0.52) || (z >= 12.32 && z <= 17.02))
  const pekingStreet = Math.abs(x - 141) <= 3.18 && z >= -23.52 && z <= -4
  const sideStreet = Math.abs(x - junction) <= 2.61 && z >= -19.51 && z <= -4
  return (sidewalk || pekingStreet || sideStreet) &&
    !obstacles.some(([cx, cz, w, d]) => Math.abs(x - cx) < w && Math.abs(z - cz) < d)
}

export type Facing = 'front' | 'back' | 'left' | 'right'
export function spawn() {
  return { x: -5, y: ground, z: route[1].z, facing: 'front' as Facing, distance: 0, moving: false }
}

export function walk(p: ReturnType<typeof spawn>, dx: number, dz: number, fast: boolean, dt: number, hour=12) {
  const length = Math.hypot(dx, dz)
  p.moving = false
  if (!length) return
  p.facing = Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 'right' : 'left') : (dz > 0 ? 'front' : 'back')
  const distance = (fast ? 4 : 2.2) * dt
  const steps = Math.ceil(distance / 0.08)
  const k = distance / (steps * length)
  for (let i = 0; i < steps; i++) {
    const { x, z } = p
    const outside=!lakeOpen(hour)&&!beyondGate(x,z)
    if ((p.y<0||!inRoad(x+dx*k,z)) && walkable(x + dx * k, z,p.y) && !(outside&&beyondGate(x+dx*k,z))) p.x += dx * k
    if ((p.y<0||!inRoad(p.x,z+dz*k)) && walkable(p.x, z + dz * k,p.y) && !(outside&&beyondGate(p.x,z+dz*k))) p.z += dz * k
    const travel = Math.hypot(p.x - x, p.z - z)
    p.moving ||= travel > 0
    p.distance += travel
  }
}

export function delivery(t: number) {
  const phase = t % 14
  const carrying = phase >= 1 && phase < 7
  const progress = Math.min(1, Math.max(0, (phase % 7 - 1) / 5))
  const x = crates[0] + (crates[1] - crates[0]) * (phase < 7 ? progress : 1 - progress)
  const moving = (phase > 1 && phase < 6) || (phase > 8 && phase < 13)
  return { x, carrying, moving, right: phase < 8 }
}

// Keep all wraps beyond even the wide comparison view.
export const vehicleX = (initial: number, speed: number, t: number) =>
  ((initial + speed * t + 80) % 160) - 80
