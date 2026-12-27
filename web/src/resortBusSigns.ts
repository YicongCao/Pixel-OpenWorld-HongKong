import * as T from 'three'
import { board, coachGlass, print, type CoachBuilder } from './airportCoach.ts'

const pi=Math.PI
const termini=[['青嶼轉車站','LANTAU LINK INTERCHANGE'],['迪士尼樂園','DISNEYLAND']]

// UE6X66 carries the white three-letter monogram on both ends and both
// sides. Keep each plate separate from the vehicle paint and cutaway.
function lwb(){
  return new T.MeshBasicMaterial({alphaTest:.43,map:print(176,100,c=>{
    c.lineWidth=13
    c.lineJoin='round'
    for(const shade of [true,false]){
      c.setTransform(1,0,0,1,shade?-2:0,shade?3:0)
      c.strokeStyle=shade?'#34303c':'#fffdf5'
      c.beginPath()
      c.moveTo(12,5);c.lineTo(12,87);c.lineTo(141,87)
      c.bezierCurveTo(171,87,171,48,144,48)
      c.bezierCurveTo(171,48,171,12,141,12)
      c.lineTo(115,12);c.lineTo(115,73)
      for(const x of [38,64]){
        c.moveTo(x,5);c.lineTo(x,55)
        c.bezierCurveTo(x,72,x+26,72,x+26,55);c.lineTo(x+26,5)
      }
      c.stroke()
    }
  })})
}

function sideGraphic(kerb:boolean){
  const texture=print(768,100,c=>{
    c.fillStyle=c.strokeStyle='#fffdf5'
    c.font='bold 32px sans-serif'
    const x=kerb?393:2
    c.fillText('Heartbeat of the City',x,39,349)
    c.font='bold 33px "PingFang HK",sans-serif'
    c.fillText('城市脈搏',x+(kerb?5:206),84)
    if(kerb){c.translate(768,0);c.scale(-1,1)}
    const pulse=[[380,49],[380,29],[405,29],[405,64],[431,64],[431,40],[458,40],
      [458,57],[479,57],[479,18],[498,4],[519,18],[519,74],[537,74],[537,23],
      [556,7],[573,23],[573,95],[589,95],[589,35],[610,24],[610,57],[631,57],
      [631,72],[650,72],[650,40],[673,40],[673,28],[695,28],[695,59],[721,59],
      [721,36],[744,36],[744,49],[766,49]]
    c.beginPath();c.moveTo(2,49);c.lineWidth=5;c.lineJoin='round'
    for(const [u,v] of pulse)c.lineTo(u,v)
    c.stroke()
  })
  return new T.MeshBasicMaterial({map:texture,alphaTest:.34})
}

function destination(i:number,front:boolean){
  const [zh,en]=termini[i]
  const texture=print(352,96,c=>{
    c.fillStyle='#111922';c.fillRect(0,0,352,96)
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff8e9'
    c.font='bold 79px sans-serif';c.fillText('R8',front?292:60,50,108)
    const x=front?119:233
    c.font='bold 43px "PingFang HK",sans-serif';c.fillText(zh,x,32,211)
    c.font='bold 23px sans-serif';c.fillText(en,x,75,210)
    c.fillStyle='#0b14222d'
    for(let k=0;k<352;k+=4)c.fillRect(k,0,1,96)
    for(let k=0;k<96;k+=4)c.fillRect(0,k,352,1)
  })
  texture.name='R8 · '+zh+' / '+en
  return texture
}

// Only name an intermediate stop when supplied by the running service.
function nextStop(i:number,next?:string){
  const [terminus,en]=termini[i],label=next||terminus
  const texture=print(448,170,c=>{
    c.fillStyle='#ecebe9';c.fillRect(0,0,448,170)
    c.fillStyle='#bd2435';c.fillRect(0,0,28,170)
    c.fillStyle='#ffef7b';c.beginPath();c.arc(14,48,9,0,2*pi);c.fill()
    c.fillStyle='#fff';c.fillRect(11,70,6,74)
    c.fillStyle='#444552';c.font='bold 21px sans-serif'
    c.fillText(next?'下一站  NEXT STOP':'目的地  DESTINATION',42,28)
    c.fillStyle='#111923';c.font='bold 46px "PingFang HK",sans-serif'
    c.fillText(label,41,85,393)
    c.fillStyle='#d8d7d4';c.fillRect(29,104,420,3)
    c.fillStyle='#283141';c.font='bold 30px sans-serif';c.fillText('R8',42,149)
    c.font='bold 20px sans-serif';c.fillText(terminus+'  '+en,105,147,331)
  })
  texture.name='R8 · '+(next?next+' / ':'')+terminus
  return texture
}

function saloon(i:number,next?:string){
  const text=next?'下一站  '+next:termini[i][0]
  const texture=print(352,56,c=>{
    c.fillStyle='#222958';c.fillRect(0,0,352,56)
    c.fillStyle='#cedbff';c.textAlign='center';c.textBaseline='middle'
    c.font='bold 31px "PingFang HK",sans-serif';c.fillText(text,176,30,333)
  })
  texture.name=text
  return texture
}

type Panels={
  direction:number,next?:string
  front:T.MeshBasicMaterial,side:T.MeshBasicMaterial,inside:T.MeshBasicMaterial,ticker:T.MeshBasicMaterial
  faces:T.Texture[][],weather:(clock:number,rain:boolean)=>void
}
const panels=new WeakMap<T.Group,Panels>()

export function updateResortBus(bus:T.Group,clock:number,next:string|undefined,rain:boolean,dir:1|-1){
  const d=panels.get(bus)
  if(!d)return
  d.weather(clock,rain)
  const i=dir===1?0:1
  if(d.direction===i && d.next===next)return
  d.direction=i
  d.next=next
  d.front.map=d.faces[i][0]
  d.side.map=d.faces[i][1]
  d.inside.map?.dispose()
  d.inside.map=nextStop(i,next)
  d.ticker.map?.dispose()
  d.ticker.map=saloon(i,next)
}

export function resortSigns(bus:T.Group,deck:T.Group,side:T.Group,b:CoachBuilder){
  const roof=deck.getObjectByName('canopy')!
  const mark=lwb()
  board(bus,mark,5.795,.776,0,pi/2,.432,.218,'LWB · nose')
  board(bus,mark,-5.785,.802,0,-pi/2,.893,.367,'LWB · tail')
  board(side,mark,1.291,.713,1.25,0,1.57,.724,'LWB · lower')
  for(const s of [-1,1]){
    const group=s<0?deck:roof,yaw=s<0?pi:0
    board(group,mark,4.727,2.802,s*1.256,yaw,.874,.5,'LWB · side')
    board(group,sideGraphic(s<0),s<0?-.983:-1.998,2.82,s*1.256,yaw,4.76,.598,'LWB · pulse')
  }
  const faces=termini.map((_,i)=>[destination(i,true),destination(i,false)])
  const front=new T.MeshBasicMaterial({map:faces[0][0]})
  const sideLED=new T.MeshBasicMaterial({map:faces[0][1]})
  const inside=new T.MeshBasicMaterial({map:nextStop(0)})
  const ticker=new T.MeshBasicMaterial({map:saloon(0)})
  board(deck,front,5.658,2.767,0,pi/2,1.991,.506,'R8 · front LED')
  board(deck,sideLED,-5.753,3.365,0,-pi/2,1.405,.311,'R8 · rear LED')
  board(bus,sideLED,3.538,1.343,-1.264,pi,1.584,.334,'R8 · side LED')
  board(roof,inside,1.705,3.775,.73,-pi/2,.775,.305,'R8 · next stop')
  board(roof,ticker,5.392,2.965,0,-pi/2,1.07,.16,'R8 · cabin repeater')
  board(bus,inside,4.005,2.098,.771,-pi/2,.703,.267,'R8 · lower display')
  panels.set(bus,{direction:0,front,side:sideLED,inside,ticker,faces,weather:coachGlass(bus,roof,b,'R8')})
}
