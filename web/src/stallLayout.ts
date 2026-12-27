// Tung Choi Street, east row. Local +Z faces the central shopping aisle.
// The worker and render model share the top of each handle, in world units.
export const stallOrigin = { x: -929.946, z: -245.908 }
export const stallHooks = [-1.095, -.365, .365, 1.095].map(offset => ({
  x: stallOrigin.x + offset, y: 2.085, z: stallOrigin.z + .322,
}))
