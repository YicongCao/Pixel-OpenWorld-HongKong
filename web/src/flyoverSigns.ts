import * as T from 'three'
import {Module,paint,print} from './art'
import {streetSection} from './flyoverSection'
import type {Point} from './road'

const pi=Math.PI,steel='#96a6a4',iron='#455962',shell='#c4c7ba',cream='#fcf5de'
// Condensed wayfinding for the playable direction. These are not replicas
// of the installed assemblies or lane-by-lane navigation instructions.
const guide:[number,string,string][]=[
  [301,'香港口岸','Hong Kong Port'],[571,'港珠澳大橋','HZMB'],
  [1030,'香港口岸','Hong Kong Port'],[1530,'九龍','Kowloon'],
  [1944,'順朗路','Shun Long Road'],[2680,'大嶼山','Lantau'],
  [3510,'北大嶼山公路','North Lantau Highway'],[4627,'青嶼幹線','Lantau Link'],
  [5607,'欣澳','Sunny Bay'],[6493,'巴士轉乘站','Bus Interchange'],
  [7002,'汲水門大橋','Kap Shui Mun Bridge'],[7778,'青馬大橋','Tsing Ma Bridge'],
  [8985,'青衣','Tsing Yi'],[9485,'長青隧道','Cheung Tsing Tunnel'],
  [10608,'青葵公路','Tsing Kwai Highway'],[11676,'西九龍','West Kowloon'],
  [12380,'荔枝角','Lai Chi Kok'],[12991,'深旺道','Sham Mong Road'],
  [13537,'旺角','Mong Kok'],[13935,'太子道西','Prince Edward Road West'],
]
function panel(top:string,bottom:string,blue:boolean){
  return print(paint(536,213,c=>{
    c.fillStyle=blue?'#15578c':'#156451'
    c.fillRect(0,0,536,213)
    c.fillStyle=c.strokeStyle=cream
    c.lineWidth=5
    c.strokeRect(6,6,524,201)
    c.textBaseline='middle';c.textAlign='center'
    c.font='bold 67px "PingFang HK", sans-serif';c.fillText(top,267,66,475)
    c.font='bold 39px sans-serif';c.fillText(bottom,267,123,464)
    for(const x of [146,390]){
      c.fillRect(x-6,149,12,37)
      c.beginPath();c.moveTo(x-21,172);c.lineTo(x,196);c.lineTo(x+21,172);c.fill()
    }
  }))
}

export function flyoverSigns(group:T.Group){
  const points=guide.map(([s,zh,en])=>{
    const m=new Module(),p=streetSection(s)
    const broad=s>1750&&s<12560
    const col=broad?p.centre:p.left-.473
    const lane=broad?p.centre-5.49:0
    const high=6.16,width=broad?6.337:4.383,h=width*.393
    m.box(steel,0,high*.5,col,.355,high+.67,.329)
    m.box(iron,0,high+1,col,.379,2.041,.357)
    m.box(shell,0,.96,col,.487,1.86,.486)
    for(const y of [high,high+.752]){
      m.box(steel,0,y,(lane+col+Math.sign(lane-col)*width*.5)/2,.233,.183,Math.abs(col-lane)+width*.5+.47)
      m.box(shell,-.154,y,lane,.227,.177,width+.337)
    }
    for(let j=0;j<=6;j++){
      const u=lane-width*.477+j*width*.159
      m.box(steel,0,high+.409,u,.139,.84,.178,-.56)
      m.box(iron,-.215,high+.82,u,.131,h*.949,.078)
    }
    m.box(iron,-.32,high+.89,lane,.189,h+.084,width+.052)
    m.panel(panel(zh,en,!broad),-.418,high+.89,lane,width,h,0,-pi/2)
    for(const z of [-1,1]){
      const a=lane+z*width*.32
      m.box(steel,-.661,high+.867-h/2,a,.689,.119,.068)
      m.box('#4a5153',-.982,high+.927-h/2,a,.193,.137,.486)
      m.box('!#fff1be',-.991,high+1.001-h/2,a,.114,.057,.433)
    }
    const obj=m.finish(group,'A21 · '+en,p.x,p.z,p.yaw)
    obj.position.y=p.y
    return {obj,p}
  })
  return (eye:Point,follow:boolean)=>{
    for(const {obj,p} of points){
      const d=Math.hypot(p.x-eye.x,p.z-eye.z)
      obj.visible=d<268&&!(follow&&d<22)
    }
  }
}
