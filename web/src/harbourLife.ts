import * as T from 'three'
import { actor } from './actor'
import { type Art, Module, shade } from './art'
import { market, shops } from './haiphongLayout'
import { benches as benchPositions } from './harbourLayout'
import { local } from './road'
import { ground } from './walk'

type Person = ReturnType<typeof actor>
type Key = [time: number, x: number, z: number]
const { lerp, smoothstep, euclideanModulo: mod } = T.MathUtils
const pulse = (t: number,a: number,b: number,c: number,d: number) =>
  smoothstep(t,a,b)-smoothstep(t,c,d)
const iron = '#34444c', rubber = '#292132'

// Absolute times let a return from a bus/window cut resume each scene mid-action.
// Repeated coordinates are deliberate holds. The walk cycle measures arc length.
function follow(draw: Person, path: Key[], t: number, yaw: number, sit = false, face = 1) {
  let distance = 0
  for (let i=1; i<path.length; i++) {
    const [a,x,z] = path[i-1], [b,u,v] = path[i]
    const length = Math.hypot(u-x,v-z)
    if (t>b && i<path.length-1) {
      distance += length
      continue
    }
    const k = T.MathUtils.clamp((t-a)/(b-a),0,1)
    const right = length===0 ? face*Math.cos(yaw) : (u-x)*Math.cos(yaw)-(v-z)*Math.sin(yaw)
    draw(lerp(x,u,k),lerp(z,v,k),right<0 ? 'left' : 'right',distance+k*length,
      length>0 && !sit,ground+(sit ? 0.48 : 0),yaw,sit,draw.mesh.material.opacity>0.61)
    break
  }
}

function visitor(scene: T.Object3D, art: Art, row: number, name: string, fade=false) {
  const draw=actor(scene,art,row%4,1.6+(row*11%23)*0.01)
  draw.mesh.name=name
  draw.mesh.material.color.set(['#ffe4cf','#e4f5ff','#ffdcc8','#e3f6e4','#fff8f3'][row%5])
  if (fade) {
    draw.mesh.material.alphaTest=0.025
    draw.mesh.material.alphaHash=true
  }
  return draw
}

// A short wave through the clear central pier opening, then three separate flows.
// The 164s scenic ferry loop is an animation cue, not a real sailing schedule.
function arrivals(scene: T.Object3D, art: Art) {
  const group = Array.from({length:9},(_,i)=>{
    const row=Math.floor(i/3), lane=i%3-1, x=266+lane*0.96
    const draw=visitor(scene,art,i,'Pier · arriving traveller',true)
    const path:Key[]=[[0,x,51.04],[2.9,x,47.49],[4.55,x+lane*1.12,45.89+lane*1.34]]
    if (lane<0) path.push([19.5,242.11,44.55],[29.3,242.11,31.32],[30.58,242.11,31.32],[59,242.11,-8.4])
    else if (lane>0) path.push([21.75,291.92,47.23],[25.02,293.13,42.9+row*1.03],[31.17,293.13,42.9+row*1.03],
      [34.8,291.19,39.81],[72,291.19,-7.71])
    else path.push([7.29,262.81,45.9],[16.05,250.27,46.35],[21.82,244.63,46.35],
      [40.6,244.63,68.96])
    return { draw,path,delay:row*3.1+Math.abs(lane)*0.84+(lane>0 ? 0.28 : 0) }
  })
  // Two pairs wait on the ticket-machine side of the through lane. One
  // heads for the machines while the other turns back towards the exit.
  const pairs=[259.76,260.78,272.03,273.16].map((x,i)=>{
    const z=48.74+.25*(i%2)
    const end=i<2?53.77:51.89
    const path:Key[]=[[0,x,z],[13,x,z],[18,x,end],[29,x,end],[34,x,z]]
    return {path,draw:visitor(scene,art,i+7,'Pier · meeting point')}
  })
  return (time:number,yaw:number) => {
    for(const [i,{draw,path}] of pairs.entries())
      follow(draw,path,mod(time+.74*i+8*Math.floor(i/2),34),yaw,false,i%2?-1:1)
    let count=0
    for (const {draw,path,delay} of group) {
      const t=mod(time+3-delay,164), end=path.at(-1)![0]
      if (t>=end) { draw.hide(); continue }
      draw.mesh.material.opacity=smoothstep(t,0,0.74)*(1-smoothstep(t,end-3.2,end))
      if (t<20.8) count++
      follow(draw,path,t,yaw)
    }
    return count
  }
}

function seating(scene:T.Object3D, art:Art) {
  const benches = new Module()
  const shadow = shade(art.contact)
  const pairs=benchPositions.map((z,i)=>{
    const x=287.1
    benches.panel(shadow,x,0.012,z,1.46,2.93,-Math.PI/2)
    for (let j=-2;j<=2;j++) {
      benches.box(j%2 ? '#b5744b' : '#965135',x+j*0.127,0.46,z,0.108,0.08,2.4)
      if (j>=0) benches.box('#a65f40',x-0.29-j*0.034,0.684+j*0.139,z,0.066,0.115,2.4,0,0,0.16)
    }
    for (const side of [-1,1]) {
      benches.box(iron,x,0.202,z+side*0.88,0.603,0.41,0.096)
      benches.box(iron,x-0.28,0.709,z+side*0.88,0.056,0.654,0.081,0,0,0.15)
      benches.box(iron,x,0.729,z+side*0.88,0.574,0.052,0.081)
    }
    const legs=new Module()
    for (const side of [-1,1]) {
      legs.box('#324453',0.234,0.534,side*0.126,0.41,0.129,0.14)
      legs.box('#3e4655',0.379,0.302,side*0.126,0.126,0.452,0.141,0,0,0.12)
      legs.box(rubber,0.465,0.079,side*0.126,0.255,0.135,0.162)
    }
    const knees=legs.finish(scene,'Harbour · seated legs',x,z)
    knees.position.y=ground
    const people=[-1,1].map((side,j)=>{
      const draw=visitor(scene,art,i+j+2,'Harbour · resting visitor')
      // The incoming visitor waits beside the bench while its occupant stands
      // and clears the seat on the opposite side. One pair stays near the pier.
      const lookout=i===0 ? 288.84 : 294.35
      const path:Key[]=[[0,x,z],[18,x,z],[18.65,x+0.69,z+side*0.3],
        [20.25,289.16,z+side*1.53],[25.83,lookout,z+side*6.49],
        [31.3,lookout,z+side*6.49],[36.82,289.24,z+side*1.67],
        [38.75,288.59,z+side*1.07],[42.24,288.59,z+side*1.07],
        [43.62,287.77,z+side*0.29],[44,x,z]]
      return {draw,path,offset:j*22}
    })
    return {people,knees,offset:i*8.2}
  })
  benches.finish(scene,'Harbour · timber benches').position.y=ground
  return (time:number,yaw:number)=>{
    let seated=0
    for (const {people,knees,offset} of pairs) {
      knees.visible=false
      for (const person of people) {
        const t=mod(time+offset+person.offset,44), sit=t<18
        if (sit) { seated++; knees.visible=true }
        follow(person.draw,person.path,t,yaw,sit,t>35 ? -1 : 1)
      }
    }
    return seated
  }
}

function portraits(scene:T.Object3D,art:Art) {
  // Keep each photo stop to one side of the clear through route.
  const stops=[5.61,-24,-67,-114,-174,-210,-264].map((z,i)=>{
    const visitorA=visitor(scene,art,i+1,'Harbour · photographer')
    const visitorB=visitor(scene,art,i+3,'Harbour · companion')
    const m=new Module()
    m.box('#242c35',0,0,0,0.056,0.224,0.127)
    m.box('!#94ddeb',-0.03,0,0,0.008,0.193,0.11)
    m.box('#73797a',0.032,0.069,0.027,0.012,0.059,0.045)
    m.box('#d99c78',-0.012,-0.082,-0.083,0.086,0.068,0.062)
    const phone = m.finish(scene,'Harbour · phone')
    const watch:Key[]=[[0,292.62,z+5.25],[4,293.78,z+0.72],[8.49,293.78,z+0.72],
      [10.79,292.11,z+0.64],[12.11,292.11,z-0.68],[16.8,292.11,z-0.68],
      [18.13,292.74,z+0.05],[22.9,292.74,z+0.05],[27.15,292.62,z+5.25]]
    const pose:Key[]=[[0,293.72,z+6.29],[5.11,294.74,z+1.39],[9.73,294.74,z+1.39],
      [11.52,294.58,z-0.72],[16.92,294.58,z-0.72],[18.85,293.23,z+0.98],
      [22.96,293.23,z+0.98],[27.15,293.72,z+6.29]]
    return {visitorA,visitorB,phone,watch,pose,offset:i*7.77}
  })
  return (time:number,yaw:number,dusk:number)=>{
    for (const {visitorA,visitorB,phone,watch,pose,offset} of stops) {
      const t=mod(time+offset,27.15)
      follow(visitorA,watch,t,yaw)
      follow(visitorB,pose,t,yaw,false,t>=9.73 && t<22.96 ? -1 : 1)
      const high=pulse(t,11.8,12.61,15.14+dusk,16.57)
      const review=pulse(t,17.34,18.79,21.96,22.84)
      const hand=visitorA.mesh.position
      phone.visible=t>9.73 && t<23.04
      phone.position.set(hand.x+0.31,ground+0.81+high*0.62+review*0.38,hand.z+0.18)
      phone.rotation.set(high*1.57,0,-0.46*(1-high)+0.24*review)
    }
  }
}

function marketRun(scene:T.Object3D,art:Art) {
  const clerk=visitor(scene,art,3,'Haiphong · handcart porter')
  const cart = new Module(), crate = new Module()
  cart.box('#336879',0,0.217,0,0.88,0.091,0.47)
  cart.box('#81a2a0',0,0.269,0,0.89,0.029,0.48)
  for (const s of [-1,1]) {
    cart.pipe(iron,-0.391,0.612,s*0.199,0.041,0.829)
    for (const dx of [-0.29,0.29]) cart.pipe(rubber,dx,0.106,0.19*s,0.212,0.069,Math.PI/2)
  }
  cart.pipe('#bc703a',-0.391,1.016,0,0.064,0.482,Math.PI/2)
  cart.panel(shade(art.contact),0,0.012,0,1.37,0.94,-Math.PI/2)
  const dolly=cart.finish(scene,'Haiphong · handcart',0,0,market.yaw)
  crate.box('#a24830',0,0.162,0,0.667,0.313,0.413)
  for (let i=0;i<3;i++) crate.box('#d68d4d',0,0.071+i*0.112,0,0.675,0.078,0.437)
  for (const dx of [-0.29,0.29]) crate.box('#eed095',dx,0.175,0,0.062,0.342,0.449)
  const load=crate.finish(scene,'Haiphong · fresh produce',0,0,market.yaw)
  const orange = new T.IcosahedronGeometry(0.5), layer = new Module()
  for (let i=0;i<15;i++) layer.add(orange,i%3 ? '#fb9a20' : '#ed6030',(i%5-2)*0.133,
    0.026*Math.cos(i),(Math.floor(i/5)-1)*0.139,0.142,0.145,0.134)
  const fruit=layer.finish(load,'Haiphong · oranges')
  // Cart travels in the shop setback. No stock is left in the walking strip.
  const src=23.02, dst=43.17, lane=10.87
  return (time:number,yaw:number,dusk:number)=>{
    const t=mod(time+6,52)
    const go=pulse(t,3,24,31,50.53)
    const x=lerp(src,dst,go)
    const collect=smoothstep(t,0.71,2.52), unload=smoothstep(t,25.41,27.51)
    const bend=pulse(t,0.47,1.04,2.31,2.92)+pulse(t,24.37,25.32,27.59,28.4)
    const body=local(market,x,lane)
    dolly.position.set(body.x,ground,body.z)
    const clerkPos=local(market,x-0.799+bend*0.26,lane-0.042)
    const returning=t>31 && t<50.53
    const right = Math.cos(market.yaw-yaw)*(returning ? -1 : 1)>0
    clerk(clerkPos.x,clerkPos.z,right ? 'right' : 'left',x,go>0 && go<1,ground,yaw)
    clerk.mesh.rotation.z=(right ? -1 : 1)*0.161*bend
    const release=smoothstep(t,28.2,30.4)
    const goods=local(market,t<28 ? x : dst,lane+0.37*(1-collect)+0.77*unload+0.67*release)
    load.position.set(goods.x,ground+0.282+0.37*(1-collect)+1.15*unload+
      0.397*(Math.sin(Math.PI*collect)+Math.sin(Math.PI*unload))-release,goods.z)
    // The produce supply dwindles towards dusk, leaving empty crates to collect.
    fruit.position.y=0.354-0.153*smoothstep(dusk,0.51,0.98)
    load.scale.y=smoothstep(t,0,0.51)*(1-release)
    load.visible=load.scale.y>0.01
  }
}

function marketVisitors(scene:T.Object3D, art:Art) {
  const passers = Array.from({length:13},(_,i)=>{
    const south=i>=9, draw=visitor(scene,art,i,'Haiphong · pedestrian',true)
    const path: Key[]=[]
    function point(t:number,section:typeof market,x:number,d:number) {
      const spot=local(section,x,d)
      path.push([t,spot.x,spot.z])
    }
    if (south) {
      const stop=[39.68,27.46,45.35,34.25][i-9]
      const arrive=3.7+(53-stop)/1.12
      point(0,market,market.crossing,5.47)
      point(3.7,market,market.crossing,9.47)
      point(arrive,market,stop,9.47)
      point(arrive+0.93,market,stop,10.06)
      point(arrive+8.1,market,stop,10.06)
      point(arrive+9.42,market,stop-0.72,9.47)
      point(58,market,3.2,9.47)
    } else {
      const towards=i%2===1, lane=towards ? -0.87 : 0.54
      point(0,market,1.17,lane)
      point(48,market,market.length,lane)
      const corner=towards ? 64.29 : 65.59
      point(101,shops,corner,lane)
      point(105,shops,corner,towards ? -3.97 : -5.36)
      point(105.66,shops,63.93,towards ? -3.97 : -5.36)
      if (!towards) {
        path.reverse()
        for (const key of path) key[0]=105.66-key[0]
      }
    }
    return {draw,path,period:south ? 64 : 112,offset:south ? (i-9)*15.3+8 : i*12.28}
  })
  return (time:number,yaw:number)=>{
    for (const {draw,path,period,offset} of passers) {
      const t=mod(time+offset,period), end=path.at(-1)![0]
      if (t>=end) { draw.hide(); continue }
      draw.mesh.material.opacity=smoothstep(t,0,0.86)*(1-smoothstep(t,end-1.19,end))
      follow(draw,path,t,yaw)
    }
  }
}

// Two flows past the J ramp and a pair waiting in the shade. Use a
// measured loop with rests behind the buildings rather than random spawns.
function transfers(scene:T.Group,art:Art){
  const quay=new T.Group()
  scene.add(quay)
  const paths:Key[][]=[
    [[0,223,-107],[57,223,-184],[64,224,-190],[67,224,-190]],
    [[0,222.95,-190],[23,223.1,-216],[38,224,-234],[40,224,-234],[43,225.1,-236]],
    [[0,224.82,-282],[47,224.82,-225],[76,225,-191]],
    [[0,223.8,-189],[40,223.8,-230],[46,223.8,-230],[82,223.8,-273]],
    [[0,222.37,-250],[22,222.37,-224],[27,222.37,-224],[48,222.37,-199]],
    [[0,224.3,-324],[40,224.3,-271],[58,224.3,-250]],
  ]
  const walkers=paths.map((path,i)=>({path,draw:visitor(quay,art,i+1,'Salisbury · interchange',true)}))
  const portraits=[0,1,2].map(i=>visitor(scene,art,i+2,'Clock tower · poolside'))
  const waiting=[0,1].map(i=>visitor(quay,art,i,'Salisbury · waiting'))
  return (time:number,yaw:number,x:number,z:number)=>{
    // At the pool two visitors pause on the palm-side bench, while a
    // companion goes to the midpoint of the plaza to frame the tower.
    if(x>226&&x<311&&Math.abs(z-19)<73){
      portraits[0](260.52,22.12,'right',0,false,ground+.58,yaw,true,false)
      portraits[1](261.43,22.12,'left',0,false,ground+.58,yaw,true,false)
      follow(portraits[2],[[0,261.5,20.19],[6,260.06,13.65],[16,260.06,13.65],
        [21,261.5,20.19],[29,261.5,20.19]],time%29,yaw)
    }else for(const draw of portraits)draw.hide()
    quay.visible=Math.abs(x-224)<105&&z< -49&&z> -392
    if(!quay.visible)return
    walkers.forEach(({path,draw},i)=>{
      const end=path.at(-1)![0],t=mod(time+[6,22,10,9,18,4][i],end+12)
      if(t>=end){draw.hide();return}
      draw.mesh.material.opacity=smoothstep(t,0,1.8)*(1-smoothstep(t,end-2.2,end))
      follow(draw,path,t,yaw)
    })
    waiting.forEach((draw,i)=>draw(219.91,-219.97-i*5.37,i?'left':'right',0,false,ground+.49,yaw,true,false))
  }
}

export function harbourLife(scene:T.Object3D, art:Art) {
  const crowd=new T.Group()
  crowd.name='Harbour and Haiphong · street life'
  scene.add(crowd)
  const ferry=arrivals(crowd,art), rest=seating(crowd,art), photographs=portraits(crowd,art)
  const change=transfers(crowd,art)
  const produce=marketRun(crowd,art), shoppers=marketVisitors(crowd,art)
  return (time:number,yaw:number,dusk:number,x:number,z:number)=>{
    change(time,yaw,x,z)
    photographs(time,yaw,dusk)
    produce(time,yaw,dusk)
    shoppers(time,yaw)
    return {arrivals:ferry(time,yaw),seated:rest(time,yaw)}
  }
}
