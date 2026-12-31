import { occupiedVerge } from './huhFronts'
import * as T from 'three'
import { tunnelBay, tunnelMaterials } from './crossTunnel'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { vegetation, stopPole } from './avenue'
import { local, gap, type Pose, type Point } from './road'
import { crossHeight, crossRoad, crossStops, crossPaths, crossRamps } from './crossHarbourLayout'

const sides=[-1,1], pi=Math.PI, g=.22
const ivory='#e3ddcd', steel='#a3b7b7', rail='#4c6671', beam='#9c998c'
const up='#a4f4aa', glow='!#ffde97'
const leaf=new T.IcosahedronGeometry(.5,0)
type Way = Pose & { y:number }
type Node = Point & { y?:number }
const level=(q:Node)=>q.y??g
const slope=(p:Pose):Way=>({...p,y:crossHeight(p.x,p.z,p.yaw)})
const sub=(p:Way,t:number,v:number,h=0):Way=>({...local(p,t,v),yaw:p.yaw,y:p.y+h})
const top=(x:number,z:number,yaw:number,y=g):Way=>({x,z,yaw,y})

export function span(m:Module,a:Node,b:Node,paint:string|T.Material,w:number,h:number,up:number,lap=.015) {
  const d=gap(a,b),v=level(b)-level(a)
  m.box(paint,(a.x+b.x)/2,(level(a)+level(b))/2+up,(a.z+b.z)/2,
    Math.hypot(d,v)+lap,h,w,0,Math.atan2(a.z-b.z,b.x-a.x),Math.atan2(v,d))
}

// Smooth, indexed strips. The lane, wall tiles and portal shell use the same
// section tangent and absolute surface height as the coach and its cameras.
export function strip(m:Module,line:Way[],surface:T.Material,v0:number,y0:number,v1:number,y1:number,tile=4) {
  const positions:number[]=[],uv:number[]=[],index:number[]=[]
  let d=0
  for(const [i,p] of line.entries()) {
    const a=local(p,0,v0),b=local(p,0,v1)
    if(i) {
      d+=gap(p,line[i-1])
      const k=i*2
      index.push(k-2,k-1,k, k,k-1,k+1)
    }
    positions.push(a.x,p.y+y0,a.z,b.x,p.y+y1,b.z)
    uv.push(d/tile,0,d/tile,Math.hypot(v1-v0,y1-y0)/tile)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(index)
  geom.computeVertexNormals()
  const mesh=new T.Mesh(geom,surface)
  mesh.receiveShadow=true
  m.root.add(mesh)
}
const paintFace=(color:string)=>new T.MeshLambertMaterial({color,side:T.DoubleSide})
const texture=(map:T.Texture)=>new T.MeshLambertMaterial({map:repeated(map,1,1),side:T.DoubleSide})
const tube=(p:Way)=>p.x>=32 && p.x<=856 && p.z<-506
function highway(scene:T.Object3D,art:Art) {
  const road=texture(art.asphalt), paving=texture(art.paving)
  const line=paintFace('#e6dfcd'),concrete=paintFace('#cdc1aa')
  for(const [k,path] of crossRoad.entries()) {
    const m=new Module()
    const way=path.map(slope)
    strip(m,way,road,-5.9,.008,5.9,.008,5.16)
    for (const side of sides) {
      const v=5.9*side
      // Slip roads for the northbound service and Mody Road. Leave
      // openings rather than burying the old pavement in a new road.
      const edges=k===0 ? side<0 ? [way.slice(0,164),way.slice(188)] :
        [way.slice(0,201),way.slice(286)] : [way]
      for(const way of edges) {
        strip(m,way,concrete,v,.008,v,.196)
        strip(m,way,concrete,v-.046,.196,v+.046,.196)
        strip(m,way,line,v-side*.35-.05,.019,v-side*.35+.05,.019)
        if(k===0) {
          const edge=side<0?-10.73:9.21
          strip(m,way,paving,Math.min(edge,v),.192,Math.max(edge,v),.192)
        }
      }
    }
    let d=0,next=1.4
    for(let j=1;j<way.length;j++){
      const a=way[j-1],b=way[j],len=gap(a,b)
      const yaw=Math.atan2(a.z-b.z,b.x-a.x)
      while(next<d+len) {
        const p=sub({...a,yaw},next-d,0)
        if(!tube(p))m.box('#dfddcb',p.x,.021,p.z,2.35,.01,.105,0,yaw)
        next+=5.9
      }
      d+=len
    }
    m.finish(scene,'cross · carriageway '+k)
  }
}

function gate(scene:T.Object3D,p:Way,enter:boolean) {
  const m=new Module()
  m.box('#72695d',0,7.59,4.64,2.5,2.23,20.97)
  m.box(ivory,0,8.71,4.64,2.75,.24,21.32)
  m.box('#474447',0,8.97,4.64,.49,.26,21.19)
  for(const v of [-6.58,4.23,15.12]) {
    m.box(beam,0,3.33,v,2.32,6.65,1.09)
    m.box('#d7c8a8',0,.66,v,3.1,1.33,1.21)
    for(let i=0;i<6;i++)m.box(i%2?'#d1942b':'#24282e',-1.21,1.58+i*.32,v,.14,.315,1.056,.27)
  }
  const side=enter?-1:1
  const name=print(label('海 底 隧 道','CROSS HARBOUR TUNNEL','#fff6d3','#37424a',684))
  m.panel(name,side*1.27,7.69,-1.01,8.79,1.51,0,side*pi/2)
  for(const v of [-2.93,1.41,6.62,11.14]) {
    m.box('#242b31',side*1.35,6.53,v,.32,.96,1.36)
    if (v<4) {
      m.box('!'+up,side*1.542,6.57,v,.09,.58,.136)
      for(const s of sides)m.box('!'+up,side*1.543,6.39,v+s*.142,.09,.126,.389,s*.79)
    } else for (const s of sides)m.box('!#ff5b47',side*1.54,6.53,v,.075,.112,.82,s*.81)
  }
  m.box('#536467',0,12.23,6.52,12.54,6.58,22.84)
  for(let i=0;i<9;i++)m.box('#97a49e',0,9.68+i*.61,6.52,12.83,.18,23.12)
  for(const v of [-3.7,1.45,8.44,14.88])m.box('#7a8584',0,16.3,v,9.72,1.93,4.13)
  m.finish(scene,'cross · bridge · tunnel gate '+Number(enter),p.x,p.z,p.yaw)
}

function bore(scene:T.Object3D) {
  const way=crossRoad[1].map(slope).filter(tube)
  const start=way[0],end=way.at(-1)!
  gate(scene,start,true)
  gate(scene,end,false)
  const kit=tunnelMaterials()
  const shell=paintFace('#354449'), trim=paintFace('#5c6666')
  const white=new T.MeshBasicMaterial({color:'#e1d8bb',side:T.DoubleSide})
  const boards=print(label('香港島','Hong Kong Island','#fff6de','#205a74'))
  const target=print(label('出口','EXIT','#fff','#287258',197))
  const slab=paintFace('#3d3c3e')
  const reflectors=new T.MeshBasicMaterial({color:'#7c7260'})
  // Keep the interior in short groups. Nearby panels and service recesses
  // follow the grade even where the alignment flares into Gloucester Road.
  for(let i=0;i<way.length-1;i+=26) {
    const body=new Module(), roof=new Module()
    const section=way.slice(i,i+27)
    for(const [v,s] of [[-5.88,1],[3.97,-1]]) {
      // Open the camera side together with the roof in exterior view.
      const wall=v>0?roof:body
      const u=v+s*.59
      strip(wall,section,kit.lower,v,.18,v-s*.36,2.29,6.38)
      strip(wall,section,kit.upper,v-s*.36,2.29,v,5.45,6.38)
      strip(wall,section,shell,v,.18,u,.18)
      strip(wall,section,trim,u,.01,u,.18)
      strip(wall,section,shell,v,5.34,v+s*1.28,6.53)
    }
    // The far edge of the cut through the bore meets the overburden.
    // Keep open water and the sky beyond the far tunnel wall out of view.
    strip(body,section,kit.vent,-5.87,5.34,-5.87,14.8,9.46)
    strip(body,section,kit.spill,-5.29,.036,3.34,.036,8.63)
    for(const edge of [-.89,-.56])strip(body,section,white,edge,.028,edge+.123,.028)
    strip(roof,section,shell,-4.62,6.53,2.72,6.53)
    strip(body,section,slab,4,-.3,15,-.3)
    strip(body,section,white,3.03,.023,3.14,.023)
    strip(body,section,white,-5.03,.022,-4.91,.022)
    for(let j=1;j<section.length;j++) {
      const a=section[j-1],b=section[j],n=i+j
      const p=(v:number,y:number,length=0)=>sub(a,length,v,y)
      tunnelBay(body,a,n,kit)
      for(const [v,y,w,h,color] of [
        [-5.1,6.77,1.58,.38,'#59616b'],[-5,7.12,.59,.19,'#212632'],
        [-4.9,9.6,.43,.27,'#704337'],[-4.9,9.72,.46,.047,'#bd7254'],
        [-4.9,10.15,.32,.14,'#596979'],[-4.92,11.4,.56,.73,'#1d2532'],
        [-4.92,11.79,.61,.11,'#354450'],
      ] as const)span(body,p(v,0),sub(b,0,v),'!'+color,w,h,y,.08)
      for(const v of [-4.03,2.11]) {
        const side=v<0?body:roof
        span(side,p(v,0),sub(b,0,v),'!#303540',.66,.31,6.21)
        const light=p(v,6.047,gap(a,b)/2)
        side.box(glow,light.x,light.y+(b.y-a.y)/2,light.z,1.33,.16,.55,0,a.yaw)
        side.box('!#fffbd7',light.x,light.y+(b.y-a.y)/2-.076,light.z,1.22,.082,.49,0,a.yaw)
      }
      span(roof,p(-.99,0),sub(b,0,-.99),'!#dbefff',.28,.089,6.02,-.12)
      if(n%4===0) {
        for(const v of [-5.19,3.23]) {
          const r=p(v,.27)
          const wall=v>0?roof:body
          wall.box('!#fff2b4',r.x,r.y,r.z,.13,.18,.147,0,r.yaw)
        }
        const r=p(-1,6.22)
        roof.box('#455054',r.x,r.y,r.z,.27,.37,8.46,0,r.yaw)
      }
      if(n%9===0) {
        const s=(n%18===0)?1:-1, v=s===1?-5.78:3.87
        const wall=v>0?roof:body
        const r=p(v,1.56)
        wall.box('#4c3f38',r.x,r.y,r.z,1.47,2.71,.192,0,r.yaw)
        for(let k=-2;k<=2;k++) {
          const u=p(v+.128*s,1.26,k*.21)
          wall.box('#a74736',u.x,u.y,u.z,.194,1.93,.096,0,u.yaw)
        }
        const q=p(v+.198*s,2.57)
        wall.panel(target,q.x,q.y,q.z,1.23,.57,0,r.yaw+(s<0?pi:0))
      }
      if (n%29===0) {
        const r=p(-1.41,5.6)
        roof.box('#1e333e',r.x,r.y,r.z,.19,1.06,4.14,0,r.yaw)
        const sign=p(-1.41,5.6,-.113)
        roof.panel(boards,sign.x,sign.y,sign.z,4,1,0,r.yaw-pi/2)
      }
      if (n%6===0) {
        const r=p(-2.9,.014)
        body.box(reflectors,r.x,r.y,r.z,1.98,.004,.018,0,r.yaw)
      }
    }
    body.finish(scene,'cross · bore '+i)
    roof.finish(scene,'cross · roof '+i)
  }
}

function stop(scene:T.Object3D,art:Art) {
  const station=crossStops[0]
  const m=new Module(), paving=texture(art.paving)
  const w=(x:number,z:number,y=g)=>top(x,z,0,y)
  strip(m,[w(-37,0),w(39,0)],paving,-5.37,-.012,0,-.012)
  strip(m,[w(-37,0),w(39,0)],paving,-10.63,-.022,-5.37,-.022)
  for(let i=-36;i<=38;i++) {
    m.box(i>=-7 && i<=3?'#f5c350':'#bfc4b1',i,g-.003,-.24,.972,.024,.36)
    if(i>=-7 && i<=3)continue
    m.box(rail,i,g+.53,-.22,.065,1.08,.071)
    m.box(steel,i+.5,g+1.04,-.22,1.014,.071,.085)
    m.box('#708383',i+.5,g+.43,-.22,1.014,.071,.085)
  }
  stopPole(m,1.72,-.52,station.x,station,['康莊道','Hong Chong Road'],'H2  H2K')
  for(let i=-34;i<26;i+=4) {
    m.box('#536562',i,1.79,-5.56,.17,3.54,.178)
    m.box('#81918a',i,3.38,-4.84,.174,.23,2.16)
    m.box('#b7bfb7',i,3.47,-5.63,.23,.144,2.04)
    m.box(rail,i+2,3.35,-5.84,4.1,.144,.17)
    if(i%3===0){
      m.box('#596664',i+1.05,1.82,-5.68,1.8,1.41,.136)
      for(let j=0;j<3;j++) {
        m.box(j===1?'#f1c251':'#ede1c0',i+.49+j*.56,1.82,-5.592,.52,1.22,.029)
        for(let k=0;k<6;k++)m.box('#637679',i+.49+j*.56,1.42+k*.151,-5.563,.42,.043,.02)
      }
    }
    if(i===-14)continue // Access to the northbound footbridge
    m.box('#acb296',i+2,1.03,-6.23,4.1,.91,.17)
    m.box(steel,i+2,1.54,-6.23,4.1,.077,.16)
  }
  m.finish(scene,'cross · Hung Hom interchange',station.x,station.z,station.yaw)
  const cover=new Module()
  for(let i=-34;i<26;i+=4) {
    cover.box('#7e968a',i+2,3.71,-4.18,4.03,.19,4.85,.064)
    cover.box('#335d51',i+2,3.64,-1.71,4.05,.31,.151)
    cover.box('#afc49e',i+2,3.79,-1.64,4.05,.062,.075)
    cover.box('!#ffe6ae',i+2,3.47,-3.71,2.54,.063,.137)
  }
  cover.finish(scene,'cross · roof · Hung Hom',station.x,station.z,station.yaw)
  const stairs=new Module()
  const [a,b]=crossRamps[0]
  const h=level(b)-level(a),len=gap(a,b),n=40
  const tread=(u:number,v:number)=>sub(top(a.x,a.z,station.yaw),(u/n)*len,v,(u/n)*h)
  for(let k=0;k<n;k++) {
    const p=tread(k+.5,0),q=tread(k,0)
    stairs.box('#bcb7a7',p.x,p.y-.12,p.z,len/n+.01,.193,3.69,0,p.yaw)
    stairs.box(k%5?ivory:'#e8ca88',q.x,p.y-.027,q.z,.049,.016,3.72,0,p.yaw)
  }
  span(stairs,a,b,beam,3.77,.35,-.37)
  for(const s of sides) {
    const u=s*1.77
    for(const h of [.22,1.07])span(stairs,tread(0,u),tread(n,u),steel,.084,.078,h)
    for(let i=0;i<=n;i+=4) {
      const p=tread(i,u)
      stairs.box(rail,p.x,p.y+.51,p.z,.063,1.07,.07,0,p.yaw)
    }
  }
  const [,elbow,entrance]=crossPaths[3]
  span(stairs,b,elbow,'#beb495',3.81,.58,-.302,.05)
  span(stairs,elbow,entrance,'#c9b999',3.7,.61,-.336,2.98)
  stairs.box(beam,elbow.x,3.12,elbow.z,1.13,6.21,1.56,0,station.yaw)
  for(const s of sides) {
    const yaw=Math.atan2(elbow.z-entrance.z,entrance.x-elbow.x)
    const r=(q:Node)=>sub(top(q.x,q.z,yaw,level(q)),1.39,s*1.77)
    for (const h of [.26,.58,1.1])span(stairs,r(elbow),r(entrance),h===1.1?steel:rail,.077,.07,h)
    for(let k=0;k<=8;k++){
      const p=sub(r(elbow),k*gap(elbow,entrance)/8,0)
      stairs.box(rail,p.x,p.y+.55,p.z,.068,1.09,.068)
    }
  }
  stairs.finish(scene,'cross · Cheong Wan Road steps')
  const hub=new Module()
  hub.box('#7c827d',0,3.22,-10.37,32,6.44,28.23)
  hub.box('#b0b7b2',0,6.62,-10.37,32.3,.35,28.65)
  hub.box('#4e5961',0,11.31,-14,30,9.02,22.48)
  for(let i=-6;i<=6;i++) {
    hub.box(i%2?'#5b7780':'#648997',i*2.18,11.1,-2.64,2.11,8.38,.18)
    hub.box(steel,i*2.18-1.1,11.27,-2.49,.092,8.69,.13)
    hub.box('#586069',i*2.18,6,-2.21,1.88,.13,.82)
  }
  hub.box('#204565',0,10.43,-2.1,7.7,1.78,.23)
  hub.panel(print(label('紅磡站　D1','Hung Hom Station','#f4f4e5','#1b3958',548)),0,10.42,-1.967,7.56,1.72)
  hub.box('#263441',0,8.17,-2.27,4.93,2.79,.4)
  for(const sign of sides)hub.box('#d5d4bd',sign*2.43,8.21,-2,.18,2.77,.39)
  for(let i=0;i<12;i++) {
    const z=-23.54+i*1.75
    hub.box(i%3?'#537a82':'#466d7c',-15.12,11.31,z,.44,8.3,1.69)
    hub.box('#d1c9b1',-15.41,11.37,z-.84,.29,8.96,.11)
    for(const y of [1.72,4.83])hub.box('#454d4d',-16.12,y,z,.49,1.34,1.56)
    hub.box('#8e948a',-16.16,3.14,z,.59,6.2,.102)
  }
  for(const y of [7.21,11.28,15.67])hub.box('#b0aca1',-15.27,y,-13.2,.56,.2,21.98)
  const id=print(label('紅磡站','Hung Hom Station','#fff8df','#124569',442))
  hub.box('#193751',-15.73,11.37,-10.3,.31,2.68,10.12)
  hub.panel(id,-15.91,11.37,-10.3,9.88,2.55,0,-pi/2)
  for(let k=0;k<5;k++) {
    hub.box('#c1bbaa',k*4.61-10,16.61,-10,3.96,1.73,5.66)
    hub.box('#706b5f',k*4.61-10,17.5,-10,3.4,.19,4.8)
  }
  hub.finish(scene,'cross · Hung Hom D1 exterior',entrance.x,entrance.z,-.2)
}

// Looking out from the upper deck: a sea wall on the harbour side, lower
// commercial blocks inland, then the ramps and crossings around Hung Hom.
function easternRoad(scene:T.Object3D,art:Art) {
  const coast=crossRoad[0].map(slope), tunnel=crossRoad[1].map(slope)
  const {tree}=vegetation(art),random=seeded(941)
  const water=paint(128,128,c=>{
    c.fillStyle='#397587'
    c.fillRect(0,0,128,128)
    for(let i=0;i<460;i++) {
      c.fillStyle=i%2?'#64abb879':'#29576569'
      c.fillRect(random()*128,random()*128,2+random()*18,1)
    }
  })
  const slab=new Module()
  slab.box('#788372',-166,-.57,-542,394,.998,305)
  slab.box('#788372',134,-.57,-463,206,.998,148)
  slab.box('#788372',69,-.57,-626,76,.998,125)
  slab.box('#888678',68,-.57,-557.97,76,.998,9.68)
  slab.box('#888678',66,-.57,-539.02,72,.998,3.68)
  slab.box('#a6957d',-208,-.58,-676,339,.98,131)
  slab.box('#898f7b',862,-.61,-617,153,.99,107)
  slab.box('#898f7b',894,-.61,-520,72,.99,111)
  slab.box('#9aa08c',895,-.61,-467,81,.98,124)
  const harbour=coast.filter(p=>p.x>=80)
  strip(slab,harbour,paintFace('#a79e86'),9.2,.116,19,.116)
  strip(slab,harbour,paintFace('#4f6065'),19,.116,19,-1.1)
  strip(slab,harbour,texture(water),19,-.032,193,-.032,15)
  // Trim the coast at the covered approach. The sea surface must stay clear
  // of the tunnel as the bore descends beneath the waterline.
  const wave=(slab.root.children.at(-1) as T.Mesh).geometry.attributes.position
  for(let k=0;k<wave.count;k++)wave.setZ(k,Math.max(-539,wave.getZ(k)))
  slab.finish(scene,'cross · waterfront')
  const sets=Array.from({length:6},()=>new Module())
  let d=0, plant=8, lamp=11, lot=25
  const tones=[['#906955','#345264','#dfcdb1'], ['#a1a89b','#2a565e','#c3bdae'],
    ['#9a9b8e','#445960','#d7c7ad'],['#647e7e','#315462','#a1b4b3']]
  for(let i=1;i<coast.length;i++) {
    const p=coast[i],a=coast[i-1]
    d+=gap(a,p)
    const m=sets[Math.floor(d/153)]
    // End the surface balustrade at the same edge as the sea. The
    // extrapolated shoreline otherwise crosses the passing lane below.
    const u=sub(a,0,18.6),v=sub(p,0,18.6)
    if (p.x>=49 && Math.min(u.z,v.z)>=-539) {
      for(const y of [.42,1.21])span(m,u,v,rail,.077,.088,y)
      m.box(steel,v.x,.68,v.z,.088,1.14,.083,0,p.yaw)
    }
    if(i>coast.length-5)break
    if(d>lamp && (p.x>57||p.x< -172&&i<384||p.z> -525&&p.x> -45)) {
      const s=(i%2)?1:-1, r=sub(p,0,7.47*s),head=sub(r,0,-s*2.41)
      m.pipe('#596465',r.x,3.91,r.z,.137,7.82)
      m.pipe('#697879',r.x,.93,r.z,.237,1.63)
      m.box(rail,head.x,8.1,head.z,.48,.13,.96,0,p.yaw)
      m.box('!#ffe7c5',head.x,8.03,head.z,.33,.06,.81,0,p.yaw)
      m.box(steel,(head.x+r.x)/2,7.98,(head.z+r.z)/2,.13,.13,2.63,s*.19,p.yaw)
      lamp=d+20.5
    }
    if(d>plant) {
      for(const side of sides) {
        const t=sub(p,0,side*(p.x>49?11.68:8.44))
        if(side===1 && i>=201&&i<=286 || side===-1&&i>=161&&i<190)continue
        if(side===-1 && p.x< -218 || p.x<-126 && p.z<-606)continue
        // Leave the reconstructed stair approaches open on both banks.
        const entry=t.x>207&&t.x<255&&t.z> -397&&t.z< -352
          ||t.x> -62&&t.x< -18&&t.z> -516&&t.z< -500
        if(random()<.72&&!entry&&!occupiedVerge(t))tree(m,t.x,t.z,i*3+side)
        for(let j=-4;j<4;j++) {
          const q=sub(t,.92*j,side*(random()+1.46))
          const colour=random()<.56?'#4d6c46':'#809459',height=.74+random()*.91
          const flower=j%3===0?(random()<.5?'#ef9c79':'#d09a47'):''
          if(entry||occupiedVerge(q))continue
          m.add(leaf,colour,q.x,.57,q.z,1.68,height,1.35,.22,i)
          if(flower)m.add(leaf,flower,q.x,1.11,q.z,.41,.39,.44)
        }
      }
      plant=d+8.7
    }
    if(d<lot || p.x<80)continue
    const [clad,glass,trim]=tones[Math.floor(random()*4)]
    const width=17+random()*18, height=25+random()*29
    const t=sub(p,0,-21)
    lot=d+width+5.3
    // Replace these procedural slabs with the Mody Road hotel and arcades.
    // Keep the following plots on their existing seeded material sequence.
    if((t.x>68&&t.x<140&&t.z< -420)||(t.x>164&&t.x<210&&t.z< -370)){
      for(let u=-width*.47;u<width*.48;u+=2.58)random()
      continue
    }
    m.box(clad,t.x,height/2,t.z,width,height,16.2,0,p.yaw)
    for(let y=2.13;y<height-1.5;y+=2.77) {
      m.box(glass,t.x,y,t.z,width+.19,1.98,16.42,0,p.yaw)
      m.box(trim,t.x,y+1.11,t.z,width+.5,.18,16.72,0,p.yaw)
    }
    for(let u=-width*.47;u<width*.48;u+=2.58){
      const q=sub(t,u,8.33)
      m.box(trim,q.x,height/2,q.z,.23,height,.31,0,p.yaw)
      m.box(clad,q.x,2.39,q.z,.38,4.73,1.14,0,p.yaw)
      if(random()>.48) {
        const r=sub(q,0,.29)
        m.box('!#e2b375',r.x,4.15,r.z,1.53,.077,.74,0,p.yaw)
      }
    }
    const cap=sub(t,0,9.1)
    m.box(clad,cap.x,4.66,cap.z,width+.45,.49,2.86,0,p.yaw)
    m.box(trim,t.x,height+.33,t.z,width+.48,.67,16.8,0,p.yaw)
    m.box('#66797b',t.x,height+1.58,t.z,width*.72,2.43,9.8,0,p.yaw)
  }
  for(const [k,m] of sets.entries())m.finish(scene,'cross · east streets '+k)
  const bridge=new Module()
  for(const [x,z,yaw,width] of [[47,-541,1.39,78],[-53,-558,1.31,56]]) {
    const p=top(x,z,yaw,7.2)
    const west=sub(p,-width/2,0),east=sub(p,width/2,0)
    span(bridge,west,east,beam,4.46,.81,0)
    for(const s of sides) {
      const u=sub(west,0,s*2.13),v=sub(east,0,s*2.13)
      span(bridge,u,v,rail,.17,.74,.81)
      span(bridge,u,v,steel,.108,.094,1.49)
      for(let j=0;j<width;j+=2.21) {
        const q=sub(u,j,0)
        bridge.box(rail,q.x,8.32,q.z,.077,.77,.153,0,yaw)
      }
    }
    for(const s of sides) {
      const r=sub(p,s*(width/2-2.9),0)
      bridge.box('#958e7b',r.x,3.47,r.z,1.77,6.91,3.59,0,yaw)
    }
  }
  bridge.finish(scene,'cross · bridge · Hung Hom')
  const land=new Module()
  // Low-level engineering blocks along the looping approach and island exit.
  for(const [x,z,w,h,d] of [[-89,-464,38,28,27],[-165,-492,45,22,28],[-218,-521,33,24,32],
    [-265,-550,22,41,19],[-300,-675,47,19,24],[-220,-673,66,37,19],[-139,-656,41,31,31],
    [-103,-639,27,47,24],[-39,-655,58,19,26],[10,-605,24,46,31],
    [888,-564,22,34,27],[845,-598,36,57,24],[828,-487,35,35,17]]) {
    land.box('#b1a089',x,h/2,z,w,h,d)
    for(let k=2;k<h-1;k+=2.91) {
      land.box('#4a6571',x,k,z,w+.21,1.9,d+.27)
      land.box('#9ea7a3',x,k+1.09,z,w+.41,.36,d+.38)
    }
    for(let u=-w*.46;u<w*.48;u+=3.9)land.box(steel,x+u,h/2,z,.2,h,d+.55)
    land.box('#77807d',x,h+.85,z,w*.7,1.64,d*.51)
  }
  for(const [index,row] of [coast,tunnel].entries()) {
    for(let i=0;i<row.length;i+=3) {
      const q=row[i]
      if (index===0 && (q.x>21 || q.x<-231 || q.z< -600))continue
      if (index===1 && (tube(q) || q.x>890 || q.x<-37))continue
      for(const s of sides) {
        const t=sub(q,0,s*(21+random()*5))
        if(t.x<-35 && t.z<-528 && t.x>-185)continue
        if(t.x<0 && t.z<-553 && t.z>-608)continue
        if(coast.some(p=>gap(p,t)<11) || tunnel.some(p=>gap(p,t)<11))continue
        tree(land,t.x,t.z,i*3+s)
      }
    }
  }
  land.finish(scene,'cross · approach buildings')
}

function tunnelCars(scene:T.Object3D) {
  // Hong Kong-bound and Kowloon-bound bores are physically separate. These cars
  // overtake the coach on the adjacent lane of the Hong Kong-bound bore.
  const route=crossRoad[1].filter(p=>p.x>=-20 && p.x<=890)
  const lengths=[0]
  for(let i=1;i<route.length;i++)lengths.push(lengths[i-1]+gap(route[i-1],route[i]))
  const distance=lengths.at(-1)!,cars=new T.Group()
  const tones=['#bcc6c6','#9d4735','#bca38c','#475463','#64838a','#868374']
  const fleet=Array.from({length:16},(_,i)=>{
    const m=new Module(), color=tones[i%tones.length],van=i%5===1
    m.box(color,0,.66,0,4.41,.88,1.86)
    m.box('#1c303f',-.17,1.21,0,3.05,.77,1.76)
    m.box(color,-.16,1.68,0,2.99,.16,1.81)
    if(van){
      m.box('#c9c8b8',-.78,1.61,0,3.1,1.29,1.93)
      for(const s of sides){
        m.box('#8d938e',-.86,1.49,s*.97,2.48,.55,.041)
        m.box('#b7b6a9',-.86,1.49,s*.994,2.36,.45,.031)
        m.box('#d78e42',-.86,1,s*.981,2.57,.084,.046)
      }
    }
    for(const s of sides) {
      m.pipe('#1e2226',s*1.36,.34,0,.67,1.97,pi/2)
      m.pipe('#b4afa1',s*1.36,.34,0,.41,1.99,pi/2)
      m.pipe('#454752',s*1.36,.34,0,.22,2.01,pi/2)
      m.box('#5d666a',.96,1.1,s*.99,.24,.16,.24)
      m.box('#ccc6ac',.13,.83,s*.94,.24,.07,.05)
      m.box('#dcdcd5',-.17,1.61,s*.89,3.03,.054,.058)
      m.box('!#e3442f',-2.23,.61,s*.64,.071,.237,.42)
      m.box('!#ffebba',2.22,.73,s*.61,.064,.173,.43)
      m.box(color,-.34,1.39,s*.9,.11,.58,.06)
    }
    m.box('!#eaca52',-2.228,.43,0,.074,.19,.67)
    return m.finish(cars,'Tunnel traffic '+i)
  })
  function update(time:number) {
    for(const [i,car] of fleet.entries()){
      const d=(time*10.96+i*distance/fleet.length)%distance
      let j=1
      while(j<lengths.length-1 && lengths[j]<d)j++
      const a=route[j-1],b=route[j], yaw=Math.atan2(a.z-b.z,b.x-a.x)
      const p=local({...a,yaw},d-lengths[j-1],1.45)
      const y=crossHeight(p.x,p.z,yaw)
      const height=(u:number)=>crossHeight(p.x+u*Math.cos(yaw),p.z-u*Math.sin(yaw),yaw)
      car.position.set(p.x,y,p.z)
      car.rotation.set(0,yaw,Math.atan2(height(2)-height(-2),4),'YXZ')
    }
  }
  cars.name='cross · traffic'
  scene.add(cars)
  update(0)
  return update
}

export function crossHarbour(scene:T.Object3D,art:Art) {
  highway(scene,art)
  bore(scene)
  stop(scene,art)
  easternRoad(scene,art)
  campus(scene,art)
  interchange(scene,art)
  return tunnelCars(scene)
}

// PolyU’s red-brick podium fronts the outside of the Hung Hom loop. The
// lower service street runs below the walkways between the staggered blocks.
function campus(scene:T.Object3D,art:Art) {
  const m=new Module(),rnd=seeded(878),{tree}=vegetation(art)
  const front=top(-220,-564,-.47,0)
  const asphalt=texture(art.asphalt)
  strip(m,[sub(front,-52,0),sub(front,68,0)],asphalt,-4,-.015,4,-.015)
  for(let j=-9;j<=11;j++) {
    const u=j*5.5,q=sub(front,u,0)
    m.box(ivory,q.x,.001,q.z,2.03,.012,.118,0,q.yaw)
    for(const s of sides) {
      const p=sub(front,u,s*4.24)
      m.box(beam,p.x,.143,p.z,5.54,.35,.42,0,p.yaw)
      if(j%2===0)tree(m,p.x,p.z,j*5+s)
    }
  }
  const brick=['#944b3a','#ad6150','#a4543c']
  for(const [x,z,w,h,d] of [[-236,-550,31,26,16],[-213,-529,22,42,24],[-184,-525,29,24,17],
    [-250,-522,22,37,21],[-258,-573,23,17,19],[-292,-560,29,23,13]]) {
    const c=brick[Math.floor(rnd()*3)]
    m.box(c,x,h/2,z,w,h,d)
    for(let y=5.2;y<h-1;y+=2.84) {
      m.box('#35464d',x,y,z,w+.2,1.63,d+.2)
      m.box('#cb9270',x,y-.87,z,w+.51,.18,d+.55)
      m.box('#ba6a47',x,y+.88,z,w+.63,.27,d+.66)
    }
    for(const s of sides) {
      for(let u=-w*.46;u<=w*.475;u+=2.26) {
        m.box(c,x+u,h*.51,z+s*(d/2+.14),.29,h*.99,.91)
        if(u<-w*.21)m.box('#66382b',x+u,2.19,z+s*(d/2+.19),1.89,4.31,.21)
      }
      for(let v=-d*.47;v<d*.48;v+=2.61)m.box(c,x+s*(w/2+.13),h*.51,z+v,.81,h,.34)
    }
    m.box('#bd8560',x,h,z,w+.54,.32,d+.57)
    m.box(c,x,h+1.16,z,w*.73,2.29,d*.48)
  }
  for(const [x,z,l] of [[-245,-562,29],[-218,-547,35],[-191,-534,31]]) {
    const a=top(x,z,-.47)
    m.box('#954c38',x,5.89,z,l,.89,7.22,0,a.yaw)
    m.box('#bf7656',x,6.72,z,l,.94,7.31,0,a.yaw)
    m.box('#747851',x,7.27,z,l,.18,7.08,0,a.yaw)
    for(let i=-3;i<=3;i++){
      const p=sub(a,i*3.88,0)
      m.box('#90513b',p.x,2.83,p.z,1.06,5.7,1.45,0,p.yaw)
      m.add(leaf,i%2?'#728b42':'#597048',p.x,7.49,p.z,4.77,1.63,5.86,0,i)
    }
  }
  for(let j=0;j<17;j++) {
    const a=sub(front,j*4.3-37,-6.1)
    m.box('#988579',a.x,.57,a.z,4.29,1.21,.48,0,a.yaw)
    m.box(rail,a.x,1.31,a.z,4.24,.11,.144,0,a.yaw)
    for(let i=-2;i<=2;i++) {
      const p=sub(a,i*.85,.74)
      m.add(leaf,i%2?'#528443':'#768d4b',p.x,.63,p.z,1.65,1.43,1.76,0,i*.44)
      if(i%2)m.add(leaf,'#fa9457',p.x,1.15,p.z,.47,.38,.54)
    }
  }
  m.finish(scene,'cross · university podium')
}

function interchange(scene:T.Object3D,art:Art) {
  const m=new Module(),{tree}=vegetation(art),rnd=seeded(261)
  const station=top(-111.24,-582.52,-.38,0)
  const lane=texture(art.asphalt)
  // An open-sided multi-storey parking block behind the waiting shelters.
  strip(m,[sub(station,-58,0),sub(station,38,0)],lane,-23,.008,-11,.008)
  for(let k=-8;k<=5;k++) {
    const p=sub(station,k*6.4,-13)
    m.box('#b8b8ab',p.x,.034,p.z,2.3,.026,.11,0,p.yaw)
    const t=sub(station,k*6.4,-10.48)
    if(k<2&&(k< -5||k>=-1))tree(m,t.x,t.z,k*21-6)
  }
  for(let n=0;n<2;n++) {
    const center=sub(station,n===0?-29.2:-.94,-29.6)
    for(let i=0;i<5;i++) {
      m.box('#9a9488',center.x,.3+i*3.43,center.z,28.09,.41,18.6,0,center.yaw)
      const front=sub(center,0,9.03)
      m.box('#bbb6ad',front.x,.91+i*3.43,front.z,28.19,.92,.49,0,front.yaw)
      for(let j=-4;j<=4;j++) {
        const p=sub(center,j*3.05,6.27)
        if(rnd()>.31) {
          m.box(j%3?'#d6ccae':'#506275',p.x,1.32+i*3.43,p.z,1.88,1.29,4.12,0,p.yaw)
          m.box('#29393f',p.x,1.95+i*3.43,p.z,1.73,.49,2.63,0,p.yaw)
        }
        m.box('#e1d6ba',p.x,1.87+i*3.43,p.z,.19,3.52,4.82,0,p.yaw)
      }
    }
    const p=sub(center,0,9.53)
    const labelP=print(label('P','','#fff','#1d5496',131))
    m.panel(labelP,p.x,9.44,p.z,2.31,2.31,0,p.yaw)
  }
  // A flared arena silhouette behind the station. Keep its four trapezoidal
  // sides as true stepped solids, with contrasting diagonal structural ribs.
  const arena=top(-20,-630,-.13,0)
  for(let i=0;i<25;i++) {
    const d=22+i*1.13
    m.box(i>21?'#ddddd0':i%4?'#89989a':'#748087',arena.x,.88+i*.89,arena.z,d,.96,d,0,arena.yaw)
  }
  for(const side of sides)for(let i=-5;i<=5;i++) {
    const a=sub(arena,i*1.99,side*11.6,1)
    const b=sub(arena,i*4.51,side*25.15,22)
    span(m,a,b,'#c9cbc5',.45,.41,0)
  }
  // Tunnel administration, a rear service lane, louvred ventilation hall,
  // driveway and maintenance vans. They sit outside both portal envelopes.
  m.box('#877f70',19,-.193,-591.8,134,.33,66)
  strip(m,[top(-42,-576,0,0),top(82,-576,0,0)],lane,-5,.004,5,.004)
  for(let j=-6;j<=11;j++){
    m.box('#ebe2c5',j*6,.022,-576,2.91,.012,.15)
    m.box(beam,j*6,.24,-581.3,6.05,.49,.48)
  }
  for(const [x,z,w,d,h] of [[-40,-570,13,9,11],[7,-595,34,18,10],[47,-593,23,19,21],[74,-574,12,13,12]]) {
    m.box('#b79f7e',x,h/2,z,w,h,d)
    for(let i=1.5;i<h-.42;i+=2.55) {
      m.box('#48565a',x,i,z,w+.3,1.32,d+.33)
      m.box('#b9baa8',x,i+.73,z,w+.64,.22,d+.77)
    }
    m.box('#847e72',x,h+.64,z,w*.9,1.46,d*.86)
    for(const s of sides)for(let j=-2;j<=2;j++) {
      m.box('#ccbd9c',x+s*(w/2+.23),h*.5,z+j*d*.193,.49,h,.344)
    }
  }
  for(let j=-5;j<=4;j++) {
    const x=j*5.67,z=-565.32
    m.box('#a6a490',x,.15,z+4.3,5.74,.33,.37)
    m.box('#ddd3af',x-2.6,.017,z,.094,.01,7.1)
    if(j===-1 || j===3)continue
    m.box(j%3?'#ddccad':'#e2ac53',x,1.21,z,2.31,2.07,5.33)
    m.box('#3e5159',x,1.54,z+2,2.37,.89,1.41)
    m.box('#455154',x,.47,z+2.71,1.77,.23,.12)
    for(const s of sides) {
      m.box('#222a34',x,.37,z+s*1.74,2.41,.74,.82)
      m.box('#ffe8b1',x+s*.86,.84,z+2.71,.35,.23,.12)
    }
  }
  for(let i=0;i<19;i++){
    const x=-34+i*4.18,z=-559.2
    if(i%3===1)tree(m,x,z,109+i)
    m.box('#868170',x,.28,z,4.21,.57,1.39)
    for(let n=-2;n<3;n++)m.add(leaf,n%3?'#597746':'#738b42',x+n*.87,1.03,z,1.68,1.61,1.55,0,n)
  }
  const arrow=print(label('香港島','Hong Kong Island','#f0f6ea','#29618a'))
  m.box('#5d7072',-17,3.74,-556.18,.22,7.58,.25)
  m.box('#9dadaf',-17,7.54,-554.7,.19,.21,3.72)
  m.box('#224765',-17,6.87,-553.98,.14,1.82,5.92)
  m.panel(arrow,-17.09,6.87,-553.98,5.75,1.67,0,-pi/2)
  m.finish(scene,'cross · Hung Hom parking and tunnel works')
}
