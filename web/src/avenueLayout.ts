import { crossings, kmbPeking, peking, xiqu } from './transit.ts'

// Ground footprints. All dimensions already include 0.30 m of space for the player.
// The Z rows identify the fittings in avenue.ts, so the same placements drive the meshes and the walk test.
export const obstacles: number[][] = []
function row(xs: number[], z: number, halfWidth: number, halfDepth: number) {
  for (const x of xs) obstacles.push([x, z, halfWidth, halfDepth])
}

// Tree grates, lamps, flower tubs. The existing eastern v2 frontage retains its own planting.
row([-172, -161, -149, -126, -111, -97, -84, -72, -38, 50, 62, 83, 99, 115, 127, 146.6, 181, 193, 204], -0.94, 0.86, 0.77)
row([-170, -155, -142, -112, -101, -84, -70, -36, -23, -13, 7, 19, 30, 49, 63, 76, 98, 111, 127, 141, 158, 180, 196], 12.74, 0.86, 0.75)
row([-166.6, -142.3, -115, -91.7, -68, -35.8, 54.6, 78, 101.4, 123.5, 153.5, 178, 201.5], -0.08, 0.45, 0.45)
row([-174.5, -147, -113.6, -90.9, -67, -40, -16, 10.8, 33.2, 58, 81.2, 102, 125, 145, 164, 187, 205], 11.88, 0.45, 0.45)
row([-174, -122, -115.5, -95, -78, 60, 79.5, 97, 112, 120, 135.8, 179.5, 188.8], -5.27, 0.81, 0.81)
row([-172, -144, -92, -81, -64, -39, -18, -10, 2.7, 21, 37, 59, 74, 92, 128, 155, 183, 190], 16.83, 0.81, 0.81)

// Each crossing leaves at least 1.6 m clear in either direction. Keep the eastern signal
// on the north side at the -4 crossing to miss the existing litter bin and boarding area.
for (const x of crossings) {
  obstacles.push([x + (x === -4 ? -2.55 : 2.55), -0.54, 0.57, 0.56], [x - 2.55, 12.34, 0.57, 0.56])
}
row([xiqu.x + 1.8, peking.x + 1.8, kmbPeking.x + 1.65], -0.47, 0.76, 0.56)
row([-152], -5.06, 2.83, 0.79) // Victoria Towers shelter, separate from the H2 stop

// One footprint per railing run. Leave the fire station forecourt, the side streets,
// garage mouths, front and middle boarding doors and transverse paths open.
function rail(z: number, runs: number[][]) {
  for (const [a, b] of runs) obstacles.push([(a + b) / 2, z, (b - a) / 2 + 0.39, 0.39])
}
rail(-0.19, [
  [-177, -168], [-165, -158], [-147, -143.5], [-128.5, -118], [-112.3, -103], [-100, -93],
  [-90, -80], [-78, -70], [-58, -51], [-49.5, -46.4], [-40.4, -36.8],
  [36.6, 43], [45, 52.7], [56, 65], [66, 76.6], [79.8, 87.8], [94, 100.2], [103, 111],
  [113.5, 121.5], [125.3, 135.6], [154, 155.4], [177, 177.5], [180, 188], [191, 199], [203, 206.5],
])
rail(11.99, [
  [-173, -166], [-163, -154], [-152, -149], [-144.5, -142], [-112, -110], [-107, -98],
  [-94, -92], [-89, -81], [-79, -69], [-65, -57], [-55, -48], [-41.6, -40.9],
  [-38.7, -31], [-29, -18], [-14, -8], [-1.4, 8.7], [12.5, 20.9], [27.5, 31.8],
  [34.7, 45], [47, 56.6], [59.4, 67.8], [70.5, 80], [82.6, 91], [93.5, 100.8],
  [109, 116], [126.5, 134], [136, 143.2], [152.5, 162.5], [175, 183], [184, 185.7],
  [188.5, 197.6], [203.4, 204],
])
