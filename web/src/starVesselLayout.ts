// Local metres. Keep +X towards Central even on the return sailing. Both
// entrances open into the same transverse lobby on their respective decks.
export type FerrySide = -1 | 1
export type FerryDeck = 'upper' | 'lower'
export const starDeck = { lower: .90, upper: 3.60 }
export const starHalfLength = 18.15, starBeam = 8.60
export const starBoard = (side: FerrySide, deck: FerryDeck = 'upper') =>
  ({ x: 0, y: starDeck[deck], z: side * starBeam / 2 })

export const starRows = [-11.6,-10.4,-9.2,-7.5,-6,-4.5,-3,3,4.5,6,7.5,9.2,10.4,11.6]
export const starSeats = [-6,6].flatMap(x => [-3.10,3.10].map(z=>({ x,z })))
export const starSeatHeight = .46

// The last, short movement from the footwell onto the seat is a sit action.
// Reverse by the same footwell, before changing the bench backs' direction.
export function starSeatPath(index:number,direction:FerrySide,deck:FerryDeck='upper') {
  const {x,z}=starSeats[index], y=starDeck[deck], step=x+direction*.76
  return [{x:0,y,z:0},{x:step,y,z:0},{x:step,y,z},{x,y:y+starSeatHeight,z}]
}

// Radius allowance is included for a walking sprite. Pass a side only after
// that deck has a fully deployed gangway. The far edge belongs to the pier.
export function starWalkable(x:number,z:number,boarding:FerrySide|0=0) {
  const u=Math.abs(x), v=Math.abs(z)
  return (u<=11.6 && v<=.65) ||
    (u<=1.15 && (v<=3.8 || (boarding*z>0 && v<=starBeam/2))) ||
    (Math.abs(Math.abs(u-6)-.76)<=.12 && v<=3.22)
}
