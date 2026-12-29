// Station-local metres. The hall sits above both playable platforms.
// The landing at the bottom is the cut to the train scene, as at other stops.
export const stairLip = -1.68, stairPitch = .391, stairWidth = 1.68
export const mkkStairX = (platform:number) => 15 + (platform===3 ? .5 : -.5)*stairWidth
export const mkkStairHeight = (z:number) => Math.min(0,z-stairLip)*stairPitch
