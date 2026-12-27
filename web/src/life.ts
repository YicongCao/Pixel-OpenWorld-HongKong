import {sailing} from './starSailing'
import {tramVehicle} from './tramRide'
import { avenueTaxis } from './nathanTraffic'
import * as T from 'three'
import { actor } from './actor'
import { type Art, seeded, shade } from './art'
import { ground } from './walk'
import { showroomLevel } from './showroom'
import { updateResortBus } from './resortBus'
import { airportDisplay } from './airportCoach'
import { flightStops } from './flyoverService'
import { createBus, saloonLight, setDoors } from './bus'
import { createKmb } from './kmb'
import { createTaxi } from './taxi'
import { vehicleLights } from './vehicleLights'
import { type Game, facing, onboard, seats, taxis } from './journey'
import { type Pose, type Vehicle, type Line, afterRun,nightService,openTop,isExpress,lines,title,services, timetable } from './transit'
import {parasol} from './weather'
import {deliveryTime} from './day.ts'
import { stock } from './stock'
import { passengers } from './passengers'

const plane = new T.PlaneGeometry()
function vehicle(scene: T.Object3D, art: Art, body: T.Group, bus: boolean) {
  const axles = (bus ? ['axle0', 'axle1', 'axle2'] : ['frontAxle', 'rearAxle'])
    .map(name => body.getObjectByName(name)!)
  const under = new T.Mesh(plane, shade(art.contact))
  under.rotation.x = -Math.PI / 2
  under.scale.set(bus ? 16 : 7, bus ? 4 : 3.35, 1)
  under.position.y = 0.025
  body.add(under)
  scene.add(body)
  return (p: Pose, meters: number) => {
    body.position.set(p.x, 'y' in p ? Number(p.y) : 0, p.z)
    body.rotation.set(0,p.yaw,'pitch' in p?Number(p.pitch):0,'YXZ')
    for (const axle of axles) axle.rotation.z = -meters / (bus ? 0.49 : 0.32)
  }
}

function busActor(scene: T.Object3D, art: Art, bus: T.Group) {
  const move = vehicle(scene, art, bus, true)
  const cabin = saloonLight(bus)
  const side = bus.getObjectByName('streetSide')!
  const roof = bus.getObjectByName('canopy')!
  const deck = bus.getObjectByName('upperDeck')!
  let last = 0
  return (v: Vehicle, cut: boolean, upstairs: boolean, operating:boolean,clock:number,rain:boolean,light:number,inside:boolean) => {
    bus.visible=operating&&!afterRun(v)
    cabin(light,inside)
    if(v.code==='A21')airportDisplay(bus,clock,flightStops[v.index+(v.parked?1:0)]?.name,rain)
    if(v.code==='R8A'||v.code==='R8B'){
      const outbound=v.code==='R8A'
      const stops=lines[outbound?'r8a':'r8b'].stops
      updateResortBus(bus,clock,stops[v.index+(v.parked?1:0)]?.name,rain,outbound?1:-1)
    }
    move(v, v.meters)
    if (last !== v.doors) setDoors(bus, v.doors)
    last = v.doors
    side.visible = !cut
    deck.visible = !cut || upstairs
    roof.visible = !cut
  }
}

export function life(scene: T.Object3D, art: Art, actors: T.Object3D) {
  const hero = actor(actors, art, -1, 1.9)
  const showroom = new T.Group()
  scene.add(showroom)
  actor(showroom, art, 3, 1.72)(-15.3, -10.22, 'left', 0, false)
  actor(showroom, art, 0, 1.67)(-7.56, -10.28, 'right', 0, false)
  actor(showroom, art, 2, 1.75, ground + showroomLevel)(-16.8, -10.33, 'right', 0, false)
  const delivery = stock(scene, art)
  const cart = scene.getObjectByName('Manley House · daytime deliveries')!
  const crowd = passengers(scene, art)
  const lamps = vehicleLights(scene)
  const vehicles = Object.fromEntries(services.map(line=>[line,busActor(scene,art,
    openTop(line)||isExpress(line) ? createBus(title(line)) : createKmb(line==='n2'?'長沙灣（蘇屋邨）':line==='s2'?'尖沙咀碼頭':undefined))])) as
    Record<Line,ReturnType<typeof busActor>>
  const car = createTaxi()
  const drivers = taxis(0).map(() => vehicle(scene, art, car.clone(), false))
  const cabs=Array.from({length:18},()=>{
    const mesh=car.clone()
    return {mesh,place:vehicle(scene,art,mesh,false)}
  })
  const rand = seeded(442)
  // Walk one side of the street, stopping for a window display or the school gate.
  const walkers = Array.from({length: 56}, (_, i) => {
    const west = i % 3 === 1
    const speed = 0.89 + rand() * 0.53, dir = i%2 ? -1 : 1
    const umbrella=i%3===0?parasol(i):undefined
    if(umbrella)scene.add(umbrella)
    return { umbrella,west, z: (west ? 14.84 : -2.97) + dir * .46 + rand()*.28,
      start: i*8.4 + rand()*6, dir, speed,
      pause: (240 + dir * [-12,-94,142,5,-138,93,24][i%7])/speed, draw: actor(scene, art, i%4, 1.58+rand()*.27) }
  })
  return (g: Game, yaw: number, close: boolean, first: boolean, hideEast: boolean) => {
    const { p, time, phase } = g
    const sit = phase === 'seated', riding = onboard(g)
    const fleet = timetable(g.clock)
    const vehicle=fleet[g.line]
    const own = riding ? vehicle.code : ''
    const cut = riding && !sit, up = p.y >= 1.86
    const night=nightService(g.hour)||g.line==='h2k'&&(riding||phase==='queue')
    lamps.begin(p,g.hour,g.rainAmount)
    for (const line of services) {
      const v=fleet[line]
      const active=line!=='h2k'||night
      const light=active?lamps.coach(line,v,g.clock):0
      vehicles[line](v,cut&&v.code===own,up,active,g.clock,g.rain,light,close&&v.code===own)
    }
    if (first && (sit||g.tram||g.sail)) hero.hide()
    else if(g.sail){
      const seated=g.sail.step==='seat',angle=sailing(g.clock).yaw
      hero(p.x,p.z,facing(p.facing,yaw-angle),p.distance,p.moving,p.y,yaw,seated,g.sail.step==='wait')
    }
    else if(g.tram){
      const board=g.tram.step!=='wait',seated=g.tram.step==='seat'
      const direction=tramVehicle(g.tram,g.clock).yaw
      hero(p.x,p.z,facing(p.facing,yaw-direction),p.distance,p.moving,p.y,yaw,seated,!board)
    }
    else hero(p.x, p.z, facing(p.facing, sit ? yaw-vehicle.yaw : yaw), p.distance, p.moving, p.y, yaw, sit, !riding)
    const stats = crowd(g.clock, fleet, yaw, cut && !up ? own : '', own, g.coverProgress,night,
      sit&&close&&!first?{line:g.line,seat:seats[g.seat]}:undefined)
    showroom.visible = cart.visible = !hideEast && Math.abs(p.x) < 130
    const pool=p.z<-45 && p.x<330 && p.x>-1200 ? avenueTaxis(g.clock) : []
    for(const [i,{mesh,place}] of cabs.entries()){
      const cab=pool[i]
      mesh.visible=!!cab&&Math.hypot(cab.x-p.x,cab.z-p.z)<126
      if(mesh.visible){
        place(cab,cab.meters)
        lamps.taxi(cab)
      }
    }
    const goods = delivery(deliveryTime(g.shop),time,g.hour)
    taxis(g.clock).forEach((v,i) => {
      drivers[i](v, g.clock*(v.yaw < Math.PI ? 7 : 6))
      lamps.taxi(v)
    })
    lamps.finish()
    for (const { draw, umbrella,z, speed, start, dir, pause, west } of walkers) {
      if(umbrella)umbrella.visible=false
      const t = (time + start / speed) % (480 / speed + 4)
      const elapsed = t - Math.min(4, Math.max(0, t - pause))
      const x = dir * (elapsed * speed - 240)
      if (Math.abs(p.x-x) > (close ? 98 : 48) || p.z < -9 || x < -184 || x > 207) { draw.hide(); continue }
      const shift = Math.max(0, 1 - Math.abs(x - p.x) / 1.5) * Math.max(0, 1 - Math.abs(z - p.z))
      const dz = (west ? 1 : -1)*(shift*.75+(!umbrella?g.rainAmount*.94:0))
      if(umbrella&&g.rainAmount>.3){
        umbrella.visible=true
        umbrella.scale.setScalar(Math.min(1,(g.rainAmount-.3)*2))
        umbrella.position.set(x+.09,ground+1.985,z+dz)
      }
      const right = dir * Math.cos(yaw) > 0
      draw(x, z + dz, right ? 'right' : 'left', elapsed * speed, t < pause || t > pause + 4, ground, yaw)
    }
    return { ...goods, ...stats, ...fleet }
  }
}
