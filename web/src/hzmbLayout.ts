import { flyoverAt } from './flyoverLayout.ts'
import { clamp, local, type Point, type Pose } from './road.ts'

// Positive U follows the A21 from the bus bay towards the passenger hall.
// V points right on approach. Heights are staged around the bay surface.
export const portOrigin=flyoverAt(1260.8)
const c=Math.cos(portOrigin.yaw),s=Math.sin(portOrigin.yaw)
export function portLocal(p:Point) {
  const x=p.x-portOrigin.x,z=p.z-portOrigin.z
  return {x:x*c-z*s,z:x*s+z*c}
}
export function portGlobal(x:number,z:number){
  return local(portOrigin,x,z)
}

export const upper=7.83
export const roof={start:27.11,end:170.19,left:-47.37,right:38.26,rows:8}
export const pitch=(roof.right-roof.left)/roof.rows
export const columnRows=Array.from({length:5},(_,i)=>-4.51+(i-2)*18.897)
export const columnLines=[44.97,57.25,70.77,84.32,97.83,111.37,124.91,138.46,151.99,165.51]
export function canopyLevel(u:number,v:number){
  // A broad continuous wave in the direction of travel, with separate
  // vaulted metal skins and slotted skylights across the short span.
  const phase=(u-roof.start)/(roof.end-roof.start)
  const main=1.304*(1-Math.cos(phase*8*Math.PI))
  const barrel=Math.abs(Math.sin(Math.PI*(v-roof.left)/pitch))
  return 14.39+main+.89*barrel
}

export type UV=[number,number]
// Across the median we shorten the remote return rather than superpose the
// two elevated approach loops on the compressed Shun Wui Road ramp.
export const dropoffLine:UV[]=[
  [-32,-70.28],[-27.02,-70.01],[12.18,-69.98],
  [19.61,-69.13],[25.14,-66.89],[29.8,-62.41],[32.44,-57.88],[33.51,-51.71],
  [33.51,-47.41],[33.51,38.27],[33.44,43.26],[32.14,48.93],[29.11,52.31],
  [25.67,54.21],[19.29,55.34],[-17.7,54.95],[-36.26,56.21],[-47.846,57.352],
  [-53.818,56.368],[-58.888,52.896],[-62.357,47.965],[-63.766,40.651],[-63.682,-51.944],
  [-62.918,-58.552],[-60.051,-64.07],[-55.643,-68.022],[-50.178,-70.38],[-44.217,-70.824],[-32,-70.28],
]
export const linkLine:UV[]=[
  [-241,-267],[-214,-219],[-192,-188.7],[-176,-171.3],[-154,-153.2],[-137,-141.6],
  [-118,-133.2],[-98.63,-127.37],[-78.16,-123.88],[-63.63,-122.73],[-31,-122.49],
  [75.59,-122.04],[169,-121.79],
]

export function path2(knots:UV[]){
  let total=0
  const legs=knots.slice(1).map(([x,z],i)=>{
    const [a,b]=knots[i]
    const length=Math.hypot(x-a,z-b),start=total
    total+=length
    return {a,b,x,z,start,length,end:total,yaw:Math.atan2(b-z,x-a)}
  })
  function sample(distance:number,v=0):Pose{
    const i=legs.findIndex(l=>distance<=l.end)
    const {x,z,a,b,start,length,yaw}=legs[i<0?legs.length-1:i]
    const f=(distance-start)/length
    return {x:a+(x-a)*f+v*Math.sin(yaw),z:b+(z-b)*f+v*Math.cos(yaw),yaw}
  }
  const at=(distance:number,v=0):Pose=>{
    const a=sample(distance-2.4),p=sample(distance),b=sample(distance+2.4)
    const yaw=Math.atan2(a.z-b.z,b.x-a.x)
    return {x:.5*p.x+.25*(a.x+b.x)+v*Math.sin(yaw),z:.5*p.z+.25*(a.z+b.z)+v*Math.cos(yaw),yaw}
  }
  return {total,at}
}

export const dropoff=path2(dropoffLine),link=path2(linkLine)
// The A21 approaches on the level below. Keep the soffit of the crossing
// above the upper deck of a coach even across the full diagonal sweep.
export const routeGrade=(u:number)=>3.32*clamp((164-u)/120)+9.16*clamp((-u-4)/115)

export function trafficTime(time:number,period:number) {
  return ((time%period)+period)%period
}


// Clipped at the airport seam. OSM 4956511, 1190402964, 1057052244 and 1190402967.
export const portShore:UV[]=[
  [-258.87,-269.96],[-219.65,-193.92],[-200.78,-163.56],[-181.01,-138.63],[-174.28,-126.02],
  [-162.44,-97.85],[-156.63,-67.79],[-157.16,16.28],[-164.73,79.87],[-179.16,144.92],
  [-193.34,190.53],[-197.49,211.06],[-200.26,362.69],[-192.31,394.14],[-186.76,403.5],
  [-170.36,424.55],[-145.06,440.87],[-120.16,451.54],[216.84,455.32],[269.91,455.1],
  [318.19,451.49],[417.66,432.79],[476.94,415.28],[492.9,403.11],[500.42,386.22],
  [500.47,367.42],[496.36,353.46],[491.57,345.36],[471.83,331.6],[459.66,328.32],
  [443.02,331.39],[435.36,334.84],[375.04,350.93],[348.29,352.65],[334.71,346.46],
  [326.08,334.52],[323.62,324.85],[323.7,-87.06],[317.28,-104.49],[309.48,-118.18],
  [283.25,-140.07],[253.54,-150.59],[76.55,-148.81],[53.98,-150.49],[43.51,-149.01],
  [-23.04,-150.64],[-76.14,-149.99],[-88.53,-153.46],[-108.62,-164.94],[-115.29,-163.95],
  [-119.3,-161.25],[-139.41,-185.49],[-183.52,-269.96],
]
