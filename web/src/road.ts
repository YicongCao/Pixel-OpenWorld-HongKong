export type Point = { x: number, z: number }
export type Pose = Point & { yaw: number }
export type Station = Pose & { id: string, name: string, en: string }
export const clamp = (t: number) => Math.max(0, Math.min(1, t))
export const gap = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.z - a.z)
export function local(p: Pose, x: number, z: number): Point {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw)
  return { x: p.x + c*x + s*z, z: p.z - s*x + c*z }
}

export const frontDoor = 4.99
export const middleDoor = 0.64
export const dock = 1.5
export const doorTime = 0.65
export const dwell = 14.5
export const cruise = 7.65
export const berth = (p: Station) => ({ ...local(p, -frontDoor, dock), yaw: p.yaw })
export const waitPoint = (p: Station) => local(p, 0, -1.8)

// Ease away from the kerb slowly: the front mirror on approach and the rear
// corner on departure sweep inward as the body yaws. Distances are measured
// from the docked centre in each stop's local axes, including on bends.
export function pull(p: Station, dir: -1 | 1) {
  const pts = [[7,0],[10,0.021],[13,0.058],[16,0.129],[19,0.238],
    [22,0.428],[25,0.726],[28,1.115],[31,1.43],[33,1.5]]
    .map(([distance, z]) => local(p, dir * distance - frontDoor, dock + z))
  return dir === 1 ? pts : pts.reverse()
}
