import { shoreRoad } from './expoTraffic.ts'
import { local } from './road.ts'

// Distances along the compressed carriageway. A positive setback puts the
// public face on the inland side. Omit the crossings and the Tamar ramps.
const types={
  court:[18,5], wing:[33,9], border:[17,3], terrace:[15,4], shade:[14,5], trees:[10,3], garden:[14,4],
}
function frontage(kind:keyof typeof types,metres:number,setback:number){
  const {yaw,x,z}=shoreRoad.at(metres), [width,depth]=types[kind]
  return {kind,metres,width,depth,yaw,...local({yaw,x,z},0,-setback)}
}
export const harbourSections=[
  // Between Marsh Road and Tonnochy Road. The northern Lockhart
  // shopfronts face away from H2, leaving their service courts visible.
  frontage('court',259,16),
  frontage('court',278,16),
  frontage('court',297,16),
  frontage('trees',488,12),
  frontage('garden',620,14),
  frontage('wing',758,23),
  frontage('trees',738,13),
  frontage('border',732,17),
  frontage('border',775,26),
  frontage('trees',755,14),
  frontage('trees',782,13),
  frontage('terrace',772,13),
  frontage('trees',815,11),
  frontage('trees',862,13),
  frontage('trees',882,10),
  frontage('garden',952,11),
  frontage('trees',966,13),
  frontage('terrace',982,12),
  frontage('garden',1000,13),
  frontage('trees',1016,13),
  frontage('garden',1031,11),
  frontage('garden',1076,11),
  frontage('trees',1289,13),
  frontage('border',1292,24),
  frontage('border',1348,25),
  frontage('border',1377,24),
  frontage('shade',1302,15),
  frontage('trees',1329,10.2),
  frontage('shade',1344,14),
  frontage('trees',1358,13),
  frontage('shade',1375,13),
  frontage('trees',1390,12),
  frontage('border',1482,22),
  frontage('border',1514,24),
  frontage('trees',1469,11),
  frontage('garden',1485,13),
  frontage('trees',1499,11),
  frontage('shade',1520,15),
  frontage('trees',1536,13),
]
