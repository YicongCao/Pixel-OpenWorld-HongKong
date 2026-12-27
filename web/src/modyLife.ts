import * as T from 'three'
import { actor } from './actor'
import { Module, type Art } from './art'
import type { Game } from './journey'
import { gap, local } from './road.ts'
import { lines } from './transit.ts'
import { ease, hotelActivity, shopping, stopActivity, track, transfers, type ModyStop, type Walk } from './modyActivity.ts'
import type { ModyScene } from './modySound.ts'

const brass='#ce9d5e', rubber='#292938', sides=[-1,1], pi=Math.PI

function trolley(group:T.Group){
  const m=new Module()
  m.box('#903735',0,.229,0,.874,.072,.887)
  m.box(brass,0,.184,0,.902,.052,.918)
  for(const side of sides) {
    for(const v of [-.346,.346]){
      m.pipe(rubber,.342*side,.081,v,.16,.083,0,pi/2)
      m.pipe(brass,.362*side,.081,v,.058,.072,0,pi/2)
    }
    m.pipe(brass,.412*side,.93,.311,.067,1.341)
    m.box(brass,.415*side,.46,.311,.038,.395,.056)
  }
  for(let i=-5;i<=5;i++) {
    const a=i*pi/11
    m.box(brass,.412*Math.sin(a),1.585+.385*Math.cos(a),.311,.143,.062,.064,0,0,-a)
  }
  m.pipe('#f3cf87',0,1.99,.311,.087,.058)
  return m.finish(group,'Mody · bell cart')
}
function luggage(group:T.Group){
  const m=new Module()
  for(const s of sides) {
    m.pipe(rubber,s*.161,.051,0,.097,.208,pi/2)
    m.box('#dde0cc',s*.081,.887,0,.029,.4,.029)
    m.box('#653e36',s*.179,.405,0,.068,.599,.306)
  }
  m.box(rubber,0,1.091,0,.22,.043,.04)
  m.box('#8b3933',0,.404,0,.448,.652,.231)
  m.box('#e06b42',0,.412,0,.415,.622,.281)
  for (let j=-2;j<=2;j++)m.box('#ef8a4e',.074*j,.41,.144,.039,.512,.023)
  m.box('#ffd77d',0,.338,0,.428,.049,.307)
  m.box('#fce9bd',.116,.697,.159,.095,.138,.015,0,0,.235)
  return m.finish(group,'Mody · checked luggage')
}

// Hinged shaft at the hand. As the ribs fold, lower the tip to the side
// while the narrow fabric bundle pivots down in front of the coat.
function umbrella(group:T.Group,colour:string){
  const pivot=new T.Group()
  group.add(pivot)
  const mast=new Module(),cover=new Module()
  mast.pipe('#cfd2ca',0,.44,0,.023,1.073)
  mast.pipe(rubber,0,0,0,.054,.214)
  mast.box(rubber,.042,-.1,0,.104,.037,.043)
  mast.finish(pivot,'Mody · handle')
  const roof=new T.CylinderGeometry(.02,.598,.218,10)
  cover.add(roof,colour,0,-.109,0,1,1,1)
  for(let i=0;i<10;i++){
    const a=2*pi*i/10
    cover.box('#ffe2b3',Math.sin(a)*.565,-.216,Math.cos(a)*.565,.379,.036,.031,0,a)
    cover.box('#eddebf',Math.sin(a)*.295,-.112,Math.cos(a)*.295,.018,.016,.635,.351,a)
  }
  const ribs=cover.finish(pivot,'Mody · folding canopy')
  ribs.position.y=.937
  return (person:Walk|undefined,yaw:number,open:number,wet:number) => {
    pivot.visible=!!person && wet>.03 && person.alpha>.22
    if(!person||!pivot.visible)return
    const k=wet*open
    pivot.position.set(person.u+.252,1.26+.09*k,person.v+.144)
    pivot.rotation.set(0,yaw,-2.94*(1-ease(k,0,.88))+k*.169,'YXZ')
    ribs.scale.set(.092+.908*k,2.97-1.97*k,.092+.908*k)
  }
}

function traveller(group:T.Group,art:Art,row:number,h:number){
  const draw=actor(group,art,row,h)
  draw.mesh.name='Mody · pedestrian'
  draw.mesh.material.alphaHash=true
  draw.mesh.material.alphaTest=.025
  return (q:Walk & {y?:number}|undefined, yaw:number,face=1) => {
    if(!q||q.alpha<=0){draw.hide();return 0}
    const dir=q.move?q.du*Math.cos(yaw)-q.dv*Math.sin(yaw):face
    draw.mesh.material.opacity=q.alpha
    draw(q.u,q.v,dir<0?'left':'right',q.distance,q.move,q.y??.22,yaw,false,q.alpha>.7)
    return 1
  }
}

function lobby(group:T.Group,art:Art) {
  const porter=traveller(group,art,1,1.736),guest=traveller(group,art,3,1.637)
  const guestOut=traveller(group,art,0,1.72)
  const parasol=umbrella(group,'#37bcb1'),cart=trolley(group),bag=luggage(group)
  return (time:number,angle:number,state:ModyScene)=>{
    const a=hotelActivity(time)
    const person=a.guest??a.leaving, base=lines.h2k.stops[1]
    state.hotelTime=a.t
    state.load=a.load
    state.canopy=a.open
    if(person) state.shelter=local(base,person.u,person.v)
    parasol(person,angle,a.open,state.wet)
    cart.visible=!!a.cart
    if(a.cart) cart.position.set(a.cart.u,.22,a.cart.v)
    bag.visible=!!a.bag
    if(a.bag) {
      const {u,v,lift}=a.bag
      bag.position.set(u,.22+lift,v)
      bag.rotation.z=a.guest?.move && a.load===0 ? -.062 : -.18*Math.sin(a.load*pi)
      const rolling=a.load===1 ? a.porter : a.load===0 ? a.guest : null
      state.wheels={...local(base,u,v),distance:rolling?.distance??0}
    }
    return porter(a.porter,angle,-1)+guest(a.guest,angle)+guestOut(a.leaving,angle,-1)
  }
}

function platform(parent:T.Object3D,art:Art,stop:ModyStop) {
  const base=lines[stop].stops[1],isHotel=stop==='h2k'
  const group=new T.Group()
  group.name='Mody · '+stop+' people'
  group.position.set(base.x,0,base.z)
  group.rotation.y=base.yaw
  group.visible=false
  parent.add(group)
  const desk=isHotel?lobby(group,art):null
  const meet=traveller(group,art,0,1.681)
  const sign=new Module()
  sign.box('#684d3c',0,0,0,.612,.33,.03)
  sign.box('#f9e8bc',0,0,.025,.577,.283,.025)
  for(const s of sides)sign.box('#b97456',s*.228,-.124,.05,.075,.102,.061)
  // The greeter's fold-out card has a hand-drawn orange flower.
  for(let j=0;j<6;j++){
    const a=j*pi/3
    sign.box('#dc6240',.061*Math.cos(a),.061*Math.sin(a),.044,.089,.05,.014,0,0,a)
  }
  sign.box('#e0b147',0,0,.063,.062,.062,.016)
  const card=sign.finish(group,'Mody · welcome card')
  const walkers=[traveller(group,art,2,1.653),traveller(group,art,3,1.586)]
  const rain=umbrella(group,'#bb4e47')
  return (g:Game,yaw:number) => {
    group.visible=!g.rail && gap(base,g.p)<86
    if(!group.visible)return
    const angle=yaw-base.yaw
    const {age,friend,stopped,meeting}=stopActivity(stop,g.clock,g.hour)
    const state:ModyScene={stop,yaw,stopped,meeting,waiting:0,canopy:0,wet:g.rainAmount,load:0,hotelTime:0}
    let count=meet(friend,angle)
    card.visible=!!friend && friend.alpha>.4
    if(friend){
      card.position.set(friend.u,1.19+.33*meeting,friend.v+.15)
      card.rotation.set(-.41*(1-meeting),angle,meeting*.1*Math.sin(3*age),'YXZ')
      if(friend.move)state.steps={...local(base,friend.u,friend.v),distance:friend.distance}
      else state.waiting++
    }
    if (desk) count+=desk(g.time,angle,state)
    const v=isHotel?-4.32:-4.66
    // A pair check the route behind the canopy, then walk back together.
    // Never reuse the front queue or the alighting lane in passengers.ts.
    for(const [i,draw] of walkers.entries()){
      const t=(g.time+(isHotel?13:29))%53
      const u=5.49+i*1.13
      const q=(!i||g.day%7>=5||g.hour<22.4&&g.hour>=7) ? track(t,[
        [0,24+i*1.23,v],[13,u,v],[28,u,v],[43,24+i*1.23,v],
      ]) : undefined
      count+=draw(q,angle,i?-1:1)
      if(!i)rain(q,angle,1-ease(t,9.8,11.2)+ease(t,30.9,32.4),state.wet)
      if(q&&!q.move) state.waiting++
      if(!state.steps && q?.move)state.steps={...local(base,q.u,q.v),distance:q.distance}
    }
    return {modyCrowd:count,modyScene:state}
  }
}

function arcade(scene:T.Object3D,art:Art){
  const root=new T.Group(), shop=new T.Group()
  root.name='Mody · galleries and footbridge'
  scene.add(root)
  const base=lines.h2k.stops[1]
  shop.position.set(base.x,0,base.z)
  shop.rotation.y=base.yaw
  root.add(shop)
  const pair=[0,3].map((row,i)=>{
    const m=new Module(),draw=traveller(shop,art,row,1.68-i*.074)
    m.box(i?'#d8b282':'#8b5255',0,.545,0,.397,.38,.19)
    m.box(i?'#f6dcba':'#be6c6f',0,.547,.091,.373,.337,.026)
    for(const s of sides) m.box(brass,s*.092,.793,0,.02,.133,.02)
    m.box('#e6cfad',0,.857,0,.203,.026,.027)
    const bag=m.finish(shop,'Mody · paper bag')
    return (g:Game,yaw:number)=>{
      const q=shopping(g.time,i)
      bag.visible=!!q&&q.alpha>.26
      if(q){
        const raise=(q.move?0:.26)*ease(q.distance,6,9)
        bag.position.set(q.u+(i?.35:-.35),.22+raise,q.v+.155)
        bag.rotation.z=q.move?.15*Math.sin(q.distance*4.33):0
      }
      return draw(q,yaw-base.yaw,i?-1:1)
    }
  })
  const bridge=transfers.flatMap((route,k)=>Array.from({length:4},(_,i)=>({
    draw:traveller(root,art,(i+2*k)%4,1.58+.071*((i+3*k)%4)),route,i,
  })))
  return (g:Game,yaw:number)=>{
    const p=g.p
    root.visible=!g.rail&&p.x>24&&p.x<317&&p.z> -531&&p.z< -270
    if(!root.visible)return 0
    shop.visible=g.hour>=9&&g.hour<22.6&&gap(base,p)<91
    let count=shop.visible?pair[0](g,yaw)+pair[1](g,yaw):0
    const density=g.hour<6?1:g.hour>22.6?2:g.day%7>=5?4:3
    for(const {draw,route,i} of bridge){
      const q=i<density ? route(g.clock,i) : undefined
      if(!q||Math.hypot(q.u-p.x,q.v-p.z)>64){draw(undefined,yaw);continue}
      // Let white hat remain legible as the foreground lane passes in
      // front of the camera, including the two turns at the stair heads.
      const side=(q.u-p.x)*Math.cos(yaw)-(q.v-p.z)*Math.sin(yaw)
      const depth=(q.u-p.x)*Math.sin(yaw)+(q.v-p.z)*Math.cos(yaw)
      if(depth>0&&depth<2.3&&Math.abs(q.y-p.y)<1.4)
        q.alpha*=.28+.72*ease(Math.abs(side),.21,.96)
      count+=draw(q,yaw)
    }
    return count
  }
}

export function modyLife(scene:T.Object3D, art:Art) {
  const mody=platform(scene,art,'h2k'),stars=platform(scene,art,'h1')
  const pass=arcade(scene,art)
  return (g:Game,yaw:number) => {
    const hotel=mody(g,yaw),shore=stars(g,yaw)
    return {modyCrowd:pass(g,yaw)+(hotel?.modyCrowd??0)+(shore?.modyCrowd??0),
      modyScene:hotel?.modyScene??shore?.modyScene??null}
  }
}
