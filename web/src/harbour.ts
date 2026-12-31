import {austinBelow} from './austin'
import { unpaid } from './unpaid'
import { inUnpaid } from './unpaidLayout'
import { streetName, layby } from './eastForecourt'
import * as T from 'three'
import { Module, type Art, label, paint, print, repeated, seeded } from './art'
import { ground as g } from './walk'
import { eastTst } from './transit'
import { harbourBelow, jTop, northTrees, passageY, southLift, southTrees } from './harbourLayout'
import { stopPole, vegetation } from './avenue'
import { lamp, railing } from './furniture'
import { haiphong } from './haiphong'
import { salisbury } from './salisbury'
import { waterfront } from './waterfront'
import { harbourLife } from './harbourLife'
import { type Game } from './journey'

const pi = Math.PI, nickel='#8b9d9b', blue='#194b5a', ivory='#f4efda', red='#b53646', light='!#fff1bd'
const board=(name:string,en:string,bg=blue)=>print(label(name,en,ivory,bg))
function ocean(scene:T.Group) {
  const rng=seeded(1919)
  const water=paint(256,256,c=>{
    c.fillStyle='#37758a'
    c.fillRect(0,0,256,256)
    for(let i=0;i<1800;i++) {
      const y=rng()*256, x=rng()*256, w=2+rng()*19
      c.fillStyle=['#214a6a52','#88d5d64c','#57949573','#499ba871','#2354706b'][i%5]
      c.fillRect(x,y,w,rng()*3)
    }
  })
  const sea=new T.MeshLambertMaterial({map:repeated(water,12,6),side:T.DoubleSide})
  const m=new Module()
  m.panel(sea,440,-.65,-103,714,288,-pi/2,pi/2)
  m.panel(sea,219,-.65,161,154,154,-pi/2)
  const channel=new T.MeshLambertMaterial({map:repeated(water,27,24),side:T.DoubleSide})
  m.panel(channel,374,-.788,231,1032,880,-pi/2)
  m.box('#526165',295.91,-.73,-115,.18,1.8,398)
  for(let z=-310;z<84;z+=5.1) m.box('#5f665f',296.14,-.44,z,.42,1.25,.48)
  m.finish(scene,'Victoria Harbour · quayside')
  // Fill the water beyond the former overview rectangle. Only used
  // offshore, below both tidal surfaces, never inside the cross-harbour bore.
  const outer=new T.MeshLambertMaterial({map:repeated(water,68,49)})
  const tide=new T.Mesh(new T.PlaneGeometry(2460,1760),outer)
  tide.rotation.x=-pi/2
  tide.position.set(348,-.875,366)
  scene.add(tide)
  const highlights=new Module()
  for(let i=0;i<2600;i++) {
    const x=297+rng()*94,z=rng()*440-323
    highlights.box(i%8===0?'!#d7ecd5':i%3?'#68a7b5':'#407387',x,-.626,z,.09+rng()*.28,.01,.35+rng()*2.7)
  }
  const strip=highlights.finish(scene,'Victoria Harbour · glints')
  return (time:number,aboard:boolean) => {
    tide.visible=aboard
    if(aboard)outer.map!.offset.set(time*.004%1,time*.012%1)
    sea.map!.offset.set((time*.008)%1,(time*.002)%1)
    channel.map!.offset.set((time*.004)%1,(time*.012)%1)
    strip.position.set(Math.sin(time*.8)*.26,Math.sin(time*1.59)*.016,Math.sin(time*.37)*1.5)
  }
}

function esplanade(scene:T.Group,art:Art) {
  const m=new Module()
  const paving=(w:number,d:number,color:string)=>new T.MeshLambertMaterial({map:repeated(art.paving,w/3.5,d/3.5),color})
  const road=new T.MeshLambertMaterial({map:repeated(art.asphalt,54,1.5)})
  // A continuous lower slab covers the setbacks between the survey lots.
  m.panel(paving(405,135,'#bba994'),153,-.045,-124,405,135,-pi/2,pi/2)
  m.panel(paving(365,137,'#bba994'),37,-.063,-175,365,137,-pi/2,pi/2)
  m.panel(paving(65,60,'#a49686'),190,g-.046,51.25,65,60,-pi/2)
  m.panel(paving(16,18,'#aaa293'),219,g-.019,26.65,16,18,-pi/2)
  m.panel(paving(68,7,'#e8d2af'),28,.18,-22,68,7,-pi/2)
  m.panel(paving(85,168,'#c3b4a3'),-5,-.07,-67,85,168,-pi/2)
  m.panel(road,217,-.045,3.5,54,24,-pi/2)
  m.panel(road,233.4,.002,-142,452,11.8,-pi/2,pi/2)
  // Leave the Mody Road turn open on the north side.
  for(const [a,b] of [[-368,-347],[-326,-7]])
    m.panel(paving(b-a,7,'#e2e3df'),224,g,(a+b)/2,b-a,7,-pi/2,pi/2)
  m.panel(paving(66,7,'#dfdbd3'),224,g,51,66,7,-pi/2,pi/2)
  m.panel(paving(6.2,7,'#d6d2c0'),224,g,14.9,6.2,7,-pi/2,pi/2)
  m.panel(paving(452,56.7,'#f5e5c6'),267.65,g,-142,452,56.7,-pi/2,pi/2)
  // Stitched corner. This wedge connects the east walk to the north walk.
  m.panel(paving(6,5.4,'#e1ded5'),223.5,g,-4.3,6,5.4,-pi/2)
  for(let z=-316;z<80;z++) {
    if(z<-13 || z>14) m.box('#cac1a9',227.5,g*.5,z,.21,g,.981)
    m.box('#b5af9b',239.3,g*.5,z,.21,g,.981)
    if(z%5===0 && (z<-17 || z>14)) {
      for(const x of [231.72,235.4]) m.box('#e1ddd0',x,.014,z,.11,.012,2.66)
      for(const x of [228.3,228.52,238.61,238.82]) {
        if(x<229 && z<-219 && z>-245 || Math.abs(z-22)<4) continue
        m.box('#ecc054',x,.015,z,.105,.01,5)
      }
    }
  }
  for(let i=0;i<17;i++) m.box('#ccac64',232+(i-6)*.61,.018,21.6,.33,.013,2.65)
  m.box('#c6b899',233.4,.08,21.6,1.32,.16,3.1)
  for(const z of [19.8,23.4]) {
    m.pipe('#383d40',233.4,.6,z,.13,1.2)
    m.pipe('!#ffda44',233.4,.84,z,.15,.36)
  }
  for(let i=0;i<6;i++) {
    const a=i*.23+.17
    m.box('#e0e0ce',218.5+15.2*Math.sin(a),.013,-9+15.2*Math.cos(a),2.3,.017,.12,0,a)
  }
  for(let i=-300;i<=70;i+=6) {
    m.box('#a49178',291.4,g+.003,i,8.82,.005,.094)
    for(const x of [288.5,294.3]) {
      m.box('#a28e76',x,g+.003,i+3,.11,.005,5.96)
      m.box('#d0b88f',x,g+.01,i,.58,.01,.58,0,pi/4)
    }
  }
  m.finish(scene,'Salisbury · road and promenade')
  let near!:T.Group
  const {tree}=vegetation(art)
  for(const [side,zs] of [[false,northTrees],[true,southTrees]] as const) {
    const kit=new Module()
    for(const z of zs) {
      tree(kit,-z,side?12.8:-1,Math.abs(z)*127)
      lamp(kit,-z-2,side?pi:0,side?11.98:-.16)
    }
    const spans=side ? [[32,68],[83,122],[153,180],[188,198],[257,284]] :
      [[32,70],[78,122],[153,180],[188,215],[257,284]]
    for(const [a,b] of spans)railing(kit,a,b,side?11.98:-.18)
    const edge=kit.finish(scene,'Salisbury · trees '+Number(side),227.5,0,pi/2)
    if(side)near=edge
  }
  const stop=new Module()
  layby(stop,art)
  stopPole(stop,1.8,-.47,eastTst.x,eastTst,['梳士巴利道','Salisbury Rd'],'H2  H2K')
  const marker=board('巴 士 站','BUS STOP','#555861')
  stop.panel(marker,0,.022,1.8,4.6,1.55,-pi/2)
  stop.box('#eee9d9',0,.012,3.18,17,.015,.1)
  for(const x of [-8.5,8.5]) stop.box('#eee9d9',x,.012,1.78,.13,.015,2.9)
  stop.finish(scene,'Salisbury · H2 001587',227.5,eastTst.z,pi/2)
  return near
}

function subway(top:T.Group, below:T.Group, art:Art) {
  const {x,z}=jTop
  const j=new Module()
  for(const side of [-1,1]) {
    j.box('#bdb5ab',0,.6,side*1.55,4,1.2,.25)
    j.pipe(nickel,-1.69,1.77,side*1.53,.17,3.54)
    j.pipe(nickel,1.7,1.77,side*1.53,.17,3.54)
    j.box(nickel,0,1.26,side*1.55,4.17,.083,.092)
  }
  j.box('#2b4751',0,3.47,0,4.9,.28,3.68)
  j.box('#9cabaa',0,3.68,0,4.74,.17,3.61)
  j.box(blue,0,2.99,1.602,4.11,.8,.12)
  j.panel(board('尖東站　J','East Tsim Sha Tsui'),0,2.99,1.687,3.42,.776)
  j.panel(board('尖東站　J','East Tsim Sha Tsui'),-1.98,2.91,0,3.03,.82,0,-pi/2)
  j.box(light,0,3.3,0,3.6,.065,.18)
  streetName(j)
  j.finish(top,'J · station entrance',x,z).position.y=g

  const {x:lx,z:lz}=southLift
  const cabin=new Module()
  for(const side of [-1,1]) {
    for(const px of [-1.22,1.22]) cabin.box(nickel,px,0,side*1.28,.14,12,.14)
    cabin.box('#426572',0,0,side*1.26,2.54,12,.065)
    cabin.box('#d6e1df',0,1.27,side*1.31,2.59,2.08,.043)
    cabin.panel(board('升降機','Lift'),0,2.57,side*1.35,2.48,.74,0,side>0?0:pi)
  }
  cabin.box('#334b4f',0,3.32,0,3.05,.32,3.12)
  cabin.finish(top,'Salisbury · south lift',lx,lz).position.y=g
  const m=new Module()
  // Underground cutaway: continuous plinth, ceiling beams, and the lift guide rails.
  m.box('#26363d',241,-8.36,-190.6,48,6.9,6.3)
  m.box('#465661',245,-5.16,-190.6,19,1.49,4.57)
  m.box('#23303d',238,-2.44,-193.96,39,10.9,1.37)
  m.box('#3a4e51',233,-6.04,-190.92,6,3.12,3.23)
  for(let i=0;i<14;i++){
    const t=i/14
    m.box('#43525a',224.44+12*t,-5.47+2.16*(1-t),z,.912,1.12+4.32*(1-t),3.23)
  }
  for(const side of [-1,1]) {
    m.box(nickel,lx+side*1.32,-.64,lz-1.32,.157,7.8,.17)
    m.box('#344954',lx+side*1.48,-.64,lz-1.48,.23,8,.29)
  }
  m.box('#364855',lx,-.86,lz-1.62,2.68,8.43,.16)
  const width=lx+1.52-236
  const wall=new T.MeshLambertMaterial({map:repeated(art.mosaic,12,2),color:'#bbd7dc'})
  m.box('#a09994',236+width/2,passageY-.13,-190.59,width,.26,4.53)
  m.box(wall,236+width/2,passageY+1.78,-192.89,width,3.56,.17)
  for(let y=0;y<4;y++) m.box(y===1?red:blue,236+width/2,passageY+.14+y*.16,-192.77,width,.135,.055)
  for(let n=0;n<6;n++) {
    const cx=237.17+n*3.1
    m.box(nickel,cx,passageY+1.56,-192.72,.086,3.12,.16)
    m.box(light,cx,passageY+3.08,-192.61,2.97,.077,.16)
    m.box('#b59057',cx,passageY+.006,-190.55,3.1,.011,.235)
    for(let i=0;i<16;i++)m.box('#ffda73',cx-1.46+i*.192,passageY+.022,-190.55,.028,.021,.194)
  }
  m.box('#303c42',244.4,passageY+3.46,-192.54,17.3,.22,1.18)
  for(const xx of [237.4,241.32,245.18,248.69,251.33]) {
    m.box(nickel,xx,passageY+3.25,-190.57,.24,.18,4.31)
    m.box(light,xx+.22,passageY+3.13,-190.57,.13,.07,3.98)
  }
  m.panel(board('出口 J','Exit',red),237.12,passageY+2.13,-192.58,1.72,.94)
  m.box(red,237.25,passageY+1.16,-192.5,.42,.66,.23)
  m.box(ivory,237.25,passageY+1.19,-192.33,.23,.34,.1)
  m.panel(board('← 尖東站　　海濱長廊 →','East Tsim Sha Tsui    /    Waterfront'),244.2,passageY+2.23,-192.59,6.4,.84)
  const pitch=Math.atan2(passageY-g,12), run=Math.hypot(12,passageY-g)
  m.box('#bbae9c',230,(passageY+g)/2-.11,z,run,.22,3.27,0,0,pitch)
  for(const side of [-1,1]) {
    m.box(nickel,230,(passageY+g)/2+.79,z+side*1.53,run,.08,.08,0,0,pitch)
    for(let i=0;i<=12;i++) m.pipe(nickel,224+i,g+i*(passageY-g)/12+.4,z+side*1.53,.055,.8)
  }
  m.box(wall,230,(g+passageY)/2+1.69,z-1.66,run,3.56,.18,0,0,pitch)
  for(let i=0;i<12;i++)m.box('#e3c884',224.3+i,g+(i+.3)*(passageY-g)/12+.006,z,.22,.014,.41,0,0,pitch)
  m.finish(below,'J · ramp and unpaid subway')
  const lift=new Module()
  lift.box('#6d8a92',0,1.46,-1.19,2.56,2.89,.14)
  lift.box('#b9c5c7',0,-.085,0,2.55,.17,2.57)
  lift.box('#d0d4c6',0,2.92,0,2.56,.12,2.57)
  lift.box(light,0,2.83,-.15,2.27,.06,1.95)
  lift.panel(board('G　海濱','Waterfront'),0,2.19,-1.094,1.89,.72)
  return lift.finish(below,'J · lift cabin',lx,lz)
}

export function harbour(world:T.Group, below:T.Group, art:Art) {
  austinBelow(below,art)
  const sea=ocean(world)
  const nearKerb=esplanade(world,art)
  const underpass=new T.Group()
  below.add(underpass)
  const cabin=subway(world,underpass,art)
  const passage=unpaid(below,art)
  type Section='water'|'hotels'|'market'
  const blocks:{obj:T.Object3D, box:T.Box3, area:Section}[]=[]
  function section(area:Section,build:()=>void) {
    const start=world.children.length
    build()
    for(const obj of world.children.slice(start)) {
      if(obj.name.startsWith('Star Ferry · h') || obj.name.startsWith('Star Ferry · w')) continue
      blocks.push({area,obj,box:new T.Box3().setFromObject(obj)})
    }
  }
  let waterfrontTick:ReturnType<typeof waterfront>
  section('water',()=>{waterfrontTick=waterfront(world,art)})
  section('hotels',()=>salisbury(world,art))
  section('market',()=>haiphong(world,art))
  const cast=harbourLife(world,art)
  return (g:Game,yaw:number,radius:number,close:boolean,dusk:number,eye:T.Vector3)=>{
    const {p}=g
    const lower = undergroundPassage(g)
    below.visible=lower
    underpass.visible=!inUnpaid(p)
    passage(g.time,yaw,p)
    world.visible=!lower
    cabin.position.y=g.phase==='lift'?p.y:passageY
    sea(g.time,!!g.sail)
    const behindTrees=eye.x<239&&p.x>245&&p.x<254&&p.z>53&&p.z<89
    nearKerb.visible=!behindTrees&&(close||g.phase!=='seated'||eye.x<239)
    waterfrontTick(g.time,g.hour,dusk)
    // At the Peninsula the stairs are beyond the kerb-side camera cutaway.
    const hotelBoarding=g.line==='h2' && g.from===0 && g.phase==='boarding'
    for(const {obj,box,area} of blocks) {
      const dx=Math.max(0,box.min.x-p.x,p.x-box.max.x),dz=Math.max(0,box.min.z-p.z,p.z-box.max.z)
      if(g.sail?.step==='seat'&&area!=='market'){obj.visible=true;continue}
      obj.visible=Math.hypot(dx,dz)<radius
      if(!obj.visible||close)continue
      if(area==='water' && obj.name==='Clock Tower · pool' && eye.z<41 && p.z>42 && p.x>245 && p.x<288)obj.visible=false
      if(area==='water' && p.x>=284 && eye.x<284 && !obj.name.includes('rail')) obj.visible=false
      if(area==='water' && eye.x>247 && p.x<247 && !obj.name.includes('rail')) obj.visible=false
      if(area==='hotels' && eye.x<221 && p.x>220) obj.visible=false
      if(area==='hotels' && p.z< -68 && p.z>(hotelBoarding?-79:-75) && p.x<220 && obj.name.includes('Peninsula'))obj.visible=false
      if(area==='market' && p.z<-16 && p.z>-136 &&
        (obj.name.includes('· North')||obj.name.includes('· Overpass'))) obj.visible=false
    }
    return cast(g.time,yaw,dusk,p.x,p.z)
  }
}

// A double-decker below sea level stays in the same road scene. Only the
// J and F pedestrian access routes use the underground cutaway.
export function undergroundPassage(g:Game) {
  return harbourBelow(g.p,g.phase)
}
