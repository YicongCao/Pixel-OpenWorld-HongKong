import * as T from 'three'
import { Module, label, print, repeated, seeded, type Art } from './art'
import { stopPole, vegetation } from './avenue'
import { span, strip } from './crossHarbour'
import { crossRoad } from './crossHarbourLayout'
import { eastBridge, eastHeight, eastRamps, eastViaduct, h1Stops, modyEntry, modyExit, nightStops, northLane } from './eastLinksLayout'
import { local, gap, type Point, type Pose, type Station } from './road'
import { actor } from './actor'

type Node=Point & {y?:number}
const [north,stars]=h1Stops
const mody=nightStops[1],sides=[-1,1],pi=Math.PI
const rail='#4d6768',metal='#a4b4ac',sand='#ccc2ac',milk='#e5deca',line='#e5dcbf',lamp='!#ffe7a9'
const surface=(map:T.Texture)=>new T.MeshLambertMaterial({map:repeated(map,1,1),side:T.DoubleSide})
const plain=(color:string)=>new T.MeshLambertMaterial({color,side:T.DoubleSide})
const flat=(p:Pose)=>({...p,y:0})
const shift=(p:Pose,u:number,v:number,y=.22)=>({...local(p,u,v),yaw:p.yaw,y})
const point=(x:number,z:number,y=0)=>({x,z,y,yaw:0})
const yaw=(a:Point,b:Point)=>Math.atan2(a.z-b.z,b.x-a.x)

function carriageway(scene:T.Object3D,art:Art) {
  const road=surface(art.asphalt),white=plain(line)
  const m=new Module()
  const lanes=[northLane,modyEntry,modyExit]
  for(const [i,path] of lanes.entries()){
    const way=path.map(flat), y=.011+i*.005
    strip(m,way,road,-3.15,y,3.16,y,5)
    for(const side of sides) {
      const kerb=side*2.68
      const edge=i===0 ? way.slice(0,-7) : i===1 ? way.slice(12,-14) : way.slice(8,-10)
      strip(m,edge,white,kerb-.043,y+.011,kerb+.043,y+.011)
    }
  }
  m.finish(scene,'East · junctions')
  // One continuous deck with a separate solid box girder and parapets.
  const viaduct=new Module(),concrete=plain('#b6b2a3'),base=plain('#858c84')
  const way=eastViaduct.map(p=>({...p,y:eastHeight(p.x,p.z,p.yaw)}))
  strip(viaduct,way,road,-2.51,.018,2.51,.018,5)
  strip(viaduct,way,base,-2.22,-1.28,2.22,-1.28)
  const edge=way.slice(4,-5)
  for(const s of sides) {
    const v=2.51*s
    strip(viaduct,way,concrete,v,0,s*2.22,-1.28)
    strip(viaduct,edge,white,v*.83-.061,.032,v*.83+.061,.032)
    strip(viaduct,edge,concrete,v,.01,v,.71)
    strip(viaduct,edge,concrete,v,.71,v*1.08,.71)
    strip(viaduct,edge,base,v*1.08,.71,v*1.08,-.12)
    for(let i=1;i<edge.length;i++) {
      const p=edge[i-1],q=edge[i]
      const a=shift(p,0,v,p.y),b=shift(q,0,v,q.y)
      span(viaduct,a,b,rail,.108,.081,.99)
      viaduct.box(metal,a.x,a.y+.83,a.z,.1,.37,.098,0,a.yaw)
      if(i%3===0)viaduct.box('!#ffbc6e',a.x,a.y+.52,a.z,.24,.12,.063,0,a.yaw)
    }
  }
  viaduct.finish(scene,'East · flyover')
  const legs=new Module()
  for(const i of [19,28,38,47,63,79,91,109,126,139,151]) {
    const p=way[i],w=p.y-1.19
    if(w<1||crossRoad[0].some(q=>gap(shift(q,0,-2.9),p)<4.2))continue
    legs.box('#aba89d',p.x,w*.5,p.z,1.54,w,1.51,0,p.yaw)
    legs.box('#8b928d',p.x,w-.37,p.z,1.87,.74,4.19,0,p.yaw)
    legs.box(sand,p.x,.35,p.z,2.2,.7,2.16,0,p.yaw)
  }
  legs.finish(scene,'East · flyover supports')
}

function stops(scene:T.Object3D,art:Art) {
  const paving=surface(art.paving)
  for(const p of [...h1Stops,mody]){
    const transfer=p===north, terminus=p===mody, service=terminus?'H2K':'H1'
    const street=transfer?['康莊道','Hong Chong Road']:terminus?['麼地道','Mody Road']:['梳士巴利道','Salisbury Road']
    const m=new Module(),cover=new Module(), island=transfer||terminus
    if(island){
      strip(m,[point(terminus?-35: -38,0),point(28,0)],paving,transfer?-10.73:-8.2,.209,0,.209)
      m.box('#b9b7a8',-3.5,.094,-.092,63,.208,.184)
    }
    for(let i=island?-34:-10;i<=(island?26:5);i++) {
      m.box(i>=-7&&i<=3?'#f8c058':'#d0ccbb',i,.232,-.24,.962,.021,.35)
      if(!island||i>=-7&&i<=3)continue
      m.box(rail,i,.76,-.21,.084,1.04,.076)
      m.box(metal,i+.5,1.27,-.21,1.012,.085,.083)
      m.box('#83948c',i+.5,.64,-.21,1.012,.08,.087)
    }
    stopPole(m,1.72,-.52,p.x,p,street,service)
    m.panel(print(label('巴 士 站','BUS STOP',line,'#555861')),-2.5,.047,1.57,4.6,1.56,-pi/2)
    for(const x of [-10,5])m.box(milk,x,.036,1.49,.1,.011,2.9)
    m.box(milk,-2.5,.036,2.97,15,.011,.1)
    const start=transfer?-33:terminus?-27:-9, end=island?22:4
    for(let i=start;i<end;i+=4) {
      // The stair opening is on the landward side, opposite the stopping lane.
      const clear=transfer&&i>=-25&&i<=-17
      if(!clear) {
        m.box(rail,i,1.89,-5.32,.166,3.35,.146)
        m.box('#87938c',i,3.29,-4.53,.191,.23,2.7,.16)
        if(i%3===0) {
          m.box('#658179',i+1.82,1.78,-5.34,3.52,1.48,.114)
          for(const k of sides) {
            m.box('#e3d3ae',i+1.82+k*.84,1.71,-5.26,1.49,1.13,.057)
            m.box(k>0?'#a9412b':'#2b6d72',i+1.82+k*.84,2.08,-5.19,1.4,.24,.042)
            for(let j=0;j<5;j++)m.box('#596367',i+1.82+k*.84,1.32+j*.136,-5.18,1.21,.052,.034)
          }
        }
      }
      m.box(rail,i+2,3.49,-5.37,4.017,.132,.12)
      cover.box(terminus?'#a49383':'#748989',i+2,3.58,-4.01,4.033,.153,4.37,.06)
      cover.box(terminus?'#a85534':'#286760',i+2,3.44,-1.89,4.033,.34,.182)
      cover.box(milk,i+2,3.51,-1.78,4.033,.071,.087)
      cover.box(lamp,i+2,3.32,-3.97,2.63,.081,.19)
    }
    m.finish(scene,'East · '+p.id,p.x,p.z,p.yaw)
    cover.finish(scene,'East · roof '+p.id,p.x,p.z,p.yaw)
  }
}

function bridge(scene:T.Object3D) {
  const m=new Module(),bg='#285f73'
  for(const [i,[a,b]] of eastRamps.entries()){
    const pose={...a,yaw:yaw(a,b)},len=gap(a,b),y=a.y!,h=b.y!-y
    const n=40, stair=(k:number,v:number)=>shift(pose,k*len/n,v,y+h*k/n)
    for(let k=0;k<n;k++) {
      const p=stair(k+.5,0),q=stair(k+.23,0)
      m.box('#bcb8a9',p.x,p.y-.11,p.z,len/n+.01,.204,3.64,0,p.yaw)
      m.box(k%5?milk:'#ebc564',q.x,p.y-.04,q.z,.052,.012,3.63,0,q.yaw)
    }
    span(m,a,b,'#968f85',3.69,.38,-.38)
    for(const s of sides){
      const v=s*1.76
      for(const h of [.25,1.06])span(m,stair(0,v),stair(n-3,v),metal,.079,.084,h)
      for(let k=0;k<n-1;k+=4) {
        const p=stair(k,v)
        m.box(rail,p.x,p.y+.52,p.z,.087,1.05,.085,0,p.yaw)
      }
    }
    const fac={...a,yaw:i?pose.yaw+pi:pose.yaw}
    const board=shift(fac,i?5:-5,-.61)
    m.box('#244b59',board.x,3.1,board.z,3.55,1.23,.125,0,fac.yaw)
    for(const s of sides) {
      const q=shift(board,s*1.74,0)
      m.box(rail,q.x,1.87,q.z,.103,3.38,.112,0,q.yaw)
    }
    const sign=print(i?label('往尖沙咀','Tsim Sha Tsui',milk,bg):label('紅磡站　D1','Hung Hom Station',milk,bg))
    const face=shift(board,0,.073)
    m.panel(sign,face.x,3.1,face.z,3.47,1.17,0,fac.yaw)
  }
  const [a,b,c,d]=eastBridge
  for(const [start,end] of [[a,b],[d,c]]){
    span(m,start,end,'#afa996',3.81,.65,-.34,.02)
    const outer=start===a?-1.75:1.75
    const p=shift({...start,yaw:yaw(start,end)},-.77,outer,start.y)
    const q=shift({...end,yaw:yaw(start,end)},.54,outer,start.y)
    for(const h of [.26,.61,1.08])span(m,p,q,h>1?metal:rail,.084,.082,h)
    for(const u of [p,q])m.box(rail,u.x,u.y+.53,u.z,.087,1.09,.092,0,u.yaw)
    m.box('#a69f91',end.x,3.12,end.z,1.1,6.21,1.39,0,yaw(start,end))
  }
  span(m,b,c,sand,3.77,.62,-.347,1.75)
  const start={...b,yaw:yaw(b,c)}
  for(const s of sides){
    const edge=(u:number)=>shift(start,u,s*1.76,b.y)
    const len=gap(b,c),r=edge(3.08),t=edge(len-3.08)
    for(const h of [.26,.61,1.08])span(m,r,t,h>1?metal:rail,.078,.08,h)
    for(let j=0;j<=28;j++){
      const q=edge(3.08+(len-6.16)*j/28)
      m.box(rail,q.x,q.y+.53,q.z,.078,1.1,.088,0,q.yaw)
    }
  }
  m.finish(scene,'East · interchange footbridge')
}

const crown=new T.IcosahedronGeometry(.5,1)
// Individual panels and relief fins sit above a deep shopfront arcade.
// Only the massing of surrounding blocks is represented, no tenant signage.
function frontage(scene:T.Group,at:Pose,width:number,floors:number,warm:boolean) {
  const block=new Module()
  const glass=warm?'#435765':'#365864', frame=warm?'#9d7861':'#adb1a3'
  const shade=warm?'#b99b78':'#71a7ae', sill=warm?'#cfb79a':'#a3b9b1'
  const depth=19.2,h=floors*3.12+5.4, bays=Math.round(width/3.36),w=width/bays
  block.box(glass,0,h*.5,-depth*.5,width,h,depth)
  block.box(frame,0,2.34,-1.28,width+.18,4.68,2.82)
  for(let i=0;i<bays;i++) {
    const x=(i+.5)*w-width*.5
    block.box('#233f49',x,2.31,.27,w-.27,4.15,.27)
    block.box(i%2?'#92694d':'#a78364',x,1.02,.44,w-.53,.96,.27)
    block.box('#9da399',x,2.22,.48,.073,3.79,.097)
    block.box(lamp,x,3.77,.6,w*.67,.11,.12)
    block.box(frame,x-w*.5,2.21,1.71,.37,4.42,.54)
    block.box('#8e806d',x-w*.5,.27,1.71,.55,.52,.69)
    block.box(frame,x-w*.5,(h+4.6)*.5,.13,.21,h-4.6,.48)
    for(let f=0;f<floors;f++) {
      const y=6.61+3.12*f
      const lit=(i*3+f*7)%13===0
      block.box(lit?'!#dfb781':(i*f)%5===1?'#557784':glass,x,y,.035,w-.18,2.44,.119)
      block.box(shade,x,y+.98,.12,w-.26,.22,.158)
      block.box('#51636b',x,y,.19,.074,2.21,.068)
      if((i+f*3)%5===1){
        block.box('#aaa996',x+.58,y-.77,.57,1.05,.55,.65)
        block.box('#59696e',x+.56,y-.71,.891,.78,.35,.08)
      }
    }
  }
  for(let i=0;i<=floors;i++)block.box(i%3?frame:sill,0,4.95+i*3.12,-depth*.5+.26,width+.36,.45,depth+.66)
  block.box(frame,0,4.39,1.23,width+.46,.62,3.11)
  block.box(sill,0,4.56,2.73,width+.6,.1,.19)
  block.box('#42545a',0,4.05,1.35,width+.34,.15,2.81)
  block.box('#8e8880',0,h+1.24,-8,width*.61,2.92,11)
  for(const s of sides){
    block.box(sill,s*width*.5,h*.5,-5,.72,h,10.9)
    block.box('#3e555c',s*(width*.5+.42),h*.53,-5,.22,h*.92,6.21)
    for(let k=0;k<5;k++)block.box('#92a5a8',s*(width*.5+.62),h*.53,-8+1.5*k,.22,h*.92,.13)
  }
  block.finish(scene,'East · facade',at.x,at.z,at.yaw)
}
function streets(scene:T.Group,art:Art) {
  const {tree}=vegetation(art),rnd=seeded(8141)
  const pavement=surface(art.paving),asphalt=surface(art.asphalt)
  const floor=new Module()
  floor.box('#8c8a79',103,-.28,-397,247,.41,224)
  floor.box('#ab9b87',189,-.22,-359,82,.32,108)
  strip(floor,[point(30,0),point(228,0)],pavement,-405,-.023,-300,-.023,7)
  strip(floor,[point(223,0),point(230,0)],asphalt,-347,-.013,-326,-.013)
  const lanes=modyEntry.slice(13,79).map(flat)
  for(const s of sides) {
    const v=3.28*s
    strip(floor,lanes,pavement,v,.186,8.21*s,.186)
    strip(floor,lanes,plain(sand),v,0,v,.186)
    for(let j=2;j<lanes.length;j+=9) {
      const p=shift(lanes[j],0,5.52*s)
      if(j%2===0)tree(floor,p.x,p.z,j*s)
      else{
        floor.pipe(rail,p.x,3.04,p.z,.132,6.08)
        floor.box(metal,p.x,6.12,p.z,.41,.26,1.31,0,p.yaw)
        floor.box(lamp,p.x,5.96,p.z,.31,.096,1.12,0,p.yaw)
      }
    }
  }
  floor.finish(scene,'East · inner street')
  const corner=new Module()
  // Shop loading bays, with rolled shutters, crates, and an adjacent
  // short-stay lane across the smaller approach to the terminus.
  for(let i=-2;i<=2;i++) {
    const x=i*4.9
    corner.box('#706256',x,1.88,0,4.94,3.85,6.31)
    for(let k=0;k<13;k++)corner.box(k%2?'#829999':'#65787f',x,.31+.241*k,3.18,4.55,.197,.128)
    corner.box('#a28264',x,3.69,3.45,4.94,.43,2.08)
    corner.box(lamp,x,3.42,4.18,2.45,.064,.121)
    corner.box('#764b32',x-1.42,.41,4.26,1.14,.82,1.25)
    corner.box('#ba895c',x-1.42,.84,4.26,1.18,.087,1.28)
    corner.box(milk,x-2.37,.013,7.3,.094,.02,5.84)
    if(i%2) {
      corner.box('#c8b799',x,.97,7.35,2.47,1.88,4.66)
      corner.box('#545e65',x,1.23,8.73,2.48,.74,2.04)
      for(const s of sides)corner.box('#232c33',x,.42,7.35+s*1.41,2.61,.79,.77)
    }
  }
  corner.finish(scene,'East · loading bays',146,-355,0)
  // The raised garden occupies the Chatham Road South / Salisbury area.
  const garden=new Module()
  garden.box('#af917a',0,2.89,0,34,5.8,16)
  garden.box('#d4ba99',0,5.91,0,35,.36,17)
  garden.box('#5a7957',0,6.17,0,34.6,.3,16.67)
  for(let j=-4;j<=4;j++){
    const u=j*3.65
    garden.box('#324954',u,2.69,8,3.62,4.51,.48)
    garden.box('#ccbcab',u-1.74,2.74,8.34,.32,5.48,.78)
    garden.box('#faf4d5',u,4.72,8.31,2.04,.14,.049)
    garden.box('#94644f',u,5.3,8.31,3.61,.27,.24)
    garden.pipe('#87563d',u,7.76,2.42,.29,3.92)
    for(let k=-1;k<=1;k++)garden.add(crown,k?'#47734a':'#729759',u+k*.81,9.39+rnd()*2,2.43,3.75,4,4.26)
    garden.add(crown,'#64844b',u,6.81,7.59,4.74,1.72,2.19)
  }
  garden.finish(scene,'East · podium garden',198,-321.5,pi)
  for(const [u,v,w,f] of [[-41,43,21,9],[-12,43,32,11],[23,43,33,8],[55,43,25,14],[87,43,34,7],
    [77,2,38,13],[110,3,23,9]]) {
    frontage(scene,{...local(mody,u,v),yaw:v>25?mody.yaw+pi:mody.yaw},w,f,f%2===1)
  }
  frontage(scene,{x:179,z:-355,yaw:0},42,8,true)
  frontage(scene,{x:135,z:-301,yaw:pi},51,12,false)
  frontage(scene,{x:94,z:-304,yaw:pi},28,8,true)
  frontage(scene,{x:96,z:-326,yaw:pi/2},29,10,false)
  frontage(scene,{x:212,z:-363,yaw:pi/2},24,9,false)
}

function terminus(scene:T.Group,art:Art) {
  const m=new Module(),{tree}=vegetation(art),rnd=seeded(77)
  const paving=surface(art.paving),asphalt=surface(art.asphalt)
  strip(m,[point(-54,0),point(45,0)],asphalt,-1,-.003,33,-.003,5.1)
  strip(m,[point(-43,0),point(30,0)],asphalt,0,.011,6,.011)
  strip(m,[point(-50,0),point(102,0)],paving,30.2,.158,42.77,.158)
  strip(m,[point(-35,0),point(46,0)],paving,-12.4,.164,-5,.164)
  strip(m,[point(-29,0),point(29,0)],paving,5.81,.176,8.4,.176)
  strip(m,[point(-26,0),point(24,0)],paving,14.8,.185,18.84,.185)
  for(const v of [5.81,8.4,14.8,18.84])m.box(sand,0,.094,v,51,.21,.16)
  for(let j=-6;j<=6;j++){
    const u=j*3.94
    m.box('#829894',u,3.49,16.61,3.98,.23,3.91,.068)
    m.box('#3d6755',u,3.39,14.66,3.98,.34,.19)
    m.box(lamp,u,3.31,16.6,2.52,.071,.176)
    m.box(rail,u-1.95,1.79,17.67,.145,3.44,.141)
    m.box(metal,u-1.95,3.08,16.95,.11,.14,2.8,.22)
    if(j%4===1){
      m.box('#437074',u,1.48,17.67,3.19,1.87,.27)
      for(const x of [-.92,0,.92]){
        m.box('#efe0c4',u+x,1.49,17.48,.83,1.54,.134)
        m.box('#967163',u+x,1.99,17.37,.74,.23,.08)
      }
    }
    for(const x of [-1,1]){
      m.box(rail,u+x,.65,7.21,.067,.99,.067)
      m.box(metal,u+x,1.13,7.21,1.98,.067,.071)
    }
  }
  const board=print(label('尖沙咀東','East Tsim Sha Tsui','#fff9dd','#23557a',488))
  // The opposite side of the office slabs forms the rear of the
  // terminal. Supply a recessed service entrance and ventilation louvres.
  for(let j=-8;j<=8;j++){
    const u=j*3.79
    m.box('#566964',u,2.47,-11.07,3.83,4.93,1.96)
    m.box('#263947',u,2.14,-10.06,3.51,3.55,.324)
    if(Math.abs(j)<3){
      m.box(j%2?'#566868':'#467683',u,1.96,-9.88,3.03,3.1,.22)
      for(let k=-2;k<=2;k++)m.box('#abb6ad',u+k*.71,2.13,-9.71,.061,3.51,.097)
      m.box('#d9b076',u,3.43,-9.7,3.13,.22,.142)
      m.box(lamp,u,3.84,-9.41,2.81,.079,.111)
    }else{
      for(let k=0;k<9;k++)m.box(k%2?'#6d7774':'#545e5c',u,.51+k*.337,-9.73,3.29,.21,.17,.29)
    }
    m.box('#93755b',u-1.84,2.25,-9.8,.28,4.46,.64)
    m.box('#916145',u,4.16,-9.41,3.84,.53,3.08)
    m.box('#dfa46d',u,4.23,-7.84,3.84,.13,.099)
    m.box('#e3d6b5',u,4.79,-9.87,3.8,.34,.94)
    m.box('#acb2a4',u,5.24,-9.67,3.83,.12,.094)
    if(j%3===0){
      m.box('#85816e',u,.48,-8.42,2.81,.65,.84)
      for(const s of sides)m.add(crown,s>0?'#617a4d':'#445f3d',u+s*.52,1.08,-8.43,1.58,.94,.99)
    }
  }
  m.box('#174566',-21,2.53,-5.18,6.41,1.47,.21)
  m.panel(board,-21,2.53,-5.04,6.23,1.31)
  for(const u of [-30,-13,2,18]){
    for(const i of [-1,0,1]){
      m.box('#966547',u,.66,-6.52+i*.18,3.04,.08,.16)
      m.box('#966547',u,.99+i*.14,-6.88,3.04,.116,.067)
    }
    for(const s of sides)m.box(rail,u+s*1.17,.444,-6.59,.164,.446,.69)
  }
  for(let i=-4;i<=8;i++){
    const u=i*10.37
    tree(m,u,33.74,i-7)
    m.box(sand,u,.32,33.74,5.22,.47,1.99)
    for(let k=-2;k<=2;k++)m.add(crown,rnd()<.54?'#658041':'#526939',u+k,.82,33.74,1.4,1.33,1.61)
    if(i%2===0){
      m.pipe(metal,u+3.61,3.15,32.68,.12,6.3)
      m.box('#505c5b',u+3.61,6.36,32.61,.65,.18,1.54)
      m.box(lamp,u+3.61,6.22,32.61,.48,.13,1.31)
    }
  }
  for(let k=-1;k<=1;k++){
    m.box('#8b7b6d',35,1.65,-5.84+k*2.13,6.1,3.28,2.11)
    m.box('#2d4550',35,1.69,-5.89+k*2.13,6.34,1.59,2.01)
  }
  m.box(milk,35,3.41,-5.84,6.81,.25,7)
  for(const v of sides){
    const k=v===1?-31:31
    m.box('#35586d',k,2.36,8.11,1.46,.83,.18)
    m.panel(print(label('單程','One way',milk,'#35586d',193)),k,2.36,8.21,1.41,.78)
    m.pipe(metal,k,1.1,8.11,.095,2.1)
  }
  m.finish(scene,'East · Mody terminus',mody.x,mody.z,mody.yaw)
}

function promenade(scene:T.Group,art:Art) {
  const {tree}=vegetation(art)
  const block=new Module()
  for(let i=-4;i<=5;i++){
    const u=i*7.52
    tree(block,u,-13.31,i*9+16)
    block.box('#a28368',u,.52,-13.31,5.6,.71,3.04)
    block.box('#d3b795',u,.923,-13.31,5.81,.132,3.12)
    for(let k=-2;k<=2;k++){
      block.add(crown,k%2?'#617640':'#8f9444',u+k,1.25,-12.92,1.62,1.21,1.86)
      block.add(crown,k%2?'#d78967':'#e0b685',u+k,1.84,-12.87,.67,.55,.98)
    }
    if(i%2===0){
      block.pipe('#6f7b78',u+3.13,2.93,-8.19,.135,5.76)
      block.box('#3d595c',u+3.13,5.78,-8.19,.65,.23,1.78)
      block.box(lamp,u+3.13,5.62,-8.19,.54,.109,1.71)
    }
    for(const x of [-1,0,1])block.box('#98634a',u,.67,-11.42+.18*x,3.14,.087,.161)
    for(const s of sides)block.box(rail,u+s*1.18,.44,-11.42,.15,.46,.48)
  }
  block.finish(scene,'East · Salisbury planters',stars.x,stars.z,stars.yaw)
  frontage(scene,{x:258,z:-327,yaw:-pi/2},46,10,true)
  frontage(scene,{x:274,z:-359,yaw:-pi/2},26,15,false)
}

function pedestrians(scene:T.Group,art:Art) {
  const paths:[Station,number,number,number][]=[
    [mody,-25,23,15.94],[mody,-19,14,16.62],[mody,-27,20,-7.36],[mody,-19,26,31.53],
    [stars,-28,22,-9.38],[stars,-11,18,-8.85],[stars,-21,15,-10.1],
    [north,-16,10,-4.29],[north,-16,17,-3.91],
  ]
  const cast=paths.map(([p,a,b,v],i)=>({p,a,b,v,i,draw:actor(scene,art,i%4,1.6+.057*(i%5))}))
  return (eye:Point,angle:number,t:number)=>{
    for(const {p,a,b,v,i,draw} of cast){
      if(gap(eye,p)>82){ draw.hide(); continue }
      const len=b-a,d=(i*13.21+t*(1.13+.082*(i%4)))%(2*len)
      const q=local(p,a+Math.min(d,2*len-d),v)
      const right=(d<len)===(Math.cos(angle-p.yaw)>0)
      draw(q.x,q.z,right?'right':'left',d,true,.22,angle)
    }
  }
}

export function eastLinks(scene:T.Object3D,art:Art) {
  const group=new T.Group()
  scene.add(group)
  carriageway(group,art)
  stops(group,art)
  bridge(group)
  streets(group,art)
  terminus(group,art)
  promenade(group,art)
  const blocks=group.children.map(obj=>({obj,box:new T.Box3().setFromObject(obj)}))
  const eye=new T.Vector3()
  const traffic=pedestrians(group,art)
  return (p:Node,yaw:number,time:number,close:boolean)=>{
    const h=p.y??.22
    eye.set(p.x,h,p.z)
    traffic(p,yaw,time)
    for(const {obj,box} of blocks) {
      const near=box.distanceToPoint(eye)
      obj.visible=near<(close?170:88)
      if(obj.name.startsWith('East · roof'))obj.visible&&=close||near>16
      if(obj.name.startsWith('East · flyover'))obj.visible&&=close||h>1.6&&p.z> -518
    }
  }
}
