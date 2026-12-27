import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { admiraltyLife } from './admiraltyLife'
import { finish, frontGlass, gradient } from './facade'
import { admiraltyPaths, admiraltyRamps } from './admiraltyLayout'
import { admA } from './islandRailLayout'
import { gap, type Point } from './road'

const pi=Math.PI, sides=[-1,1], pavement=.22
const trim='#c4c7c3', steel='#979ea3', iron='#3a444c', lit='!#ffefbd'
const crown=new T.IcosahedronGeometry(.5,0)
type Landing=Point & {y?:number}
const labelPlate=(cn:string,en:string,bg='#364550')=>print(label(cn,en,'#fff9db',bg,512))
const place=(m:Module,scene:T.Object3D,name:string,x:number,z:number,yaw=0)=>
  m.finish(scene,'Admiralty · '+name,x,z,yaw)

function foliage(m:Module,x:number,y:number,z:number,rng:()=>number,r:number) {
  const scale=r>.8
  if(scale) {
    m.pipe('#6e5341',x,y+.52*r,z,.081*r,r*1.03)
    for(const s of sides) m.pipe('#594b42',x+s*.1*r,y+.739*r,z,.054*r,r*.572,0,-s*.417)
    y+=r
  }
  const colors=['#254842','#4f7246','#668f44','#96a24c']
  for(let j=0;j<(scale?21:6);j++) {
    const a=rng()*pi*2, v=rng(),w=r*(.412+rng()*.359)
    const d=(.362+rng()*.219)*Math.cos(v*1.278)
    m.add(crown,colors[Math.min(3,Math.floor(2.5*v+rng()*1.45))],
      x+r*Math.sin(a)*d,y+r*v*.671,z+r*Math.cos(a)*d,w,w*.827,w,0,a)
  }
}

function facade(gold=false) {
  return new T.MeshLambertMaterial({map:paint(192,384,c=>{
    const rng=seeded(236)
    const tones=gold?['#ba8d53','#dcac63','#916343','#82523d']:['#43606a','#7194a4','#5a7385','#324b5c']
    c.fillStyle=gold?'#614533':'#253946';c.fillRect(0,0,192,384)
    for(let j=0;j<16;j++)for(let i=0;i<12;i++) {
      const x=i*16, y=j*24
      c.fillStyle=tones[Math.min(3,Math.floor(rng()*2+j/9))]
      c.fillRect(x+1,y+1,15,20)
      c.fillStyle=gold?'#dda967':'#9caaac';c.fillRect(x,y+22,16,1)
      if(rng()<.28){
        c.fillStyle=rng()<.24?'#eabf7b':'#35414c'
        c.fillRect(x+2,y+5,11,12)
        c.fillStyle='#b89e81';c.fillRect(x+3,y+6,9,1)
      }
    }
  })})
}

function centre(scene:T.Object3D,glass:T.Material,bronze:T.Material) {
  const m=new Module(),granite=finish('#655550','#f4d59747',10,32)
  const lobby=gradient('#634839','#e4c598','#5f4137'), pane=frontGlass()
  m.box(glass,0,21.5,-11,32,29,15.05)
  m.box('#52545e',0,4.038,-12.750,32,7.782,8.1)
  m.box(granite,0,6.456,-4.02,32,4.352,7.271)
  for(let i=-5;i<=5;i++) {
    const u=i*2.915
    m.box('#847873',u,5.82,-.227,2.883,2.964,.34)
    m.box('#45606f',u,7.572,-.733,2.867,1.048,.41)
    m.box('#9b9b99',u+1.43,21.52,-3.365,.081,29,.416)
    m.box('#c1beba',u+1.37,7.568,-.379,.104,1.228,.231)
    if(Math.abs(i)<=1)continue
    m.panel(lobby,u,2.323,-4.46,2.91,4.14)
    m.panel(pane,u,2.257,-1.324,2.793,3.813)
    for(const j of sides) m.box('#928371',u+j*.57,2.271,-1.332,.071,3.827,.177)
    m.box(granite,u+Math.sign(u)*1.411,2.309,-1.376,.404,4.16,.785)
    m.box(lit,u,4.191,-1.141,2.416,.078,.103)
    m.box(iron,u,3.236,-1.191,2.871,.111,.123)
    for(const j of sides)m.box(trim,u+j*.289,1.458,-1.195,.037,.642,.089)
  }
  m.box('#9f9993',0,8.237,-1.947,32.1,.237,3.74)
  m.box('#ebd9bb',0,4.367,-.32,32.04,.133,.529)
  m.panel(labelPlate('海 富 中 心','ADMIRALTY CENTRE','#534b49'),0,5.799,-.024,7.12,1.356)
  place(m,scene,'Admiralty Centre podium',admA.x,admA.z,-pi/2)
  for(const [x,z,w,h,gold] of [[956,307,17,54,0],[960,349,19,62,0],[890,375,21,49,1],
    [971,321,17,45,0],[936,392,23,61,0],[913,251,16,33,0],[941,240,20,55,0],[929,246,13,48,1],[885,251,16,46,0]]){
    const t=new Module()
    t.box(gold?bronze:glass,0,h/2+4,0,w,h,17)
    t.box(gold?'#64523e':'#455059',0,3.17,0,w+.417,6.173,17.217)
    for(const s of sides) {
      t.box(gold?'#cba46e':steel,s*w*.5,h/2+4,0,.157,h,1.019)
      for(let j=0;j<6;j++)t.box(gold?'#987552':'#6d8790',0,5+j*h/6,8.505*s,w+.091,.264,.277)
    }
    place(t,scene,'Office',x,z,gold?.59:0)
  }
}

// A joined strip with shared cross-sections keeps the full walking width at
// the turn. Its parallel covered half faces away from the walking camera.
function skywalk(scene:T.Object3D,art:Art) {
  const m=new Module(),canopy=new Module(),rng=seeded(189)
  const [[rise],[,park]]=admiraltyRamps
  const path=[rise,...admiraltyPaths[1],park]
  const rail=new T.MeshPhongMaterial({color:'#88b9bd',transparent:true,opacity:.22,depthWrite:false})
  const mat=new T.MeshLambertMaterial({map:repeated(art.mosaic,1,1.7),color:'#d0cac0'})
  const xyz:number[]=[],uv:number[]=[],index:number[]=[]
  const angle=(a:Point,b:Point)=>Math.atan2(a.z-b.z,b.x-a.x)
  const height=(p:Landing)=>p.y??pavement
  const at=(p:Point,a:number,h:number)=>({x:p.x+Math.sin(a)*h,z:p.z+Math.cos(a)*h})
  const n=path.length
  const sections=path.map((p,i)=>{
    const a=angle(path[Math.max(0,i-1)],i?p:path[1]),b=angle(i<n-1?p:path[i-1],path[Math.min(i+1,n-1)])
    const half=Math.atan2(Math.sin(b-a),Math.cos(b-a))/2
    return [-2.709,2.709].map(width=>at(p,a+half,width/Math.cos(half)))
  })
  let distance=0
  for(const [i,p] of path.entries()) {
    const a=path[i-1]
    if(i)distance+=gap(a,p)
    for(const [j,s] of sections[i].entries()) {
      xyz.push(s.x,height(p),s.z)
      uv.push(distance/4.12,j)
    }
    if(!i)continue
    const k=i*2
    index.push(k-2,k-1,k,k,k-1,k+1)
    const yaw=angle(a,p), dx=p.x-a.x,dz=p.z-a.z,dy=height(p)-height(a)
    const len=gap(a,p),slope=Math.atan2(dy,len),w=Math.hypot(len,dy)
    const x=a.x+dx/2,z=a.z+dz/2,y=height(a)+dy/2
    m.box('#696c6d',x,y-.289,z,w+.363,.45,5.317,0,yaw,slope)
    if(dy) for(let j=0;j<39;j++){
      const u=j/38
      m.box('#aaa596',a.x+dx*u,height(a)+dy*u+.004,a.z+dz*u,.042,.012,5.152,0,yaw,slope)
    }
    for(const side of sides) {
      const left=sections[i-1][side>0?1:0],right=sections[i][side>0?1:0]
      // Open the north rail on both sides of the new Harcourt stair.
      const trim=(p:Point,q:Point)=>({x:p.x+(q.x-p.x)*.21,z:p.z+(q.z-p.z)*.21})
      const u=side<0&&i===2?trim(left,right):left,v=side<0&&i===1?trim(right,left):right
      const theta=angle(u,v), span=gap(u,v), roll=Math.atan2(dy,gap(left,right))
      const rise=side<0&&i===1?dy*.79:dy
      const length=Math.hypot(span,rise), cx=(u.x+v.x)/2,cz=(u.z+v.z)/2
      const mid=height(a)+rise*.5
      m.box('#bdb9ac',cx,mid-.07,cz,length,.632,.163,0,theta,roll)
      m.box(rail,cx,mid+.652,cz,length,.859,.091,0,theta,roll)
      m.box(steel,cx,mid+1.087,cz,length,.069,.081,0,theta,roll)
      const posts=Math.ceil(span/1.607)
      for(let j=0;j<posts;j++){
        const t=j/posts, px=u.x+(v.x-u.x)*t,pz=u.z+(v.z-u.z)*t
        m.box(iron,px,height(a)+rise*t+.646,pz,.077,.879,.126,0,theta)
      }
    }
    // The paired open half stays in view when the removable glass roof is cut.
    const offset=at({x,z},yaw,1.384)
    canopy.box(rail,offset.x,y+3.359,offset.z,w,.081,2.745,0,yaw,slope)
    for(let j=0;j<len-1;j+=1.877){
      const q=at({x:a.x+dx*j/len,z:a.z+dz*j/len},yaw,1.384)
      canopy.box(trim,q.x,height(a)+dy*j/len+3.237,q.z,.114,.156,2.84,0,yaw,slope)
      if(Math.round(j/1.877)%3===1) {
        const r=at(q,yaw,1.138)
        canopy.pipe(steel,r.x,height(a)+dy*j/len+1.592,r.z,.162,3.189)
      }
    }
    if(!dy){
      const bed=at({x,z},yaw,2.303)
      m.box('#c8c1b4',bed.x,y+.213,bed.z,len-.703,.426,.614,0,yaw)
      for(let j=0;j<len-1.09;j+=.472) {
        const q=at({x:a.x+dx*(j+.5)/len,z:a.z+dz*(j+.5)/len},yaw,2.307)
        foliage(m,q.x,y+.531,q.z,rng,.485)
        m.add(crown,j%1<.5?'#ec6357':'#f0b97e',q.x,y+.911,q.z,.169,.129,.232)
      }
    }
  }
  const deck=new T.BufferGeometry()
  deck.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  deck.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  deck.setIndex(index);deck.computeVertexNormals()
  m.root.add(new T.Mesh(deck,mat))
  for(const p of [path[1],path[2],path[4]]){
    m.pipe('#aeaca2',p.x,3.023,p.z,.982,6.08)
    m.pipe('#868b88',p.x,5.91,p.z,1.613,.442)
  }
  place(m,scene,'HF189',0,0)
  place(canopy,scene,'Roof',0,0)
}

function publicOffices(scene:T.Object3D,glass:T.Material) {
  const tint='#acb2ae', structural='#666e72'
  const heading=-1.455
  const x=887,z=310
  const roof=new Module()
  roof.box(structural,0,38.41,0,56.86,6.8,15.62)
  roof.box(glass,0,38.781,0,56.96,5.941,15.83)
  roof.box(tint,0,35.213,0,57.309,.401,16.51)
  roof.box(tint,0,41.779,0,57.037,.503,16.042)
  for(let j=0;j<31;j++)roof.box('#869395',j*1.813-27.21,38.51,7.957,.171,6.251,.203)
  place(roof,scene,'Open Door',x,z,heading)
  for(const s of sides) {
    const wing=new Module()
    wing.box(glass,0,18.673,0,15.42,34.637,14.77)
    wing.box('#455860',0,2.051,0,15.64,4.229,14.918)
    wing.box('#8a908e',0,4.274,0,16.45,.434,15.869)
    for(const side of sides) {
      wing.box(structural,side*7.59,18.84,0,.407,34.32,.232)
      for(let i=0;i<13;i++)
        wing.box('#99aaaf',side*7.795,18.014,i*1.19-7.138,.219,33.94,.095)
      wing.box(tint,side*7.31,17.66,7.396,.564,34.43,.337)
    }
    for(let i=0;i<19;i++) {
      wing.box('#98a3a4',i*.793-7.129,18.06,7.491,.112,33.876,.316)
      wing.box('#819197',0,1.789*i+3,-7.454,15.29,.084,.246)
    }
    for(let j=0;j<4;j++) {
      wing.box(tint,0,6.591+j*7.34,7.602,15.41,.178,.351)
      wing.box('#64808a',-s*7.981,6.611+j*7.34,0,.792,.666,14.64)
    }
    place(wing,scene,s>0?'West Wing':'East Wing',x+Math.cos(heading)*s*20.65,z-Math.sin(heading)*s*20.65,heading)
  }
  const chamber=new Module()
  chamber.box(glass,0,6.47,0,25,12.74,15.717)
  chamber.box(tint,0,12.929,0,25.98,.423,16.321)
  chamber.box(glass,0,18.431,-3.13,24.91,10.97,9.377)
  for(let j=-8;j<=8;j++) chamber.box('#c1c1b7',j*1.5,7.16,7.948,.213,11.41,.296)
  chamber.pipe('#8b887f',-.849,12.844,5.641,11.872,2.696)
  chamber.pipe('#bbb6a7',-.849,14.199,5.641,11.419,.32)
  chamber.pipe('#648388',-.849,14.553,5.641,9.719,.438)
  place(chamber,scene,'Legislative Council',861,266,-.609)
}

function grounds(scene:T.Object3D,art:Art) {
  const m=new Module(),rng=seeded(142)
  const tile=new T.MeshLambertMaterial({map:repeated(art.paving,19,18),color:'#e6dccd'})
  const grass=paint(96,96,c=>{
    const rand=seeded(133)
    for(let i=0;i<9216;i++){
      c.fillStyle=['#759359','#799653','#869d5f','#8c9d56','#6e905c'][Math.floor(rand()*5)]
      c.fillRect(i%96,Math.floor(i/96),1,1)
    }
  })
  const green=new T.MeshLambertMaterial({map:repeated(grass,11,9)})
  m.box(green,875,-.273,317,251,.285,224)
  m.box(tile,950,.103,329,97,.21,156)
  m.box('#a99d87',885,.053,315,76,.186,133)
  m.box(green,858,.096,289.4,102,.197,86.1)
  m.box(green,855,.092,359,103,.191,54.7)
  // Model Harcourt Road separately from the cross-harbour service on Lung Wo.
  const road=new Module()
  road.box(new T.MeshLambertMaterial({map:repeated(art.asphalt,21,3)}),0,.146,0,128,.149,13.086)
  for(const s of sides) {
    road.box('#e8d8ba',0,.228,s*6.323,128,.013,.103)
    road.box('#aaa39c',0,.304,s*6.713,128,.178,.394)
    for(let i=0;i<22;i++)road.box('#dbd5bd',i*5.88-62.519,.229,s*3.29,2.422,.016,.132)
  }
  road.box('#838383',0,.416,0,128,.404,.477)
  for(let i=-5;i<=5;i++)road.pipe(steel,i*11,1.002,0,.094,1.018)
  road.box('#ccd1c1',0,1.54,0,118,.071,.13)
  place(road,scene,'Harcourt Road',914,313,.917)
  // The station forecourt meets the first stair without an extra sidewalk.
  m.box(new T.MeshLambertMaterial({map:repeated(art.mosaic,4,4)}),939,.211,330.31,11.3,.018,20.88)
  for(const z of [319.22,341.687]){
    m.box('#857e71',938.069,.554,z,4.662,.664,1.244)
    m.box('#cbc3b7',938.069,.846,z,4.723,.143,1.316)
    for(let i=0;i<11;i++) foliage(m,936.077+i*.39,1.045,z,rng,.713)
  }
  for(let i=0;i<5;i++){
    const x=931.06+i*3.778,z=288.4-i*5.599
    for(const side of sides){
      const u=x+side*13.845,v=z+side*8.932
      foliage(m,u,.22,v,rng,4.747+rng()*1.44)
      m.pipe('#565a55',u,1.023,v,2.04,1.632)
      m.pipe('#8d8774',u,1.786,v,2.193,.194)
      m.pipe('#855e42',u-1.48,3.612,v,.127,6.862)
      m.box('#575756',u-1.48,7.142,v,1.091,.284,.461)
      m.box(lit,u-1.48,6.942,v,1.032,.104,.434)
    }
  }
  const path=admiraltyPaths[2]
  for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j],dx=b.x-a.x,dz=b.z-a.z,angle=Math.atan2(-dz,dx)
    const length=gap(a,b),x=(a.x+b.x)/2,z=(a.z+b.z)/2
    m.box(j===2?'#c1b8a8':'#bfb5a5',x,.194+j*.001,z,length+1.27,.046,5.627,0,angle)
    for(const s of sides) {
      const sx=s*Math.sin(angle),sz=s*Math.cos(angle)
      m.box('#ebdfce',x+sx*2.683,.232,z+sz*2.683,length,.041,.202,0,angle)
      for(let i=1;i<length-2;i+=4.43) {
        const px=a.x+dx*i/length+sx*4.619, pz=a.z+dz*i/length+sz*4.619
        if(j===3&&pz<278)continue
        m.pipe(steel,px,.583,pz,.194,.828)
        m.pipe(lit,px,.942,pz,.208,.115)
        if((j===2 && s<0)||i>length-7)continue
        const tx=px+sx*(3.637+rng()*5.7),tz=pz+sz*(3.637+rng()*5.7)
        if(Math.hypot(tx-820,tz-285.8)>7.5 && j>1)
          foliage(m,tx,.193,tz,rng,s===1?.72:2.707+rng()*1.651)
      }
      if(j!==2 || s<0){
        const u=x+sx*3.732,v=z+sz*3.732
        m.box('#99928a',u,.352,v,3.151,.307,.649,0,angle)
        for(let i=-2;i<=2;i++)m.box('#a46546',u+sx*i*.145,.559,v+sz*i*.145,3.266,.101,.119,0,angle)
      }
    }
  }
  for(const [x,z] of [[843,250],[840,305],[858,322],[823,247],[875,340],[928,347],[894,260],[895,270]]) {
    for(let i=0;i<7;i++) foliage(m,x+rng()*8,.212,z+rng()*6,rng,2.55+rng()*1.378)
  }
  for(let j=0;j<9;j++) {
    const theta=j*pi/8
    const x=821+7.3*Math.sin(theta),z=285.79+5.5*Math.cos(theta)
    m.box('#c8b4a0',x,.492,z,2.66,.587,1.18,0,theta)
    m.box('#99674a',x,.829,z,2.104,.095,.966,0,theta)
  }
  for(let i=0;i<15;i++){
    const u=817.7+i*2.678, v=263.16+i*.418
    foliage(m,u,.21,v,rng,.771)
    foliage(m,u+.713,.21,v-1.282,rng,.773)
  }
  m.box('#c4bca9',814,.191,274.5,4.41,.056,8.633)
  m.pipe('#b6af9b',820,.178,285.8,10.392,.087)
  m.pipe('#638e92',820,.244,285.8,9.327,.069)
  for(let i=0;i<23;i++)m.box('#98bcc1',820+(rng()-.5)*6,.286,285.8+(rng()-.5)*6,.39+rng(),.011,.087)
  for(const [x,z,yaw] of [[865,300.1,-.56],[817.32,270.56,-1.756]]){
    m.box('#66544a',x,1.065,z,3.381,1.748,.357,0,yaw)
    m.panel(labelPlate('添馬公園','Tamar Park','#6d5143'),x+.19*Math.sin(yaw),1.125,z+.19*Math.cos(yaw),3.142,1.14,0,yaw)
  }
  place(m,scene,'Tamar Park and approach',0,0)
}

export function admiralty(scene:T.Object3D,art:Art) {
  const start=scene.children.length
  const glass=facade()
  grounds(scene,art)
  skywalk(scene,art)
  centre(scene,glass,facade(true))
  publicOffices(scene,glass)
  const groups=scene.children.slice(start).map(obj=>({obj,bounds:new T.Box3().setFromObject(obj)}))
  const player=new T.Vector3()
  const busy=admiraltyLife(scene,art)
  return (p:Point,yaw:number,time=0,hour=13,rain=false)=>{
    player.set(p.x,1,p.z)
    const c=Math.cos(yaw),s=Math.sin(yaw)
    for(const {obj,bounds} of groups) {
      const dx=obj.position.x-p.x,dz=obj.position.z-p.z
      const wall=obj.name.endsWith('Wing')||obj.name.endsWith('Office')
      const near=dx*s+dz*c
      obj.visible=bounds.distanceToPoint(player)<98 &&
        !(obj.name.endsWith('Roof') && bounds.distanceToPoint(player)<22) &&
        !(wall&&near>3&&near<56&&Math.abs(dx*c-dz*s)<18)
    }
    return busy(p,yaw,time,hour,rain)
  }
}
