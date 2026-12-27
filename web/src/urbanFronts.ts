import * as T from 'three'
import { Module, type Art, paint, repeated, label, seeded } from './art'
import { ground } from './walk'
import { openings } from './nathan'
import { nathanCentre, nathanSlope, nathanVisible } from './nathanLayout'
import { nightfall } from './solar'
import type { Game } from './journey'

const iron='#324044',milk='#e1d3b6',jet='#26242e'
const half=Math.PI/2
const sides=[-1,1]

// Draw the objects behind the sash at pixel scale. The sill, frame, blind,
// projecting bays, air conditioners and railings have separate geometry.
function room(seed:number,lit:boolean){
  const map=paint(168,96,c=>{
    const rand=seeded(seed)
    const fill=(colour:string,x:number,y:number,w:number,h:number)=>{
      c.fillStyle=colour;c.fillRect(x,y,w,h)
    }
    fill(lit?'#916343':'#37445b',0,0,168,96)
    for(let i=0;i<4;i++){
      const u=i*42
      const colour=lit?['#ffcd87','#b98b57','#ffddaa','#c38b6c']:['#517178','#889899','#50565d','#72808a']
      fill(colour[(i+seed)%4],u,13,41,57)
      fill(lit?'#fff4c3':'#beb1a3',u+8,15,22,3)
      for(let r=0;r<6;r++)fill('#111a2735',u,13+2*r,41,1)
      if(i===seed%4){
        for(let j=0;j<3;j++)fill('#382c2e',u+7+8*j,30+j*2,3,33)
        fill('#383445',u+4,61,32,8)
      }
      for(let j=0;j<6;j++){
        const h=Math.round(rand()*16)+5
        fill(['#554841','#35465d','#574046'][j%3],u+6*j,84-h,5,h)
      }
      fill(iron,u,0,3,96)
    }
    for(const y of [0,31,83])fill(iron,0,y,168,4)
    for(let j=0;j<95;j++)fill('#c4eff321',76-j, j,13,1)
  })
  return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff})
}

export function fixtures(art:Art){
  const lamp=new T.MeshBasicMaterial(), rooms=[room(7,true),room(14,true),room(12,false)]
  const tiles=new T.MeshLambertMaterial({map:repeated(art.paving,4,3),color:'#c6b7a5'})
  const grille=paint(64,64,c=>{
    c.fillStyle='#d0c6ad';c.fillRect(0,0,64,64)
    c.fillStyle='#283236';c.beginPath();c.arc(27,32,24,0,Math.PI*2);c.fill()
    c.fillStyle='#989987'
    for(let i=3;i<60;i+=5){c.fillRect(i,5,1,54);c.fillRect(1,i,62,1)}
    c.fillRect(23,27,8,9)
    c.fillStyle='#405e78';c.fillRect(53,5,9,6)
  })
  const fan=new T.MeshLambertMaterial({map:grille})
  const notice=paint(112,144,c=>{
    const colours=['#f5e2af','#e3e4ca','#89b9a7','#dd9461']
    c.fillStyle='#224f55';c.fillRect(0,0,112,144)
    for(let i=0;i<6;i++){
      const x=8+i%2*52,y=10+Math.floor(i/2)*44
      c.fillStyle=colours[i%4];c.fillRect(x,y,43,38)
      c.fillStyle=i%2?'#775355':'#bd3c27';c.fillRect(x+4,y+3,35,5)
      c.fillStyle='#53504c'
      for(let j=0;j<5;j++)c.fillRect(x+5,y+13+j*4,25+j,1)
    }
  })
  const board=new T.MeshLambertMaterial({map:notice})
  const sign=(a:string,b:string,back:string)=>new T.MeshBasicMaterial({map:label(a,b,'#ffedc6',back,344)})
  const delivery=sign('上 落 貨','LOADING','#3c514e'), lift=sign('升 降 機','LIFT','#7d3441')
  const reflection=paint(96,96,c=>{
    const halo=c.createRadialGradient(48,48,0,48,48,48)
    halo.addColorStop(0,'#ffedcbff');halo.addColorStop(.54,'#ffe4b43b');halo.addColorStop(1,'#ffc48500')
    c.fillStyle=halo;c.fillRect(0,0,96,96)
  })
  const wet=new T.MeshBasicMaterial({map:reflection,transparent:true,depthWrite:false,
    color:'#f2b986',blending:T.AdditiveBlending})
  function light(hour:number,rain:number){
    const dark=nightfall(hour)
    lamp.color.setRGB(1,.65,.32).multiplyScalar(.66+.87*dark)
    rooms.forEach((mat,i)=>{
      const evening=T.MathUtils.smoothstep(hour,16.5+i,18.1+i*.68)
      const rest=T.MathUtils.smoothstep(hour,21+i,22.2+i*.7)
      mat.emissiveIntensity=.09+(i<2?.45:.11)*dark+(i<2?.66:.1)*evening*(1-rest)
    })
    wet.opacity=.009+dark*.207+rain*(.089+.16*dark)
  }
  return {lamp,rooms,tiles,fan,board,delivery,lift,wet,light}
}
export type Fixtures=ReturnType<typeof fixtures>
export function cooling(m:Module,k:Fixtures,x:number,y:number,z:number){
  m.box('#a99e8c',x,y,z+.24,.95,.64,.54)
  m.panel(k.fan,x,y,z+.518,.923,.618)
  for(const s of sides){
    m.box(iron,x+s*.32,y-.347,z+.27,.057,.065,.66)
    m.box(iron,x+s*.32,y-.52,z+.18,.055,.065,.46,-.69)
  }
}
export function eaves(m:Module,k:Fixtures,x:number,y:number,z:number,w:number,colour:string){
  const n=Math.ceil(w/.34)
  for(let j=0;j<n;j++){
    const u=x+((j+.5)/n-.5)*w
    m.box(j%3===0?milk:colour,u,y,z+.63,w/n,.099,1.39,.24)
    m.box(j%3===0?'#dcc7a9':colour,u,y-.24,z+1.306,w/n,.22,.072)
  }
  m.box(iron,x,y+.18,z,w+.07,.16,.24)
  m.box(k.lamp,x,y-.32,z+.43,w-.22,.06,.12)
  for(const s of sides)m.box(iron,x+s*(w/2-.083),y-.39,z+.56,.058,.06,1.38,-.43)
}

// Return wall in the street mouth. Y above the pavement, +Z out of the shop.
// The corner remains open down its full depth. Hung components are above heads.
function returnWall(parent:T.Group,k:Fixtures,side:number,width:number,seed:number){
  const m=new Module(),skin=['#b59983','#9bafa6','#c3ac83','#a77e6e'][seed%4]
  const shade=['#24766b','#b34839','#315477','#9e6029'][seed%4]
  m.box(skin,0,6.56,-.116,16.21,13.12,.211)
  for(let i=0;i<5;i++){
    const x=(i-2)*3.21
    m.box(i%2?jet:iron,x,1.52,.03,2.97,3.04,.11)
    if((seed+i)%3===0){
      for(let t=0;t<14;t++)m.box(t%2?'#645e57':'#756f64',x,.23+t*.192,.131,2.86,.175,.121)
      m.box(iron,x,.11,.187,2.9,.13,.15)
    }else{
      m.panel(k.rooms[(i+seed)%2],x,1.71,.12,2.82,2.29)
      for(const s of sides)m.box(milk,x+s*.49,1.61,.15,.048,2.52,.075)
      m.box('#7f6051',x,.29,.19,2.94,.58,.27)
    }
    m.box(iron,x,3.12,.125,3.21,.41,.34)
    for(let j=0;j<3;j++){
      const y=4.83+j*3.08
      m.panel(k.rooms[(i+j+seed)%3],x,y,.018,2.61,1.78)
      m.box(milk,x,y-.91,.122,2.86,.14,.41)
      m.box(iron,x,y+.277,.067,2.67,.066,.148)
      if((i+j+seed)%5===1)cooling(m,k,x+.53,y-.68,.21)
    }
  }
  // Stagger the awnings so the near pool of light and the handover remain visible.
  eaves(m,k,side>0?-1.53:side*5.02,3.28,.12,5.87,shade)
  m.box(iron,side*2.44,4.97,.78,.121,2.22,1.59)
  for(const h of [4.15,5.79]){
    m.box('#5e5a50',side*2.43,h,.91,.274,.09,1.91)
    m.box(k.lamp,side*2.43,h-.082,1.755,.27,.087,.175)
  }
  m.panel(k.board,side*2.514,4.99,.88,1.29,1.47,0,half*side)
  m.box(k.lamp,side*2.449,5.81,.83,.163,.17,1.53)
  m.box(k.lamp,side*2.449,4.11,.83,.163,.17,1.53)
  m.box(k.lamp,side*2.449,4.96,1.564,.163,1.68,.081)
  for(const i of [-4.81,1.63,7.86]){
    m.pipe('#746659',i,6.37,.269,.121,12.74)
    for(let j=0;j<4;j++)m.box(iron,i,1+j*3.07,.269,.167,.11,.196)
  }
  m.box('#605d57',0,.049,.33,16.1,.093,.69)
  m.finish(parent,'Urban · corner '+side,side*(width/2-.07),-19.39,-side*half)
}

export function endWall(parent:T.Group,k:Fixtures,w:number,z:number,seed:number){
  const m=new Module()
  m.box('#aa9581',0,7.84,-.25,w+1.2,15.68,.43)
  const n=w>8?4:3
  for(let i=0;i<n;i++){
    const width=(w+.64)/n, x=(i-(n-1)/2)*width
    m.box(iron,x,1.62,.025,width-.17,3.24,.11)
    m.panel(k.rooms[(seed+i)%2],x,1.96,.094,width-.22,2.46)
    for(let j=0;j<4;j++){
      const y=4.89+3.11*j
      m.panel(k.rooms[(i+j+seed)%3],x,y,.031,width-.29,1.93)
      m.box(milk,x,y-.99,.119,width-.14,.104,.36)
      m.box(iron,x,y-.18,.28,width-.29,.06,.061)
      for(const s of sides)m.box(iron,x+s*width*.37,y-.51,.28,.06,.72,.064)
      if((j+i)%4===0)cooling(m,k,x,y-.75,.31)
    }
    m.box('#615452',x+width/2,7.8,.048,.113,15.59,.21)
  }
  eaves(m,k,0,3.18,.21,w-.31,seed%2?'#803646':'#32736a')
  m.finish(parent,'Urban · cross lane',0,z)
}

// Share the same side and sheared frame as Nathan's existing branches, without
// creating a new connection through a shop or across a split-level street.
function serviceLane(parent:T.Group,k:Fixtures,w:number,style:number){
  const m=new Module()
  for(const sign of sides){
    const x=sign*(w/2-1.19)
    m.box('#858079',x+sign*.58,-.064,-19.67,1.24,.141,16.98)
    m.panel(k.tiles,x+sign*.58,.009,-19.67,1.224,16.97,-half)
    for(let i=0;i<17;i++){
      const z=-11.67-i
      m.box(i%4?'#c3b099':'#b7a88e',x,.024,z,.151,.072,.972)
      for(const dx of [.17,.336])m.box('#d3a239',x-sign*dx,-.003,z,.087,.009,1.005)
      if((i+style)%6===2){
        m.box('#323435',x-sign*.547,-.0035,z,.303,.008,.69)
        for(let j=0;j<7;j++)m.box('#787568',x-sign*.547,.004,z+.085*j-.24,.25,.013,.029)
      }
    }
    for(const z of [-13.71,-21.04,-25.73]){
      m.box(iron,x+sign*.155,.396,z,.095,.772,.094)
      m.box('#d9b65b',x+sign*.155,.67,z,.103,.14,.099)
    }
    if(sign<0){
      const z=-15.27-style*.49
      for(let i=0;i<2;i++){
        const cx=x-.55,cz=z+i*.837
        m.box(i?'#774a31':'#356655',cx,.44,cz,.67,.88,.76)
        m.box('#d8bb79',cx,.879,cz,.704,.093,.794)
        for(let j=-2;j<=2;j++)m.box('#583f38',cx+j*.136,.46,cz+.398,.055,.718,.035)
        m.box('#ead7b8',cx,.51,cz+.43,.327,.16,.028)
      }
    }
    const lx=sign*(w/2-.51)
    m.box(iron,lx,3.07,-12.04,.361,.743,.412)
    m.box(k.lamp,lx,3.061,-12.031,.381,.527,.432)
    m.box(iron,lx+sign*.239,3.471,-12.04,.742,.063,.281)
    m.panel(k.wet,lx-sign*.49,.067,-13.27,3.4,5.39,-half)
    m.panel(k.wet,lx-sign*.77,.064,-19,2.97,6.31,-half)
  }
  for(let i=0;i<5;i++)m.box('#b4b1a7',0,-.003,-13.31-3.15*i,.079,.009,1.12)
  for(let i=0;i<4;i++)m.box('#928773',.58,.002,-13.16+i*.107,.481,.008,.049)
  m.finish(parent,'Urban · lane paving')
}

// Batch the two returns and their road furniture together. Reuse one master
// per width and finish; individual junctions keep independent culling.
export function combined(group:T.Group){
  group.updateMatrixWorld(true)
  const batches=new Module()
  const matrix=new T.Matrix4(),color=new T.Color()
  group.traverse(o=>{
    if(!(o instanceof T.InstancedMesh))return
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,matrix);o.getColorAt(i,color)
      const shape=o.geometry,mat=o.material
      if(!batches.batches.has(shape))batches.batches.set(shape,new Map())
      const bin=batches.batches.get(shape)!
      if(!bin.has(mat))bin.set(mat,[])
      bin.get(mat)!.push({matrix:matrix.clone().premultiply(o.matrixWorld),color:color.clone()})
    }
  })
  group.clear()
  batches.finish(group,'Urban · corner pair').traverse(o=>{
    // Only the primary masonry casts; the glazing, drainage and illuminated
    // surfaces still receive the same shadow without another caster pass.
    if(o instanceof T.InstancedMesh&&o.geometry.type!=='BoxGeometry')o.castShadow=false
  })
}
export function nathanReturns(main:T.Group,k:Fixtures){
  const cells:{x:number,root:T.Group}[]=[]
  const templates=new Map<string,T.Group>()
  for(const [i,[x,w,,,edge]] of openings.entries())for(const side of sides){
    if(edge&&side!==edge||x===-998||x===-223||x===-298.53||x===-450||x===66)continue
    if(side<0&&(x===-907||x===-952))continue
    const sign=-side, slope=nathanSlope(x)
    const rear=x<=-327&&x>=-900
    const key=[w,i%4,rear].join('/')
    if(!templates.has(key)){
      const source=new T.Group()
      for(const s of sides)returnWall(source,k,s,w,i+s+4)
      serviceLane(source,k,w,i%4)
      if(rear)endWall(source,k,w,-30.56,i)
      combined(source)
      source.traverse(obj=>{obj.castShadow=false})
      templates.set(key,source)
    }
    const root=templates.get(key)!.clone()
    root.name='Nathan · '+(side===1?'W':'E')+' · '+x
    root.matrixAutoUpdate=false
    root.matrix.set(sign,0,0,x, 0,1,0,ground, sign*slope,0,sign,nathanCentre(x), 0,0,0,1)
    main.add(root)
    cells.push({x,root})
  }
  return (g:Game,yaw:number,aboard:boolean)=>{
    const p=g.p
    for(const {root,x} of cells)root.visible=Math.abs(x-p.x)<(aboard?89:35)&&
      Math.abs(p.z-nathanCentre(x))<39&&(aboard||nathanVisible(root.name,p.x,p.z,yaw))
  }
}
