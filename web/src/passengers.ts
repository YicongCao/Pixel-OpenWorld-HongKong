import { inShot } from './shoulder'
import * as T from 'three'
import { actor } from './actor'
import { type Art, Module } from './art'
import { ground } from './walk'
import { berth, clamp, dock, frontDoor, local, localBus, middleDoor, tour,
  afterRun, lines, services, stopUse, type Line, type Pose, type Service, type Vehicle } from './transit'

type Person = ReturnType<typeof actor>
type Key = [second: number, x: number, z: number, y: number]
const mix = T.MathUtils.lerp
const front = frontDoor, exit = middleDoor, floor = 0.36, cushion = 0.81

// Coordinates are relative to a stopped coach, including the pavement. Each
// stop keeps its own heading, even when the coach has already pulled away.
function journey(second: boolean, period: number, entry:number, exitLength:number, from?:string, to?:string) {
  const x = second ? -0.61 : -1.66, z = second ? -0.832 : 0.832
  const board = second ? 1.57 : 0.79
  const terminal = 'td:BUS:stop:12351'
  const aisle = front + .69
  const wait = second ? 4.65 : 3.49
  const approach = -period + (second ? 24 : -29)
  // The resort terminus has separate arrival and departure islands. Walk
  // through the canopy centre and turn into the front-door railing gap.
  // Leave the centre of the gap free for the waiting player.
  const enter: Key[] = from === terminal ? [
    [approach-(entry+.69)/1.46,front-entry,-dock-4.65,ground],
    [approach,aisle,-dock-4.65,ground],[approach+.8,aisle,-dock-wait,ground],
    [board-(wait-1.14)/1.48,aisle,-dock-wait,ground],
  ] : second ? [
    [-period+24-(entry-2.06)/1.46, front-entry, -dock-2.4, ground], [-period+24, front-2.06, -dock-2.4, ground],
    [-period+25, front-2.06, -dock-1.18, ground], [0.95, front-2.06, -dock-1.18, ground],
  ] : [
    // This traveller waited for the previous bus, then took the first spot.
    [-period-29-(entry-3.07)/1.42, front-entry, -dock-2.4, ground], [-period-29, front-3.07, -dock-2.4, ground],
    [-period-28, front-3.07, -dock-1.26, ground], [-period+1.08, front-3.07, -dock-1.26, ground],
    [-period+2.52, front-1.08, -dock-1.14, ground],
  ]
  enter.push([board, from === terminal ? aisle : front-1.08, -dock-1.14, ground],
    [board+0.67, front, -dock-0.56, ground], [board+1.08, front, -1.22, floor],
    [board+1.74, front, 0, floor], [6.25, x+0.39, 0, floor],
    [6.77, x+0.39, z, floor], [7.15, x, z, cushion])

  // Stand up while slowing, wait on the lower deck until both doors are open.
  // The passenger nearest the door walks out first.
  const start = second ? 0.69 : 1.55
  // On the opposite island the MTR link leads towards the front of the
  // coach. At Inspiration Lake leave ahead of the bench and turn along
  // the covered pavement before it narrows towards the car park.
  const dir = to === terminal ? 1 : -1
  const lake = to === 'td:BUS:stop:12356'
  const depth = lake ? 2.37 : 3.1
  const length = lake ? 7 : exitLength
  const leave: Key[] = [
    [start-1.91, x, z, cushion], [start-1.62, x+0.39, z, floor],
    [start-1.08, x+0.39, 0, floor], [start-0.09, exit, 0, floor], [start, exit, 0, floor],
    [start+0.67, exit, -1.22, floor], [start+1.12, exit, -dock-0.56, ground],
    [start+2.43, exit, -dock-(lake?2.21:2.64), ground], [start+2.96, exit+dir*.71, -dock-depth, ground],
    [start+2.96+(length-.71)/1.44, exit+dir*length, -dock-depth, ground],
  ]
  return { enter, leave, x, z, board }
}

// Sample by service time, not by how many render frames happened. Walking frames
// advance by measured path length and stay still on a wait or a paused clock.
function follow(draw: Person, anchor: Pose, path: Key[], time: number, yaw: number) {
  let dist = 0
  for (let i = 1; i < path.length; i++) {
    const [a, x, z, y] = path[i-1], [b, bx, bz, by] = path[i]
    const length = Math.hypot(bx-x, bz-z, by-y)
    if (time > b) { dist += length; continue }
    const k = clamp((time-a)/(b-a)), depth = mix(z, bz, k)
    const point = local(anchor, mix(x, bx, k), depth)
    const screen = Math.cos(anchor.yaw-yaw)*(bx-x) + Math.sin(anchor.yaw-yaw)*(bz-z)
    const walking = length > 0.001, aboard = depth >= -1.23
    const sit = mix(y, by, k) > 0.58
    draw(point.x, point.z, walking && screen < 0 ? 'left' : 'right',
      dist + k*length, walking && !sit, mix(y, by, k), yaw, sit, depth < -dock-0.3 && draw.mesh.material.opacity > 0.6)
    return aboard
  }
  return false
}

function camera(draw: Person) {
  const m = new Module()
  m.box('#262c38', 0, 0, 0, 0.361, 0.145, 0.08)
  m.box('#dce5dc', 0, 0.061, 0, 0.368, 0.026, 0.09)
  m.box('#28374a', 0.028, 0.093, 0, 0.141, 0.042, 0.072)
  m.pipe('#9cabb0', 0.021, 0, 0.053, 0.159, 0.083, Math.PI/2)
  m.pipe('#172536', 0.021, 0, 0.094, 0.123, 0.027, Math.PI/2)
  m.box('#7bc6db', -0.008, 0.024, 0.113, 0.043, 0.023, 0.01)
  for (const s of [-1, 1]) m.box('#c78d69', s*0.177, -0.036, 0.017, 0.079, 0.072, 0.093)
  return m.finish(draw.mesh, 'Tourist camera', 0.05, 0.077)
}

export function passengers(scene: T.Object3D, art: Art) {
  const group = new T.Group()
  group.name = 'Bus passengers'
  scene.add(group)
  let waiting = 0, riding = 0, cutaways = 0
  function cast(route: Service) {
    const person = (id: number) => {
      const draw = actor(group, art, (id + Number(route === localBus)) % 4, 1.66 + (id * 7 % 13)/100)
      draw.mesh.name = route.code + ' passenger'
      return draw
    }
    const residents = [[-4.4,-0.83], [-1.1,0.83], [3.52,-0.83], [-4.95,0.832]]
      .map(([x,z], i) => ({ x, z, upper: i < 3, draw: person(i) }))
    const lens = route.code.startsWith('H') ? camera(residents[1].draw) : null

    const shared=(s?:string)=>s&&services.filter(l=>lines[l].stops.some(p=>p.id===s)).length>1
    const tracks = route.legs.flatMap((_, i) => {
      if((i && !stopUse(route,i-1).board) || (i<route.stops.length && !stopUse(route,i).alight))return []
      const from = i ? berth(route.stops[i-1]) : null
      const to = i < route.stops.length ? berth(route.stops[i]) : null
      const depart = from ? route.arrivals[i-1] : 0
      const arrival = (to ? route.arrivals[i] : route.duration) - depart
      // Three alternating pairs let the next queue form before today's riders
      // finish walking away. Initial through passengers start at the map edge.
      return Array.from({ length: from ? 6 : 2 }, (_, slot) => {
        const clearance = (stop?:string)=>(route.code==='A21'||route.code.startsWith('R8'))?10:stop==='CTB:003445'||stop==='td:BUS:stop:965'?11:stop==='CTB:001553'?18:stop==='CTB:001589'?20:30
        // A shared pole has one queue lane. Release it between staggered
        // services rather than holding a second group in the same spot.
        const period=shared(route.stops[i-1]?.id)?69:route.duration
        const a=route.stops[i-1]?.id,b=route.stops[i]?.id
        const path = journey(slot%2 === 1, period,clearance(a),clearance(b)-2,a,b)
        const draw = person(3*i + slot)
        // Dither in at the far end of the pavement, retaining depth writes
        // behind the vehicle glass and in front of the other pedestrians.
        draw.mesh.material.alphaHash = true
        draw.mesh.material.alphaTest = 0.025
        const first = from ? path.enter[0][0] : 0
        const end = arrival + (to ? path.leave.at(-1)![0] : 0)
        const cycle = (from ? 3 : 1) * route.duration
        const offset = depart + Math.floor(slot/2) * route.duration
        return { from, to, path, draw, cycle, offset, first, end, arrival }
      })
    })
    return (bus: Vehicle, yaw: number, time: number, hideUpper: string, heroOn: string, cover:number,operating:boolean,seat?:{x:number,z:number}) => {
      const clock = bus.cycle * route.duration + route.legs[bus.index].end + bus.since
      for (const { x,z,upper,draw } of residents) {
        if(!operating||afterRun(bus)){draw.hide();continue}
        riding++
        if (upper && hideUpper === bus.code) { draw.hide(); continue }
        const t=route===tour && upper && x<0 ? cover : 0
        const aisle=Math.min(1,t*8,(1-t)*8)
        const along=mix(x,x<-2?2.7:3.52,clamp((t-.125)/.75))
        const row=z*(1-aisle*.82)
        const atLens=(route.code==='A21'||route.code.startsWith('R8'))&&seat&&Math.abs(along-seat.x+2.52)<.76&&Math.abs(row-seat.z*.34)<.98
        if(upper && seat && (atLens||inShot(seat,along,row))) {
          draw.hide()
          cutaways++
          continue
        }
        const p=local(bus,along,row)
        const y=bus.y+along*Math.sin(bus.pitch)+(upper ? 2.91-.45*aisle : cushion)
        draw(p.x,p.z,'right',t*8,aisle>.5,y,yaw,aisle<.5)
      }
      if (lens) {
        const phase = time % 10.4
        const framing = T.MathUtils.smoothstep(phase, 2.1, 2.68) - T.MathUtils.smoothstep(phase, 4.34, 4.9)
        const lift = framing * (heroOn === bus.code ? clamp(bus.speed/1.3) : 1)
        lens.position.y = -0.048 + 0.31 * lift
        lens.rotation.z = -0.13 * (1-lift)
      }
      for (const { from, to, path, draw, cycle, offset, first, end, arrival } of tracks) {
        const age = T.MathUtils.euclideanModulo(clock-offset-first, cycle) + first
        // The last pair and the first pair use the same seats at a cycle boundary.
        // Subtracting two service offsets can leave the old pair a few ulps short of end.
        const epsilon = 32 * Number.EPSILON * Math.max(cycle, Math.abs(clock))
        if (!operating || age >= end - epsilon || (!to && afterRun(bus) && age>=0)) { draw.hide(); continue }
        draw.mesh.material.opacity = clamp(Math.min(age-first, end-age)/0.85)
        if (from && age < path.enter.at(-1)![0]) {
          if (age >= path.enter[2][0] && age < path.board) waiting++
          if (follow(draw, from, path.enter, age, yaw)) riding++
        } else if (to && age >= arrival + path.leave[0][0]) {
          if (follow(draw, age < arrival ? bus : to, path.leave, age-arrival, yaw)) riding++
        } else {
          const p = local(bus, path.x, path.z)
          draw(p.x, p.z, 'right', 0, false, bus.y+path.x*Math.sin(bus.pitch)+cushion, yaw, true)
          riding++
        }
      }
    }
  }
  const casts=services.map(line=>({line,sample:cast(lines[line])}))
  return (time:number,fleet:Record<Line,Vehicle>,camYaw:number,hideUpper:string,heroOn:string,cover=0,night=true,shoulder?:{line:Line,seat:{x:number,z:number}})=>{
    waiting=riding=cutaways=0
    for(const {line,sample} of casts) sample(fleet[line],camYaw,time,hideUpper,heroOn,cover,line!=='h2k'||night,
      shoulder?.line===line?shoulder.seat:undefined)
    return { waiting,riding,cutaways }
  }
}
