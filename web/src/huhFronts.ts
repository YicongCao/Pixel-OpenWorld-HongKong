import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { local, gap, type Point } from './road'
import { actor } from './actor'
import { nightStops } from './eastLinksLayout'
import { brass, hotelPlaque, iron, ivory, palm } from './modyFixtures'
import { parkLeaves } from './xiquFront'

// The hotel and Empire Centre already face Mody Road on the other side.
// Finish the exposed returns seen from Salisbury, leaving the lobby and
// the signed tenants at their surveyed frontage. Locations in mody-walk.md.
const lamp = '!#ffcf82', warm = '!#eeb06d', pi = Math.PI
const mody = nightStops[1]
const campus = {x:-165,z:-545,yaw:pi-.47}
const tables = [-8.18,-3.55,4.35,9.27]

// Omit the generic verge only at the corresponding wall, tables and nameplate.
// These are local checks so a bend further along the road cannot suppress planting.
export function occupiedVerge(p:Point) {
  const origin = p.x > 0 ? mody : campus
  const dx=p.x-origin.x, dz=p.z-origin.z
  if (Math.abs(dx)>65 || Math.abs(dz)>70) return false
  const c=Math.cos(origin.yaw), s=Math.sin(origin.yaw)
  const u=dx*c-dz*s, v=dx*s+dz*c
  if (origin===campus) return Math.abs(u+11)<6.8 && v>0 && v<23
  return Math.abs(u)<39 && v< -21 && v> -30.4
}
function seaWing(group:T.Group, art:Art, hotel:boolean) {
  const m = new Module(), rng = seeded(hotel ? 70 : 68)
  const face = local(mody, hotel ? -27 : 27, -22.63)
  const frame = hotel ? '#dfcfae' : '#a07360'
  const green = hotel ? '#438580' : '#275268'
  const upper = hotel ? 7.37 : 4.89
  m.box('#352930', 0, upper/2, -.16, 22, upper, .47)
  m.box('#997e69', 0, .052, 2.28, 22, .26, 5.04)
  m.panel(new T.MeshLambertMaterial({map:repeated(art.paving, 4, 1)}), 0, .193, 2.41, 22, 4.81, -pi/2)
  for (let j=-3; j<=3; j++) {
    const x=j*3.12
    // Dark glass behind a warm, ribbed soffit recessed from the stone piers.
    m.box(j % 3 ? '#526261' : '#243943', x, 2.09, .104, 3.02, 3.75, .12)
    for (const dx of [-1,1]) {
      m.box('#9f8053', x+dx*.91, 2.13, .25, .074, 3.69, .07)
      m.box(warm, x+dx*.95, 2.93, .31, .171, 1.16, .08)
      m.pipe(iron,x+dx*.47,3.52,.72,.035,.95)
      m.pipe(lamp,x+dx*.47,3.04,.72,.32,.2)
    }
    m.box('#76584a',x,1.06,.22,2.94,.46,.16)
    m.box(ivory,x,.65,.35,2.92,.28,.45)
    m.box('#ecd6af',x,1.37,.29,2.95,.056,.23)
    m.box('#825c45',x,4.27,1.1,3.135,.53,2.84)
    m.box(lamp,x,4.02,2.42,3.11,.055,.063)
    // Twin bays of the hotel use the existing pale turquoise window language.
    for (let k=0; k<4; k++) {
      const y=upper+1.42+k*2.91
      m.box(frame,x,y+1.23,.17,3.13,.61,.48)
      m.box(green,x,y-.14,.14,3.06,2.16,.28)
      for (const side of [-1,1]) {
        const tint=rng()>.78 ? (rng()<.55 ? warm : '!#e6ca9f') : (rng()<.5 ? '#405967' : '#609494')
        m.box(tint,x+side*.66,y-.2,.304,1.19,1.97,.08)
        if (rng()>.49) m.box('#dbcdac',x+side*.66,y+.49,.366,1.16,.57,.043)
      }
      m.box(iron,x,y+.26,.394,2.8,.069,.071)
    }
    if (hotel) {
      m.box('#344754',x,5.69,.12,3.12,2.37,.16)
      for (let i=0;i<6;i++) m.box(brass,x-1.28+i*.52,5.7,.35,.11,2.28,.32)
    }
  }
  for (let i=-4;i<4;i++) {
    const x=i*3.12+1.56
    m.box(frame,x,upper/2,1.8,.43,upper,1)
    m.box('#897666',x,.53,1.8,.58,.69,1.11)
    m.box(frame,x,upper+5.7,.39,.28,11.55,.47)
    m.box(lamp,x,2.74,2.335,.19,.65,.073)
    m.box('#795844',x,3.141,2.36,.28,.11,.18)
  }
  m.box(frame,0,upper-.19,1.13,22.37,.57,3.16)
  m.box('#946346',0,upper-.52,1.14,22.4,.13,3.21)
  if (hotel) {
    m.box('#37282a',0,5.64,2.43,7.52,2.29,.23)
    m.panel(hotelPlaque(false),0,5.67,2.56,7.37,2.23)
  } else {
    m.box('#7c5443',0,4.23,2.58,6.29,1.09,.16)
    m.panel(print(label('帝國中心','EMPIRE CENTRE','#f7ddad','',471)),0,4.25,2.683,5.82,1.06)
  }
  for (const x of tables) {
    m.pipe(brass,x,.57,2.81,.133,.83)
    m.pipe('#9e6240',x,.97,2.81,1.28,.086)
    m.pipe(ivory,x,1.12,2.81,.17,.25)
    for(const s of [-1,1]){
      m.box(iron,x+s*.89,.43,2.88,.068,.52,.51)
      m.box('#983e3e',x+s*.89,.69,2.88,.62,.125,.57)
      m.box('#744337',x+s*1.15,.97,2.88,.073,.56,.56)
    }
  }
  for(const x of [-10.53,-5.62,.11,6.41,10.72])palm(m,x,3.79,2.12)
  m.finish(group, 'East · ' + (hotel ? 'Grand Stanford sea wing' : 'Empire Centre sea wing'), face.x, face.z, mody.yaw+pi)
}

function terrace(group:T.Group, art: Art) {
  const m = new Module(), face=local(mody,0,-22.6)
  const rng = seeded(348), crown=parkLeaves(art)
  m.box('#bfab94',0,.13,1.94,31.99,.294,10.43)
  m.panel(new T.MeshLambertMaterial({map:repeated(art.paving,7,2)}),0,.285,2.16,31.88,9.84,-pi/2)
  for(const x of [-12.4,-4.1,4.1,12.41]) {
    m.box('#a78466',x,.56,2.83,5.49,.79,1.76)
    m.box('#dfc594',x,.92,2.83,5.74,.16,1.9)
    m.box(iron,x,.52,3.73,4.72,.26,.18)
    m.box(lamp,x,.51,3.837,4.51,.075,.051)
    for (let i=-3; i<=3; i++) {
      const u=x+i*.71
      crown(m,u,1.28,2.89,1.92,1.19+rng()*.87)
      for (let k=0;k<5;k++) m.box(k%3?'#fd8867':'#ffd792',u+(rng()-.5)*.71,1.21+rng()*.46,3.42,.159,.16,.16,0,rng(),.66)
    }
    m.pipe(iron,x,2.98,2.61,.112,5.74)
    for(const s of [-1,1]){
      m.box(iron,x+s*.54,5.53,2.61,1.22,.095,.11,0,0,-s*.43)
      m.pipe('#475758',x+s*1.01,5.38,2.61,.64,.19)
      m.pipe(lamp,x+s*1.01,5.18,2.61,.48,.257)
    }
    for(const y of [.62,.78,.94])m.box('#ad734a',x,y,4.38,3.11,.113,.52)
    for(const s of [-1,1])m.box(iron,x+s*1.27,.46,4.38,.13,.47,.54)
  }
  m.finish(group, 'East · Salisbury dining terrace',face.x,face.z,mody.yaw+pi)
}

// Hong Chong Road faces the ribbed brick blocks and round concrete cores
// of the PolyU podium. The facade is compressed around the existing loop.
function university(group:T.Group, art:Art) {
  const m=new Module(), crown=parkLeaves(art), rng=seeded(112)
  const wall='#b05d43', edge='#d48259'
  const masonry=new T.MeshLambertMaterial({map:paint(128,128,c=>{
    c.fillStyle='#8a5145'
    c.fillRect(0,0,128,128)
    for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
      c.fillStyle=['#bf7154','#af6149','#b85945','#ab523a'][Math.floor(rng()*4)]
      c.fillRect(16*i+8*(j%2),8*j,15,7)
    }
  })})
  for(const [x,width,n,h] of [[-28,34,11,17.6],[5,32,11,19.26],[30,18,7,8.15]]) {
    const w=width/n
    m.box(wall,x,h*.5,-3.31,width,h,6.62)
    m.box('#294753',x,h*.5,.13,width-.32,h-.78,.26)
    m.box('#883e38',x,1.32,.43,width,2.64,.96)
    for(let i=0;i<n;i++){
      const u=x+(i+.5)*w-width*.5
      m.box(masonry,u,h*.5,.48,w-.45,h,1.06)
      m.box(edge,u,h-.13,.48,w-.43,.24,1.12)
      m.box('#723a30',u,2.59,.86,w-.46,.14,.62)
      m.box('#5f3631',u,.38,.89,w-.48,.66,.61)
      for(let y=3.8;y<h-.77;y+=2.77){
        m.box(rng()>.55 ? '!#d8d7ae' : '#437786',u+w*.5,y,.28,.39,1.96,.09)
        m.box('#313c43',u+w*.5,y+.48,.38,.421,.081,.11)
      }
      if(i%2===0)m.box(lamp,u,2.43,1.02,1.25,.082,.15)
    }
    m.box('#48515a',x,h+.29,.14,width+.45,.91,1.71)
  }
  m.pipe('#9f4f3f',-11,11.21,.37,11.52,22.42)
  for(let i=0;i<18;i++) {
    const a=(i-8.5)*.172, x=-11+5.86*Math.sin(a), z=.37+5.86*Math.cos(a)
    m.box(masonry,x,11.24,z,1.027,22.47,.15,0,a)
    for (const y of [1.34, 6.87, 16.31,22.44]) m.box('#924033',x,y,z,1.06,.087,.19,0,a)
  }
  const sign=print(label('香港理工大學','The Hong Kong Polytechnic University','#fff2cc','',796))
  m.box('#803531',-11,4.93,6.38,12.57,2.47,.46)
  m.panel(sign,-11,4.93,6.64,12.25,2.19)
  for(const x of [-16,-13.45,-11,-8.55,-6]) {
    m.box(iron,x,6.25,6.67,.41,.15,.88)
    m.box(lamp,x,6.17,6.89,.35,.115,.35)
  }
  // The illuminated name is read above a narrow strip of clay pavers.
  m.box('#b08265',-1,.049,4.92,87,.231,9.5)
  m.panel(new T.MeshLambertMaterial({map:repeated(art.paving, 16, 2)}), -1,.17,4.93,87,9.4,-pi/2)
  for (let i=-7;i<=6;i++) {
    const x=i*6.1
    if (i%2===0 && i!==-2) {
      m.pipe(iron,x,2.69,9.23,.108,5.11)
      m.pipe('#654c3e',x,5.24,9.23,.74,.17)
      m.pipe(lamp,x,5.03,9.23,.48,.26)
    }
    m.box('#dcb48e',x,.43,9.26,5.8,.54,.48)
    m.box(iron,x,.45,9.52,3.2,.23,.06)
    m.box(lamp,x,.45,9.56,2.96,.104,.02)
  }
  for(let i=-7;i<=6;i++){
    const x=i*6.1
    m.box('#aa614a',x,.5,1.82,6.16,1,1.48)
    m.box('#d29865',x,.94,1.82,6.17,.15,1.59)
    crown(m,x,1.58,1.94,7.31,1.43+rng()*1.38)
  }
  // A low line of bollards picks out the return at the service road.
  for (let i=0;i<8;i++) {
    const x=40.5+i*2
    m.pipe('#535250',x,.52,6.67,.21,1.07)
    m.pipe('#e5cd93',x,.77,6.67,.228,.14)
    m.pipe(lamp,x,1.03,6.67,.21,.081)
  }
  m.finish(group, 'East · PolyU brick core', campus.x,campus.z,campus.yaw)
}

export function hungHomFronts(group:T.Group,art:Art){
  seaWing(group,art,true)
  seaWing(group,art,false)
  terrace(group,art)
  university(group,art)
}

// Reuse the same cast in separated views. No extra crowd traversals or
// scene lights at the kerb. Seated figures sit on the table-side chairs.
export function roadsideLife(group:T.Group,art:Art) {
  const people=Array.from({length:7},(_,i)=>actor(group,art,(i+1)%4,1.61+i*.024))
  return (eye:Point,yaw:number,t:number)=>{
    const dining=gap(eye,mody)<73, college=gap(eye,campus)<78
    for(const [i,draw] of people.entries()) {
      if (dining && i<4) {
        const facing = (i%2===0) ? 1 : -1
        const u=(i<2 ? -27 : 27) - tables[i<2?1:2] + .89*facing
        const p=local(mody,u,-25.51)
        draw(p.x,p.z,(Math.cos(yaw-mody.yaw)>0) === (facing>0)?'left':'right',0,false,.76,yaw,true)
      } else if (dining || college) {
        const anchor=college?campus:mody
        const len=college?73:27
        const d=(t*(1.07+i*.044)+i*18.27)%(2*len)
        const v=college ? 7.05+(i%3)*.73 : -28.5-(i%2)*.73
        const p=local(anchor,Math.min(d,2*len-d)-len*.5,v)
        const right=(d<len)===(Math.cos(yaw-anchor.yaw)>0)
        draw(p.x,p.z,right?'right':'left',d,true,college?.17:.29,yaw)
      } else draw.hide()
    }
  }
}
