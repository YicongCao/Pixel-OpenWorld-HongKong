import * as T from 'three'
import { mkkHall } from './mkkStation'
import { changeLevel, defaultLeg, railLines, stations, type RailLine } from './rail'
import type { Leg } from './railRoutes'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'

// Reversible cutaways. Coordinates are local metres with floor Y=0.
// This three-car staging and the station plans are not full-scale MTR surveys.
const sides = [-1,1], centers = [-20,0,20]
const doors = centers.flatMap(c => [-7.5,-2.5,2.5,7.5].map(x => x+c))
const pi = Math.PI, ink = '#202934', steel = '#a2b2bd', white = '#ebeee6', red = '#c81c38'
const amber = '#efb635', light = '!#fff4cb', rubber = '#303538', mint = '!#6af5b2'
const glass = new T.MeshPhongMaterial({ color:'#77abb9', specular:'#d5e3e7', transparent:true,
  opacity:0.26, side:T.DoubleSide, depthWrite:false })
glass.forceSinglePass = true
const ring = new T.TorusGeometry(0.41,0.089,6,12)
const tire = new T.CylinderGeometry(0.5,0.5,1,20).rotateX(pi/2)
const clamp = (x: number) => T.MathUtils.clamp(x,0,1)

export function roundel() {
  return print(paint(128,128,c => {
    c.fillStyle = '#bf1436'
    c.beginPath(); c.arc(64,64,63,0,pi*2); c.fill()
    c.strokeStyle = '#fff'
    c.lineWidth = 7.5
    c.lineCap = 'round'
    c.beginPath(); c.moveTo(64,18); c.lineTo(64,110); c.stroke()
    for (const s of sides) {
      c.beginPath(); c.moveTo(25,64+s*37)
      c.bezierCurveTo(25,64-s*12,103,64-s*12,103,64+s*37)
      c.stroke()
    }
  }))
}
function panel(top: string, sub = '', bg = '#1d2b3f', color = '#fff7e8') {
  return print(label(top,sub,color,bg,512))
}

// Only the playable section is drawn. Reuse this texture on maps beside the
// gates and in a carriage. The illuminated stop follows the last full stop.
function routeMap(line:RailLine, id:string) {
  const route=railLines[line]
  return print(paint(768,128,c=>{
    c.fillStyle='#faf7e9';c.fillRect(0,0,768,128)
    c.fillStyle=route.color;c.fillRect(0,0,164,128);c.fillRect(176,87,583,17)
    c.fillStyle='#fffdf3'
    c.textAlign='center';c.textBaseline='middle'
    c.font='700 41px "PingFang HK",sans-serif';c.fillText(route.name,82,45,149)
    c.font='bold 24px sans-serif';c.fillText(route.en,82,89,149)
    const width=582/route.stops.length
    route.stops.forEach((stop,i)=>{
      const x=176+width*(i+0.5)
      c.fillStyle='#132338';c.font='bold 39px "PingFang HK",sans-serif'
      c.fillText(stations[stop].name,x,39,width-10)
      const changes=Object.values(railLines).filter(other=>other!==route &&
        (other.stops as readonly string[]).includes(stop))
      changes.forEach((other,j)=>{
        c.fillStyle=other.color
        c.fillRect(x-9*changes.length+18*j,67,18,61)
      })
      c.fillStyle='#132338'
      c.beginPath();c.arc(x,95,stop===id?23:17,0,2*pi);c.fill()
      c.fillStyle=stop===id?'#ffca2d':'#fbfcfb'
      c.beginPath();c.arc(x,95,stop===id?16:10,0,2*pi);c.fill()
    })
  }))
}

// Sliding pairs share a transform across all twelve openings. The panels leave
// a full 1.60 m aperture, with narrow sills outside the walking envelope.
function sliding(parent: T.Group, side: number, belt?:T.Material) {
  const screen=!belt
  for (const half of sides) {
    const m = new Module()
    const z = screen ? -4.965 : 1.49*side
    for (const d of doors) {
      const x = d + 0.4*half
      const h = screen ? 2.53 : 2.17
      for (const s of sides) {
        m.box(ink,x+0.377*s,h/2,z,0.048,h,0.048)
        m.box(screen ? ink : steel,x,h/2+s*(h/2-0.066),z,0.72,0.132,0.048)
      }
      if (screen) {
        m.panel(glass,x,1.26,z,0.735,2.41)
        m.box(amber,x-half*0.35,1.27,z,0.026,2.48,0.055)
        m.box('#9baeb8',x,1.09,z,0.718,0.044,0.047)
        for (let i=0;i<4;i++) m.box(white,x-0.27+0.18*i,1.45,z,0.072,0.063,0.031)
      } else {
        m.box(steel,x,0.49,z,0.717,0.945,0.042)
        m.box(steel,x,1.999,z,0.717,0.299,0.042)
        m.box(belt!,x,0.804,z,0.714,0.158,0.053)
        m.panel(glass,x,1.405,z,0.65,0.858)
        for (const s of sides) {
          m.box(rubber,x+s*0.34,1.406,z,0.028,0.893,0.039)
          m.box(rubber,x,1.406+s*0.441,z,0.699,0.032,0.049)
        }
      }
    }
    m.finish(parent,'Leaf '+side+' '+half)
  }
}
function slide(parent: T.Group, side: number, open: number) {
  for (const half of sides) parent.getObjectByName('Leaf '+side+' '+half)!.position.x = half*0.837*clamp(open)
}
export function trainDoors(train: T.Group, openness: number, platformSide: 1 | -1 | 0 = 1) {
  for (const side of sides) slide(train,side,!platformSide || platformSide === side ? openness : 0)
}

function expressSeats(root:T.Group) {
  const m=new Module()
  for(const cx of centers) {
    m.box('#455465',cx,.009,0,19.661,.014,2.742)
    for(const s of sides) {
      for(const u of [-5,0,5])for(const row of [-1,0,1]){
        const x=cx+u+row*.8
        m.box('#4c5b61',x,.207,s*.918,.431,.369,.701)
        for(const aisle of [.666,1.172]) {
          m.box('#195e88',x,.396,s*aisle,.636,.109,.456)
          m.box('#285475',x+.313,.804,s*aisle,.121,.864,.443,0,0,-.094)
          m.box('#99aebb',x+.267,.986,s*aisle,.139,.358,.407,0,0,-.094)
          m.box('#1a698e',x+.292,1.234,s*aisle,.138,.172,.436,0,0,-.094)
        }
        for(const z of [.414,.919,1.431])m.box(steel,x,.626,s*z,.464,.063,.055)
      }
      const x=cx+8.934*s
      for(const h of [.107,.671,1.31])m.box(steel,x,h,-1,.971,.064,.867)
      for(const k of sides) {
        m.box(ink,x+.446*k,.714,-1.386,.065,1.421,.061)
        const tone=k===1?'#bd6342':'#567186'
        m.box(tone,x+.191*k,.391,-1,.366,.489,.647)
        for(const j of sides)m.box('#d3b285',x+.191*k+j*.121,.391,-.672,.037,.468,.016)
        m.box(rubber,x+.19*k,.581,-.641,.086,.026,.044)
      }
      m.box('#9a784a',x,.942,-.992,.672,.459,.548)
      m.box(rubber,x,1.202,-.982,.319,.047,.076)
    }
  }
  const seats=m.finish(root,'Express seating and luggage')
  seats.visible=false
  return seats
}

export function train(art: Art): T.Group {
  const root = new T.Group()
  root.name = 'Tsuen Wan Line · train'
  const m = new Module(), roof = new Module(), logo = roundel()
  const belt=new T.MeshLambertMaterial({color:red}),handles=new T.MeshLambertMaterial({color:'#24738a'})
  const saloon=new Module(),railings=new Module(),express=expressSeats(root)
  const fabric=new T.MeshLambertMaterial(),trim=new T.MeshLambertMaterial()
  const endCaps=new T.Group()
  endCaps.name='S/R driving ends'
  endCaps.visible=false
  const vinyl = new T.MeshLambertMaterial({map:repeated(art.mosaic,10,2),color:'#a5b5c0'})
  const diagram = routeMap('TWL','TST'), led=panel('荃灣','Tsuen Wan','#171f26','#ffbf48')
  const board = new Module()
  board.box(ink,0,2.567,-1.38,3.57,0.622,0.11)
  board.panel(diagram,0,2.567,-1.311,3.42,0.56)
  board.finish(root,'Saloon map').visible=false
  for (const cx of centers) {
    m.box(vinyl,cx,-0.067,0,19.76,0.134,2.99)
    m.box('#5e6567',cx,-0.35,0,19.55,0.42,2.81)
    m.box('#333b45',cx,-0.656,0,11.83,0.31,1.82)
    for (const s of sides) {
      const x = cx+s*6.66
      m.box(rubber,x,-0.601,0,3.51,0.5,2.16)
      for (const t of sides) for (const a of sides) {
        m.add(tire,ink,x+t*1.18,-0.739,a*0.83,0.759,0.759,0.22)
        m.add(tire,steel,x+t*1.18,-0.739,a*0.98,0.439,0.439,0.115)
      }
      m.box(steel,cx,0.003,s*0.619,19.61,0.006,0.028)
      roof.box(light,cx,2.509,s*0.76,18.77,0.03,0.13)
      roof.box('#7f8c96',cx,2.507,s*1.08,19.31,0.049,0.24)
      for (let j=-1;j<=1;j++) roof.box('#40505a',cx,2.476,s*1.08+j*0.067,19.07,0.018,0.028)
      roof.box(steel,cx,2.58,s*1.315,19.69,0.36,0.31,s*0.33)
      for (const t of sides) {
        const a = cx+t*4.67
        roof.box('#8a9ca0',a,2.867,s*0.53,4.73,0.25,0.95)
        for (let i=0;i<12;i++) roof.box('#46545d',a-2.1+i*0.375,3.002,s*0.53,0.128,0.043,0.81)
      }
    }
    roof.box(white,cx,2.617,0,19.68,0.164,2.72)
    // Three transverse bays of facing longitudinal benches. Standing rails
    // stop short of door axes, leaving the middle of each vestibule clear.
    for (const s of sides) for (const u of [-5,0,5]) {
      const suspended = s>0 ? railings : saloon
      const x = cx+u, z = s*1.09
      saloon.box('#667782',x,0.244,s*1.22,2.41,0.298,0.41)
      saloon.box(white,x,0.385,z,2.49,0.081,0.62)
      for (let i=-1;i<=1;i++) {
        const c = u===-5 && i===-1 ? '#b74551' : fabric
        saloon.box(c,x+i*0.8,0.429,z,0.774,0.042,0.57)
        saloon.box(c,x+i*0.8,0.729,s*1.36,0.772,0.622,0.092,s*0.14)
        saloon.box(trim,x+i*0.8,0.73,s*1.306,0.63,0.043,0.065)
      }
      for (const offset of [-1.2,-0.4,0.4,1.2]) {
        suspended.pipe('#3e7786',x+offset,2.117,s*0.678,0.039,0.194)
        suspended.add(ring,handles,x+offset,1.951,s*0.678,0.187,0.186,0.171)
      }
      suspended.pipe(steel,x,2.229,s*0.678,0.061,2.91,0,pi/2)
      for (const t of sides) {
        const post = x+t*1.37
        saloon.pipe(steel,post,1.093,s*0.75,0.051,2.183)
        saloon.pipe(steel,post,0.826,s*1.023,0.051,0.6,pi/2)
        saloon.pipe(steel,post,2.144,s*0.721,0.052,0.197,-s*0.41)
        saloon.pipe('#4896a3',post,1.32,s*0.75,0.061,0.32)
      }
    }
  }
  for (const x of [-10,10]) {
    m.box('#65717b',x,-0.046,0,0.248,0.092,2.91)
    for (const s of sides) for(let j=-1;j<=1;j++) m.box(ink,x+j*0.102,1.14,s*1.408,0.081,2.46,0.221)
    roof.box(rubber,x,2.563,0,0.39,0.264,2.89)
  }
  const cabs = new T.Group()
  cabs.name = 'Cabs'
  root.add(cabs)
  for (const s of sides) {
    const side = new Module()
    for (const cx of centers) {
      side.box(white,cx,2.359,s*1.443,19.68,0.366,0.082)
      side.box(red,cx,2.49,s*1.487,19.68,0.076,0.024)
      for (const x of [-5,0,5]) {
        const u = cx+x
        side.box(steel,u,0.457,s*1.422,3.39,1.11,0.093)
        side.box(belt,u,0.804,s*1.45,3.39,0.16,0.062)
        side.box(white,u,2.044,s*1.428,3.39,0.283,0.106)
        side.box('#89949a',u,0.217,s*1.464,3.38,0.067,0.026)
        side.box('#d5ded9',u,0.125,s*1.464,3.38,0.056,0.026)
        side.panel(glass,u,1.46,s*1.426,3.18,0.91)
        for (const v of sides) {
          side.box(ink,u,1.46+v*0.447,s*1.441,3.24,0.062,0.058)
          side.box('#7f939f',u+v*1.61,1.57,s*1.429,0.164,1.23,0.069)
        }
      }
      for(const t of sides) {
        const x=cx+9.06*t
        side.box(steel,x,1.027,s*1.42,1.52,2.29,0.082)
        side.box(belt,x,0.804,s*1.467,1.52,0.16,0.023)
        side.panel(logo,x,1.55,s*1.467,0.52,0.52,0,s>0?0:pi)
      }
    }
    for(const x of doors) {
      if(Math.abs(x)>2.5) side.panel(diagram,x,2.342,s*1.394,1.66,0.238,0,s>0?pi:0)
      if (Math.abs(x)===2.5) {
        side.box(ink,x,2.375,s*1.428,1.787,.338,.136)
        side.panel(led,x,2.375,s*1.503,1.654,.298,0,s<0?pi:0)
      }
      side.box(amber,x,0.006,s*1.423,1.56,0.012,0.121)
      side.box(light,x,2.188,s*1.478,0.389,0.034,0.031)
    }
    const wall = side.finish(root,s>0?'nearWall':'farWall')
    sliding(wall,s,belt)
    // Tapered driving end, sloped dark windscreen, red mask and running lamps.
    const nose = new Module()
    nose.box(darkCab,0,1.12,0,2.91,2.25,1.12)
    nose.box(belt,0,0.618,0.72,2.91,1.41,0.64)
    nose.box(ink,0,1.89,0.521,2.86,1.48,0.62,-0.26)
    nose.box('#334a57',0,1.874,0.857,2.54,1.14,0.045,-0.26)
    nose.box(ink,0,2.292,0.778,1.64,0.315,0.064,-0.26)
    nose.panel(led,0,2.292,0.818,1.553,0.277,-0.26)
    nose.box('#657a86',0,2.583,0.273,2.661,.136,.926,-.166)
    for(const s of sides) {
      nose.pipe('#bcbdba',s*1.24,.93,1.07,.046,.378)
      nose.box('#30393d',s*.662,.388,1.119,.278,.182,.026)
      for(let j=0;j<3;j++) nose.box('#899a9f',s*.662,.326+j*.057,1.134,.243,.012,.013)
    }
    nose.box(rubber,0,1.852,0.905,0.051,1.064,0.027,-0.26)
    nose.box(steel,0,-0.145,1.05,1.79,0.123,0.159)
    nose.box(ink,0,-0.388,1.063,0.69,0.339,0.381)
    nose.box(ink,0,0.442,1.033,2.79,0.64,0.12)
    for (const a of sides) {
      nose.box('#92989a',a*0.61,1.58,0.983,0.774,0.043,0.043,-0.26,0,-a*0.23)
      nose.box(red,a*1.353,1.872,0.771,0.149,1.37,0.172,-0.26)
      nose.box(s<0?light:'!#e8362d',a*1.087,0.512,1.122,0.42,0.152,0.057,0,0,a*0.16)
    }
    nose.panel(logo,0,0.947,1.054,0.383,0.383)
    nose.finish(cabs,'Cab',29.34*s,0,s*pi/2)
    // Full-width dark mask, central service door and upward sweeping trim
    // used by the S/R stock. Keep the three-car cutaway and door positions.
    const cab=new Module()
    cab.box(ink,0,1.082,1.093,2.61,.707,.057)
    cab.box('#1a252d',0,1.53,1.082,.949,1.817,.121)
    cab.box('#3e5866',0,1.829,1.151,.678,.606,.05)
    cab.panel(logo,0,.977,1.164,.314,.314)
    cab.box(red,0,.698,1.156,1.351,.101,.072)
    for(const a of sides) {
      cab.box(red,a*.999,.818,1.158,.758,.093,.073,0,0,a*.34)
      cab.box(s<0?light:'!#f9342c',a*.913,1.053,1.144,.374,.127,.062,0,0,a*.196)
    }
    cab.finish(endCaps,'Service door',29.34*s,0,s*pi/2)
  }
  cabs.add(endCaps)
  m.finish(root,'Saloon')
  const grip=railings.finish(roof.finish(root,'roof'),'Overhead rails')
  const maps:T.Mesh[]=[], displays:T.Mesh[]=[]
  root.traverse(o=>{
    if(!(o instanceof T.Mesh)) return
    if(o.material===diagram) maps.push(o)
    if(o.material===led) displays.push(o)
  })
  const benches=saloon.finish(root,'Suburban seating')
  trainMaps.set(root,{maps,displays,leds:new Map([['荃灣',led]]),belt,handles,endCaps,express,benches,fabric,trim,grip})
  return root
}
const darkCab = '#1b252e'

const trainMaps=new WeakMap<T.Group,{maps:T.Mesh[],displays:T.Mesh[],leds:Map<string,T.Material>,
  fabric:T.MeshLambertMaterial,trim:T.MeshLambertMaterial,grip:T.Group,
  belt:T.MeshLambertMaterial,handles:T.MeshLambertMaterial,endCaps:T.Group,express:T.Group,benches:T.Group}>()
export function trainMap(car:T.Group,line:RailLine,diagram:T.Material,toward:string) {
  const service=railLines[line]
  car.name=service.en+' · train'
  const {maps,displays,leds,belt,handles,endCaps,express,benches,fabric,trim,grip}=trainMaps.get(car)!
  express.visible=line==='AEL'
  grip.visible=benches.visible=!express.visible
  fabric.color.set(line==='DRL'?'#34608c':'#bdced3')
  trim.color.set(line==='DRL'?'#ecbd6e':'#798984')
  endCaps.visible=line==='EAL'||line==='SIL'
  belt.color.set(express.visible?'#007c85':line==='DRL'?'#242f66':line==='TCL'?'#d47526':endCaps.visible?steel:red)
  handles.color.set(line==='EAL'?'#ecb330':line==='SIL'?'#2d4a74':line==='DRL'?'#c6a16c':'#24738a')
  let led=leds.get(toward)
  if(!led) {
    const en=service.forward.toward===toward ? service.forward.en:service.reverse.en
    led=panel(toward,en,'#171f26','#ffbf48')
    leds.set(toward,led)
  }
  for(const map of maps) map.material=diagram
  for(const display of displays) display.material=led
}

const shades:Record<keyof typeof stations,string[]> = {
  CEN:['#ba1e31','#c3283b','#bd3032','#a6132c'],
  ADM:['#327bac','#29659b','#3286bc','#2379a4'],
  WAC:['#b6be53','#bcc761','#b2c764','#98ac52'],
  CAB:['#a786ae','#9e88b5','#a48bb3','#b597b9'],
  TST:['#dbab37','#f2bc3a','#e9ae24','#fcc549'],
  JOR:['#147461','#0b6957','#187966','#256f59'],
  YMT:['#aab1ad','#c3cbc9','#e0ddd9','#bdc0c2'],
  MOK:['#c63043','#b1223d','#d33b43','#ca3239'],
  ETS:['#e8d36b','#f5e687','#ebd677','#edd875'],
  AUS:['#bea482','#bca68e','#d0ba9f','#d0ae8f'],
  EXC:['#b8b3ab','#beb7ac','#c7bfb2','#ccc9bb'],
  HUH:['#b84039','#ac332f','#c84737','#a6312b'],
  MKK:['#42876e','#45866b','#549377','#559675'],
  KOT:['#c9c6bc','#bcb5b5','#d4d4c9','#bdbcb9'],
  TAW:['#17519f','#1a5689','#275488','#266da2'],
  SHT:['#dd96a6','#d38da6','#e297ac','#d798aa'],
  OCP:['#3b8c99','#328798','#45999a','#498f97'],
  HOK:['#737e83','#97a2a7','#849799','#7a858a'],
  KOW:['#667997','#7e8ba3','#728490','#637690'],
  OLY:['#94b6c8','#a9c8d1','#829fb5','#81abc2'],
  NAC:['#cac3be','#989491','#bdaa97','#bca895'],
  LAK:['#b3422d','#9b3822','#af3825','#ab3829'],
  TSY:['#489976','#3b8366','#3e7261','#4c9162'],
  SUN:['#a09a7c','#a59578','#bbad85','#b7a279'],
  AIR:['#61989b','#6a9599','#74a7a6','#72969d'],
  DIS:['#9b654d','#925c47','#ab6b4f','#844b42'],
}
function tile(id: keyof typeof stations) {
  const rand = seeded(1979)
  const shade = shades[id]
  const tex = paint(96,96,c=>{
    c.fillStyle = '#36424a'
    c.fillRect(0,0,96,96)
    const size=id==='AUS'||id==='ETS'?32:8
    for(let i=0;i<96;i+=size) for(let j=0;j<96;j+=size) {
      c.fillStyle = shade[Math.floor(rand()*4)]
      c.fillRect(i,j,size-1,size-1)
    }
  })
  tex.magFilter = T.NearestFilter
  return new T.MeshLambertMaterial({map:tex})
}
function gateBank(m: Module, dual=false) {
  for (const s of sides) {
    for (let j=0; j<3; j++) {
      const z = (1.06+1.95*j)*s
      m.box(steel,0,0.47,z,1.94,0.94,0.48)
      m.box(ink,0,0.997,z,1.95,0.138,0.49)
      m.box('#697981',0,0.061,z,1.97,0.12,0.5)
      for (const t of sides) {
        m.box('#344456',t*0.63,1.1,z,0.48,0.087,0.381)
        m.box('#ecb93e',t*0.67,1.154,z,0.296,0.026,0.262)
        m.box('#548eb0',t*0.31,1.095,z,0.21,0.03,0.262)
        m.box(j===0 || dual&&j===1&&s>0 ? mint:'!#ec5837',t*0.976,0.716,z,0.044,0.12,0.263)
      }
    }
    for(let j=dual&&s>0?1:0;j<2;j++) m.box('#a34753',0,0.63,(2.03+1.95*j)*s,0.129,0.59,1.51)
  }
}

function branchGates(hall:T.Group) {
  const m=new Module()
  gateBank(m,true)
  for(const lane of [0,2.035]) {
    const bg=lane?'#006e71':'#b25911'
    const header=lane?panel('機場快綫','Airport Express',bg):panel('東涌綫','Tung Chung Line',bg)
    const height=lane?2.713:3.123
    m.box(bg,0,height,lane,4.41,.737,.277)
    m.panel(header,0,height,lane+.162,3.154,.643)
    for(const s of sides) {
      const vz=lane+1.01*s
      m.pipe(steel,-1.938,3.77,vz,.081,1.36)
      m.pipe(steel,-1.938,height,lane+.514*s,.091,1.052,pi/2)
      m.box('#354757',-1.938,height,vz,.12,.69,.1)
    }
  }
  m.box('#138b87',0,.009,2.035,7.141,.013,.308)
  m.box('#70b4be',0,.011,2.035,6.989,.012,.071)
  return m.finish(hall,'Separate fare gates')
}

function terminalCorridor(hall:T.Group,arriving:boolean) {
  const m=new Module(),tint=arriving?'#235074':'#006e71'
  const main=arriving?panel('A   往離港大堂  ←','To Departures   /   L6',tint):
    panel('D   往市區  →','To city    L5',tint)
  for(const x of [-10.76,.141,10.678]) {
    m.box(tint,x,4.219,-3.036,4.776,.921,.161)
    m.panel(main,x,4.219,-2.936,4.663,.873)
    for(const s of sides)m.pipe(steel,x+s*2.218,4.941,-3.036,.063,.921)
    m.box(light,x,5.355,-3.036,10.497,.073,.247)
  }
  for(let j=-9;j<=9;j++) {
    for(const s of sides)m.box(tint,j*1.692,.017,s*.153,.487,.022,.095,0,(arriving?-1:1)*s*.708)
  }
  for(let i=0;i<=8;i++){
    const z=2.671+i*.314
    m.box(steel,-9.242,.428,z,.634,.488,.512)
    m.box('#326578',-9.242,.663,z,.672,.095,.51)
    m.box(ink,-9.242,1.017,z,.697,.067,.071)
    for(const s of sides) {
      m.box(steel,-9.242+.302*s,.766,z,.051,.508,.048)
      m.pipe(rubber,-9.242+.302*s,.086,z,.156,.073,0,pi/2)
    }
  }
  return m.finish(hall,'Airport level '+(arriving?6:5))
}

function slab() {
  const rand = seeded(1998)
  return paint(128,128,c=>{
    c.fillStyle = '#7b868d'
    c.fillRect(0,0,128,128)
    for(let i=0;i<4;i++) for(let j=0;j<4;j++) {
      c.fillStyle = ['#aeb6b8','#babfc0','#c1c3bf','#b8bfbe'][Math.floor(rand()*4)]
      c.fillRect(i*32,j*32,31,31)
    }
    for(let i=0;i<2400;i++){
      c.fillStyle = i%2 ? '#e2e3db72':'#525f6633'
      c.fillRect(Math.floor(rand()*128),Math.floor(rand()*128),1,1)
    }
  })
}
function ticketMachines(m: Module) {
  for (let i=0;i<3;i++) {
    const x = -9.58+i*1.34
    m.box(steel,x,1.021,-5.24,1.27,2.04,0.83)
    m.box('#334151',x,1.37,-4.808,1.146,1.14,0.11)
    m.box('!#6bc4d2',x-0.169,1.477,-4.74,0.61,0.487,0.067)
    m.box('#5989ba',x-0.2,1.595,-4.699,0.413,0.078,0.023)
    m.box(amber,x+0.344,1.36,-4.71,0.212,0.215,0.129)
    m.box(ink,x,0.657,-4.801,0.564,0.171,0.104)
    m.box(red,x,2.046,-5.179,1.266,0.155,0.823)
  }
}
function escalator(m: Module) {
  // First steps and newels at the rear of the atrium. The transition between
  // levels belongs to the game, so the walking lane at Z=0 stays level.
  for(let j=0;j<12;j++) {
    const h = 0.131*(j+1), z = -1.93-j*0.341
    m.box('#545d65',15,h/2,z,2.78,h,0.344)
    m.box(amber,15,h,z+0.14,2.78,0.021,0.04)
  }
  for(const s of sides) {
    m.box(steel,15+s*1.48,1.16,-3.72,0.184,1.49,4.28,0.35)
    m.box(ink,15+s*1.48,1.912,-3.5,0.197,0.112,4.29,0.35)
    m.box(mint,15+s*1.48,0.72,-1.52,0.13,0.198,0.061)
  }
}

// Bind only the station-specific surfaces after cloning a single layout.
// All other geometry, textures and fixtures are shared within an art set.
function template(art:Art) {
  const hall = new T.Group(), deck = new T.Group()
  const m = new Module(), p = new Module()
  const tiles = new T.MeshLambertMaterial(), logo = roundel()
  const heading=new T.MeshBasicMaterial(), destinations=new T.MeshBasicMaterial()
  const diagram=new T.MeshBasicMaterial(), stripe=new T.MeshBasicMaterial()
  const exit = panel('出口  ↓','EXIT','#2b543e')
  const stone = slab()
  const pavement = (w:number,d:number) => new T.MeshLambertMaterial({map:repeated(stone,w,d)})
  const floor=new Module()
  floor.box(pavement(19,5),0,-0.084,0,46,0.168,12)
  floor.finish(hall,'Hall floor')
  for(const [x,w] of [[-21,4],[-15,8],[1.07,24.12],[19.92,6.12]]) {
    const count = Math.round(w/1.9)
    for(let i=0;i<count;i++) m.box(tiles,x-w/2+(i+0.5)*w/count,1.99,-5.861,w/count,3.98,0.248)
    m.box(ink,x,0.173,-5.69,w,0.346,0.16)
    m.box(white,x,3.67,-5.57,w,0.357,0.531)
    m.box(light,x,3.481,-5.35,w-0.2,0.037,0.214)
  }
  // No front wall. The X=-15 street link is clear through the whole hall.
  m.box(ink,-15,3.57,-5.71,8.26,0.83,0.42)
  m.panel(exit,-15,3.59,-5.2,2.47,0.72)
  // Keep the entrance recognisable on a portrait screen when both the
  // ticket machines and the far end of the concourse are out of frame.
  m.box(ink,-15,2.02,-5.62,5.42,1.27,0.13)
  m.panel(logo,-17.03,2.02,-5.535,0.96,0.96)
  m.panel(heading,-14.44,2.02,-5.536,4.01,1.16)
  m.panel(diagram,-15,0.886,-5.551,5.36,0.889)
  for(const s of sides) {
    m.box(steel,-15+3.74*s,1.59,-5.51,0.23,3.18,0.39)
    m.box('#354757',-15+3.74*s,0.24,-5.48,0.34,0.48,0.48)
    m.box(light,-15+2.53*s,3.11,-5.455,1.94,0.055,0.35)
  }
  for(const dx of [-0.09,0,0.09]) m.box('#b59245',-15+dx,0.005,3.11,0.047,0.009,5.76)
  m.box(ink,15,3.62,-5.42,4.26,0.817,0.342)
  m.panel(destinations,15,3.64,-5.23,3.52,0.756)
  m.panel(heading,6.3,2.32,-5.68,7.23,1.64)
  m.panel(logo,1.68,2.31,-5.678,1.34,1.34)
  m.panel(panel('售票機','Ticket machines'),-8.24,2.77,-5.676,3.84,0.847)
  m.panel(heading,-21,2.12,-5.677,3.62,1.09)
  // Tactile guiding line and card readers. Keep the central gate level.
  for(const z of [-0.09,0,0.09]) m.box('#b59245',0,0.005,z,30.38,0.009,0.047)
  for(const x of [-15,15]) m.box(amber,x,0.009,0,0.614,0.017,0.441)
  const wallBase = new T.MeshLambertMaterial({map:repeated(art.mosaic,3,1),color:'#aeb9ba'})
  m.box(wallBase,-4.03,0.514,-5.55,4.04,1.02,0.28)
  m.box(ink,-4.03,2.11,-5.464,3.92,1.931,0.126)
  m.panel(heading,-4.03,2.52,-5.381,3.22,0.71)
  m.panel(diagram,-4.03,1.654,-5.381,3.68,0.613)
  ticketMachines(m)
  const stairs=new Module(),bank=new Module()
  escalator(stairs)
  stairs.finish(hall,'Hall stairs')
  gateBank(bank)
  bank.box(ink,0,3.073,0,5.43,0.646,0.293)
  bank.panel(panel('入閘  →','Entry'),0,3.078,0.164,2.575,0.597)
  for(const s of sides) {
    bank.pipe(steel,-1.928,3.83,s*1.1,0.081,1.22)
    bank.box(steel,-1.928,2.817,s*0.56,0.106,0.096,1.14)
    bank.box('#354757',-1.928,3.119,s*1.08,0.12,0.69,0.1)
    bank.panel(logo,-1.928,3.143,s*1.15,0.541,0.541,0,s>0 ? 0 : pi)
  }
  bank.finish(hall,'Fare barriers')
  m.finish(hall,'Hall fixtures')
  for(const s of sides){
    const leaf = new Module()
    leaf.box('#b32335',0,0.623,0.41*s,0.086,0.67,0.821)
    leaf.box(white,0,0.834,0.41*s,0.092,0.081,0.725)
    leaf.finish(hall,'Fare gate '+s)
  }

  const base = new Module()
  base.box(pavement(30,3),0,-0.118,-1.25,80,0.236,7.5)
  base.box('#373e4c',0,-0.637,-4.829,80,1.217,0.321)
  base.box('#252931',0,-1.42,-6.72,80,0.243,3.51)
  base.box('#303f49',0,1.135,-8.58,80,5.33,0.23)
  for (const s of sides) base.box(steel,0,-1.198,-6.57+0.83*s,80,0.159,0.1)
  for (let j=0;j<87;j++) base.box('#515659',j*0.917-39.45,-1.29,-6.57,0.21,0.104,2.38)
  // The wall is visible through the windows as the train enters a station.
  for (let j=-7;j<=7;j++) {
    base.box(tiles,j*5,1.46,-8.438,4.99,2.85,0.039)
    if (j%2) base.panel(logo,j*5,1.45,-8.411,0.711,0.711)
    else base.panel(heading,j*5+0.66,1.345,-8.411,1.462,0.555)
  }
  const screen=new Module()
  for (let j=-6;j<=6;j++) {
    const x = 5*j, w = Math.abs(j)===6 ? 1.7:3.4, u = x + (Math.abs(j)===6 ? -Math.sign(j)*0.85:0)
    screen.panel(glass,u,1.26,-4.995,w,2.52)
    screen.box(ink,u,0.141,-4.946,w,0.28,0.105)
    screen.box(steel,u,1.059,-4.939,w,0.048,0.073)
    for (const s of sides) screen.box(ink,u+s*(w/2-0.065),1.264,-4.96,0.116,2.53,0.127)
  }
  for (const s of sides) {
    p.box(ink,s*35,1.29,-4.925,10,2.58,0.15)
    for (let j=0;j<5;j++) p.box('#4f5f6a',s*(30.7+2*j),1.28,-4.79,0.31,2.47,0.27)
    p.panel(heading,s*34.86,1.541,-4.76,5.36,1.29)
  }
  p.box('#334453',0,2.677,-4.934,80,0.325,0.197)
  p.box(stripe,0,2.73,-4.823,80,0.096,0.035)
  p.box(ink,2.5,3.18,-4.952,4.07,0.812,0.189)
  p.panel(destinations,2.5,3.19,-4.848,3.853,0.735)
  p.box(light,0,2.494,-4.811,80,0.036,0.099)
  for(const z of [-4.48,-4.37,-4.26]) base.box(amber,0,0.009,z,79.86,0.017,0.065)
  for (const x of doors) {
    base.box(amber,x,0.011,-4.738,1.6,0.018,0.219)
    p.box('!#e49524',x,2.676,-4.781,0.254,0.149,0.059)
    for (const s of sides) {
      base.box('#ebdfb3',x+1.16*s,0.007,-3.59,0.079,0.013,0.964,0,s*0.411)
      base.box('#e7a143',x+0.914*s,0.009,-4.02,0.37,0.014,0.094)
    }
  }
  for (const x of [-29.95,-10,10,29.95]) {
    p.box(tiles,x,1.777,-2.515,1.52,3.55,0.84)
    p.box(ink,x,0.181,-2.5,1.56,0.362,0.912)
    p.panel(heading,x,1.866,-2.071,1.457,0.576)
    p.panel(logo,x,2.643,-2.071,0.574,0.574)
    p.box(ink,x,3.298,-2.384,3.77,0.751,0.627)
    p.panel(destinations,x,3.304,-2.055,3.688,0.674)
    for(const s of sides) p.panel(heading,x+s*0.772,1.862,-2.515,0.821,0.426,0,s*pi/2)
  }
  base.finish(deck,'Platform base')
  const fixtures = p.finish(deck,'Platform fixtures')
  const screenDoors=screen.finish(fixtures,'Screen doors')
  sliding(screenDoors,0)
  return {hall,deck,stone,tiles,heading,destinations,diagram,stripe, signs:new Map<string,T.Material>()}
}
const templates=new WeakMap<Art,ReturnType<typeof template>>()

// A short, repeatable section of the two open-air stations. In the cutaway
// the far row of ribs stays on screen while the near half of the roof is off.
function canopy(m:Module,sunny:boolean,center:number,z:number,count:number) {
  const pitch=7.34,iron=sunny?'#687e87':'#1b514b',width=pitch*count
  const shade=print(paint(512,96,c=>{
    const rand=seeded(419)
    c.fillStyle='#bcdde8';c.fillRect(0,0,512,96)
    for(let j=0;j<3;j++)for(let i=0;i<512;i+=4){
      const h=53+Math.cos(i*.046+j)*9+Math.cos(i*.077+j)*7+rand()*6+j*9
      c.fillStyle=['#8cb2b3','#578c82','#4b7259'][j];c.fillRect(i,h,4,96)
    }
  }))
  m.panel(shade,center,3.67,z,width,7.32)
  m.box(iron,center,.316,z+.065,width,.616,.09)
  m.box(iron,center,1.135,z+.061,width,.082,.073)
  m.box(iron,center,5.716,z+.08,width,.248,.122)
  m.box(light,center,5.582,z+.092,width,.037,.13)
  const point=(u:number)=>3.37+1.921*Math.sin(u*pi)
  for(let j=0;j<count;j++) {
    const x=center+(j-count/2)*pitch
    m.box(iron,x,3.014,z+.074,.132,5.913,.148)
    for(let i=0;i<12;i++) {
      const dx=pitch/12,a=point(i/12),b=point((i+1)/12),u=x+(i+.5)*dx
      m.box(iron,u,(a+b)/2,z+.088,Math.hypot(dx,b-a)+.018,.126,.115,0,0,Math.atan2(b-a,dx))
      if(sunny)m.box('!#f9f7e7',u,(a+b)/2+.11,z+.061,Math.hypot(dx,b-a)+.015,.128,.158,0,0,Math.atan2(b-a,dx))
      else if(i%2)m.box(iron,u,2.915+(a+b)/4,z+.042,.053,5.83-(a+b)/2,.077)
    }
    if(sunny) {
      for(const s of sides) m.box('#879897',x+s*.59,3.463,z+.054,.085,3.213,.091,0,0,-s*.38)
    } else {
      m.box('#a15239',x,1.051,z+.073,.66,2.091,.217)
      m.box('#d6a45f',x,2.087,z+.103,.771,.165,.222)
      for(const s of sides) {
        const u=x+s*.632
        m.box(iron,u,3.151,z+.084,.503,.092,.168)
        m.box('!#ffdfa2',u,2.889,z+.083,.324,.454,.198)
        m.box(iron,u,2.641,z+.091,.403,.113,.184)
      }
    }
  }
}

function platformGates(fixtures:T.Object3D,id:string,stripe:T.Material) {
  const m=new Module(),pink=id==='SHT',blue=id==='OCP'
  const open=id==='SUN'||id==='DIS'
  if(open)canopy(m,id==='SUN',0,-8.354,11)
  fixtures.getObjectByName('Screen doors')!.scale.y=.653
  for(let j=-5;j<=5;j++) {
    const x=j*5
    m.box(steel,x,.469,-4.867,3.338,.859,.056)
    m.box(steel,x,1.625,-4.876,3.369,.044,.144)
    for(const s of sides)m.box(stripe,x+s*1.612,.873,-4.818,.136,1.66,.14)
    if(open)continue
    m.box(pink?'#9d7353':'#92a2ac',x,3.683,-6.11,4.99,.262,2.171)
    for(let k=-4;k<=4;k++)m.box(blue?'#5392a9':pink?'#c58f62':'#adafaa',
      x+.455*k,3.439,-6.193,.169,.275,2.196)
    if(pink) {
      m.pipe('#7a573c',x,3.265,-6.032,1.434,.121)
      m.pipe('#332929',x,3.18,-6.032,.981,.051)
    }
    m.box(light,x,3.164,-5.327,3.886,.053,.154)
    m.box(steel,x+2.435,3.241,-4.87,.091,.994,.13)
  }
  m.finish(fixtures,'Open platform gates')
}

export function station(art: Art, id: string, name: string, toward: string, platform: number) {
  const model=templates.get(art) ?? template(art)
  templates.set(art,model)
  const hall=model.hall.clone(), deck=model.deck.clone()
  hall.name=id+' concourse'
  if(id==='MKK')mkkHall(hall,model.stone)
  deck.name=id+' platform'
  const fixtures=deck.getObjectByName('Platform fixtures')!
  if(['MKK','KOT','TAW','SHT','OCP','SUN','DIS'].includes(id)) platformGates(fixtures,id,model.stripe)
  if(id==='DIS') {
    const m=new Module()
    canopy(m,false,0,-5.748,7)
    m.finish(hall,'Arcade')
  }
  const key=id as keyof typeof stations
  const split=id==='HOK'||id==='KOW'
  if(split||id==='AIR')hall.getObjectByName('Fare barriers')!.removeFromParent()
  if(split)branchGates(hall)
  const terminal=id==='AIR'?[terminalCorridor(hall,false),terminalCorridor(hall,true)]:[]
  if(terminal.length)hall.getObjectByName('Hall stairs')!.removeFromParent()
  const primary=defaultLeg(key).line
  const diagrams=new Map<RailLine,T.Material>()
  for(const line of Object.keys(railLines) as RailLine[]) {
    if((railLines[line].stops as readonly string[]).includes(id)) diagrams.set(line,routeMap(line,id))
  }
  const bindings=new Map<T.Material,T.Material>([
    [model.tiles,tile(key)], [model.heading,panel(name,stations[key].en)],
  ])
  const arrows:T.Mesh[]=[], stripes:T.Mesh[]=[], maps:T.Mesh[]=[]
  for(const group of [hall,deck]) group.traverse(o=>{
    if(!(o instanceof T.Mesh)) return
    if(o.material===model.destinations) arrows.push(o)
    else if(o.material===model.stripe) stripes.push(o)
    else if(o.material===model.diagram) maps.push(o)
    else o.material=bindings.get(o.material)??o.material
  })
  if(diagrams.size>1) {
    const legend=new Module()
    for(const [i,map] of [...diagrams.values()].entries())
      legend.panel(map,(diagrams.size>2?4.57:6.25)+3.36*Math.floor(i/2),1.09-.487*(i%2),-5.656,3.31,.474)
    legend.finish(hall,'Interchange lines')
  }
  function direction(terminal:string,number:number,line:RailLine=primary) {
    const service=railLines[line]
    const cn=terminal.replace(/^往/,'')
    const id=line+'/'+number+'/'+cn
    let sign=model.signs.get(id)
    if(!sign) {
      const en=[service.forward,service.reverse].find(t=>t.toward===cn)?.en ?? ''
      const background={TML:'#78382b',ISL:'#055487',TWL:'#202e41',EAL:'#205577',SIL:'#596309',
        TCL:'#a55311',AEL:'#006b72',DRL:'#a72d63'}
      sign=panel(number+'  往'+cn,service.en+'  /  '+en,background[line])
      model.signs.set(id,sign)
    }
    if(!model.signs.has(line)) model.signs.set(line,new T.MeshBasicMaterial({color:service.color}))
    for(const stripe of stripes) stripe.material=model.signs.get(line)!
    for(const arrow of arrows) arrow.material=sign
    for(const map of maps) map.material=diagrams.get(line)!
  }
  direction(toward,platform)
  const flaps=sides.map(side=>hall.getObjectByName('Fare gate '+side)!)
  const express=split?flaps.map((flap,i)=>{
    const express=flap.clone()
    express.name='Express gate '+sides[i]
    hall.add(express)
    return express
  }):[]
  if(terminal.length)for(const flap of flaps)flap.removeFromParent()
  function barriers(gates:T.Object3D[],z:number,u:number) {
    gates.forEach((f,i)=>{f.scale.z=Math.max(.001,1-u);f.position.z=z+.82*sides[i]*u})
  }
  if(split)barriers(express,2.035,0)
  return {
    hall, platform:deck, diagrams, fixtures, direction,
    gate(open:number,lane=0,arriving=false) {
      barriers(flaps,0,lane?0:clamp(open))
      barriers(express,2.035,lane?clamp(open):0)
      terminal.forEach((group,i)=>group.visible=i===Number(arriving))
    },
    screen(open:number) { slide(deck,0,open) },
  }
}

// A signed stair flight compresses the transfer lobby. Only a paired transfer
// across the same island is level. Direction plates follow the actual train.
export function transferDeck(art:Art,next:Leg,height:number,map:T.Material) {
  const {from:id,line,platform}=next
  const m=new Module(), flat=height===0
  const service=railLines[line], tiles=tile(id)
  const low=Math.min(0,height),overpass=id==='SUN'&&height>0
  const start=3.38+(overpass ? .11:.17)*11.62, end=18.38-start
  const count=overpass?26:18,delta=(end-start)/count
  const level=(x:number)=>changeLevel(id,(x-3.38)/11.62,height)
  const paver=new T.MeshLambertMaterial({map:repeated(art.mosaic,6,3),color:'#c1bfb9'})
  m.box(paver,(start-7)/2,-.094,0,start+7,.188,8.4)
  m.box(paver,(end+26)/2,level(end)-.094,0,26-end,.188,8.4)
  m.box(ink,9,low-.411,0,32,.518,8.34)
  m.box(new T.MeshLambertMaterial({map:repeated(tiles.map!,13,3)}),9,2.13+low/2,-4.31,32,6.5-low,.3)
  if(id==='SUN')canopy(m,true,9.19,-4.148,5)
  else {
    m.box(ink,9,4.84,-4.099,32,.467,.25)
    m.box(light,9,4.603,-3.937,32,.064,.092)
  }
  for(let i=0;i<count;i++){
    const x=start+(i+.5)*delta, y=level(x)
    m.box(flat?'#b29e84':'#596567',x,y-.227,0,delta,.454,8.4)
    m.box(flat?'#beb5a3':'#9eaca9',x,y-.016,0,delta-.024,.034,8.39)
    if(!flat)m.box(amber,x-Math.sign(level(x+.12)-level(x-.12))*delta*.419,y+.006,0,.036,.015,8.38)
    if(i%4===2) {
      m.box('!'+service.color,x,y+.013,1,.344,.021,.186)
      for(const s of sides)m.box('!'+service.color,x+.107,y+.017,1+s*.126,.072,.022,.336,0,-s*.61)
    }
  }
  for(const x of [-3,2,16.52,21.5]) {
    const y=level(x)
    m.box(tiles,x,1.937+y,-3.314,1.143,4.014,.885)
    m.box(ink,x,.243+y,-3.314,1.155,.493,.892)
    m.panel(panel(stations[id].name,stations[id].en),x,1.99+y,-2.854,1.069,.436)
  }
  const stops=overpass?[start,8.644,9.736,end]:[start,end]
  for(const z of [-2.75,3.43]) {
    for(let j=1;j<stops.length;j++){
      const a=stops[j-1],b=stops[j],rise=level(b)-level(a)
      m.box(steel,(a+b)/2,.93+(level(a)+level(b))/2,z,Math.hypot(rise,b-a),.066,.093,0,0,Math.atan2(rise,b-a))
      const n=Math.ceil((b-a)/1.2)
      for(let i=0;i<=n;i++) {
        const x=a+(b-a)*i/n
        m.pipe(steel,x,.463+level(x),z,.062,.926)
      }
    }
  }
  const toward=service.forward.toward===next.toward ? service.forward:service.reverse
  const y=3.65+low*.517+(overpass ? .467:0)
  m.box(ink,9.19,y,-4.044,7.27,1.414,.21)
  m.panel(panel('轉車  '+service.name+'  →','Interchange  /  '+service.en,service.color,
    line==='SIL'||line==='EAL'?ink:white),8.062,y,-3.917,4.764,1.163)
  m.panel(print(label(platform+'  往'+toward.toward,toward.en,'#fff6da','#1d2b3f',298)),11.68,y,-3.917,2.264,1.067)
  m.panel(map,height>0?7.64:9.19,y-1.21,-3.917,5.28,.859)
  return m.finish(new T.Group(),id+' change to '+line,stations[id].x)
}
