import * as T from 'three'
import { Module,paint,type Art } from './art'
import type { Game } from './journey'
import { lockAxis } from './lockhartLayout'
import { buildShell,parcelKit,streetFinishes,type Parcel,type Finishes } from './lockhartFacade'
import { sideStreet } from './lockhartFacadeReturns'
import { alley,shopRow } from './lockhartFacadeShop'

// Centreline chainage uses the world Z of the road, before adding offsets.
// The front of each bay faces local +Z. In particular the three service
// entrances have centres exactly on the public activity transforms.
type Lot=[z:number,width:number,depth:number,floors:number,form:Parcel['form'],
  wall:string,trim:string,units:Parcel['units'],edge?:number,name?:string]
const south:Lot[]=[
  [-440,11.1,13,12,'court','#c2ba9f','#82755f',['grocery','grille','doors'],-1],
  [-426,12.4,14,9,'gallery','#dfceb0','#8f5c4c',['diner','lift','lamps'],1],
  [-379,14.4,16,4,'flats','#c0bba9','#7a7471',['grocery','grille','tiles'],-1],
  [-361,19.55,13,10,'gallery','#d6ceb3','#88745b',['doors','takeaway','panels']],
  [-346.3,9.5,13,15,'offices','#78979a','#b1b4ad',['lamps','lift'],1],
  [-315,14,14,12,'court','#beaba4','#78645f',['grocery','lift','panels'],-1,'百玲大廈'],
  [-293,23,15,11,'gallery','#e1c7b6','#927462',['doors','warehouse','tiles']],
  [-270.9,19.6,17,16,'offices','#7c999f','#c2b5a2',['baths','lift','fittings','lamps'],1],
  [-235.7,10,13,5,'flats','#c0c1ad','#6d826b',['diner','tiles'],-1],
  [-222,15.6,14,12,'court','#c1b7a8','#837467',['fittings','meeting','panels']],
  [-209.1,9.38,13,10,'pink','#d58cac','#ae6278',['panels','chemist'],1,'東成樓'],
]
const north:Lot[]=[
  [-440.9,10.5,13,14,'offices','#8f9396','#606272',['lamps','lift'],1],
  [-427.8,15,14,13,'court','#cdc7b5','#5d4540',['doors','lobby','diner'],-1,'駱克大樓'],
  [-379.6,13.9,13,6,'flats','#bfb391','#688080',['grille','lamps','doors'],1],
  [-367.1,10.3,15,15,'offices','#828882','#dfccb8',['baths','lift']],
  [-355.2,12.2,15,11,'flats','#97c7dd','#5a90b4',['diner','lift','diner']],
  [-344.8,7.2,12,8,'court','#ddcec2','#7e867e',['tiles','panels'],-1],
  [-314.9,15,13,4,'court','#97aca6','#567474',['baths','fittings','grille'],1],
  [-300.2,12.8,14,6,'gallery','#a7baa7','#697865',['doors','baths','lift']],
  [-282.5,20.4,15,4,'court','#babbb8','#7a6765',['tiles','panels','fittings','baths']],
  [-265.6,10.6,14,6,'flats','#dcbba1','#845e59',['baths','lamps'],-1],
  [-235,11,12,8,'flats','#e1d2b7','#978b78',['doors','grille'],1],
  [-221.8,14,13,13,'gallery','#c7beaa','#846348',['lamps','lift','panels']],
  [-209.1,10.3,14,5,'court','#acb7b8','#3d545d',['baths','tiles'],-1],
]

// Hennessy Road frontage. Deep white piers, projecting plum-coloured bands,
// fins and narrow slit windows on a tall public-market podium.
function municipal(m:Module,f:Finishes){
  const white='#e1dfda',plum='#765970',pane='#43505b'
  m.box(white,0,20.34,-6.14,31.6,40.68,10.31)
  m.box(white,0,5.75,-2.063,31.68,11.52,3.679)
  m.box(white,-13.4,21.329,-1.472,4.72,42.658,2.797)
  m.box(white,12.58,20.814,-1.61,6.35,41.632,2.813)
  for(let i=0;i<10;i++){
    const y=6.12+i*3.498
    m.box(pane,12.71,y,-.159,4.695,1.08,.154)
    m.box(plum,12.71,y-.446,.014,4.801,.232,.412)
    for(const x of [-14.36,-12.62])m.box('#818b91',x,y,-.041,.611,.827,.148)
    if(i<2||i>8)continue
    m.box(i===3?f.late:pane,-.794,y,-.816,20.658,1.642,.38)
    for(let j=-12;j<=12;j++)m.box('#afaea8',-.794+j*.802,y,-.591,.089,1.66,.154)
  }
  for(let i=0;i<=4;i++)m.box(white,-11.04+i*5.107,23.176,-.513,.449,23.475,.977)
  for(const y of [6,9]){
    m.box(pane,1.246,y,-.177,22.42,1.06,.172)
    m.box(plum,1.246,y-.592,-.027,22.462,.28,.394)
  }
  for(let j=0;j<8;j++){
    const x=-9.878+3.273*j
    m.box('#394451',x,1.866,-.211,2.789,3.307,.251)
    m.box(f.lamps,x,3.271,-.035,2.738,.081,.108)
  }
  m.box('#bbae94',0,3.655,-.152,31.64,.591,.921)
  const name=paint(96,768,c=>{
    c.fillStyle='#1b1b24'
    c.font='bold 78px "PingFang HK",sans-serif'
    c.textAlign='center'
    Array.from('駱克道市政大廈').forEach((letter,i)=>c.fillText(letter,48,93+i*108))
  })
  m.panel(new T.MeshLambertMaterial({map:name,alphaTest:.41}),-11.653,7.522,.024,.866,6.314)
}

// Use oriented footprints: a world AABB at the oblique junctions would cut
// away an entire occupied side of the street as the camera rotates past it.
function bounds(root:T.Group,w:number,d:number,trim?:T.Group,props?:T.Group){
  const c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y)
  const {x,z}=root.position
  const local=new T.Vector3()
  const box=new T.Box3(new T.Vector3(-w/2-.55,-1,-d-.25),new T.Vector3(w/2+.55,68,.67))
  const awnings=new T.Box3(new T.Vector3(-w/2-.14,2.71,0),new T.Vector3(w/2+.14,4.61,2.127))
  const ray=new T.Ray(),hit=new T.Vector3()
  return (p:Game['p'],yaw:number,eye?:T.Vector3)=>{
    const dx=p.x-x,dz=p.z-z,u=c*dx-s*dz,v=s*dx+c*dz
    const dist=Math.hypot(Math.max(0,Math.abs(u)-w*.5),Math.max(0,v,-d-v))
    root.visible=dist<91
    if(!root.visible)return
    if(trim)trim.visible=dist<50
    if(props)props.visible=dist<27
    const a=Math.sin(yaw),b=Math.cos(yaw)
    const along=a*c-b*s,out=a*s+b*c
    const front=-u*along-(v+d*.5)*out
    const side=Math.abs(u*out-(v+d*.5)*along)-Math.abs(out)*w*.5-Math.abs(along)*d*.5
    if(front>1&&front<40&&side<Math.max(3.5,10.8-front*.23)){root.visible=false;return}
    if(dist>43)return
    ray.origin.set(u,p.y+1.51,v)
    if(eye){
      const ex=eye.x-x,ez=eye.z-z
      local.set(c*ex-s*ez,eye.y,s*ex+c*ez)
    }else local.set(u+along*38,p.y+18,v+out*38)
    ray.direction.subVectors(local,ray.origin).normalize()
    const range=local.distanceToSquared(ray.origin)
    if(ray.intersectBox(box,hit)&&hit.distanceToSquared(ray.origin)<range||
       ray.intersectBox(awnings,hit)&&hit.distanceToSquared(ray.origin)<range)root.visible=false
  }
}

export function lockhartFront(scene:T.Group,art:Art){
  const district=new T.Group()
  district.name='Lockhart · elevations'
  scene.add(district)
  const f=streetFinishes(art)
  const items:ReturnType<typeof bounds>[]=[]
  function row(lots:Lot[],side:number){
    for(const [i,lot] of lots.entries()){
      const [z,width,depth,floors,form,wall,trim,units,edge,name]=lot
      const p=lockAxis(z,side*9),id=items.length+1
      const b=parcelKit({id,width,depth,floors,form,wall,trim,units,edge,name},f)
      buildShell(b)
      shopRow(b)
      const next=lots[i+1]
      if(next&&next[0]-z<31){
        const q=lockAxis(next[0],side*9)
        const gap=Math.hypot(q.x-p.x,q.z-p.z)-(width+next[1])/2
        if(gap>.48)alley(b,gap,-side)
      }
      const body=b.mass.finish(district,'Lockhart · '+(name??(form+' '+z)),p.x,p.z,p.yaw+(side>0?Math.PI:0))
      const detail=b.trim.finish(body,'Lockhart · window frames')
      const props=b.kit.finish(body,'Lockhart · stock and fixtures')
      for(const mesh of props.children)mesh.castShadow=false
      items.push(bounds(body,width,depth,detail,props))
    }
  }
  row(south,-1)
  row(north,1)
  for(const z of [-331,-251])for(const side of [-1,1])items.push(sideStreet(district,art,f,z,side))
  const market=new Module()
  municipal(market,f)
  items.push(bounds(market.finish(district,'Lockhart · 駱克道市政大廈',1081.63,-144.5,Math.PI/2),31.68,11.3))
  return (g:Game,yaw:number,eye?:T.Vector3)=>{
    const {x,z}=g.p
    district.visible=!g.rail&&x>906&&x<1180&&z> -545&&z< -43
    if(!district.visible)return
    f.update(g.hour,g.rainAmount)
    for(const frame of items)frame(g.p,yaw,eye)
  }
}
