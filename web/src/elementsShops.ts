import * as T from 'three'
import { Module, paint, print, seeded, type Art } from './art'
import { finish, frontGlass, gradient } from './facade'

export const gold='#c49c63',ink='#352b2c',ivory='#eee5d7',light='!#fff0bf'
const side=[-1,1]
const globe=new T.SphereGeometry(.5,10,7)
const skirt=new T.CylinderGeometry(.29,.53,1,10)
const loop=new T.TorusGeometry(.5,.047,6,18)

export function materials(art:Art){
  const lightwash=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48)
    g.addColorStop(0,'#fff2c7b8');g.addColorStop(.7,'#ffeac84c');g.addColorStop(1,'#ffd88a00')
    c.fillStyle=g;c.fillRect(0,0,96,96)
  })})
  const stone=finish('#d6c5ae','#fff3d946',37,64)
  const oak=new T.MeshLambertMaterial({map:art.oak})
  const glass=frontGlass('#8cbbcd')
  glass.side=T.DoubleSide
  const polished=gradient('#514239','#fff4dc','#88776c')
  const lit=gradient('#e8c28a','#fff9de','#b1825d')
  const reflection=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(96,96,c=>{
    const g=c.createLinearGradient(0,0,0,96)
    g.addColorStop(0,'#362c375c');g.addColorStop(.6,'#50343417');g.addColorStop(1,'#30213400')
    c.fillStyle=g;c.fillRect(0,0,96,96)
    const rand=seeded(818)
    for(let i=0;i<13;i++){
      const x=rand()*86,y=rand()*28
      const shine=c.createLinearGradient(0,y,0,82)
      shine.addColorStop(0,'#ffebb566');shine.addColorStop(1,'#ffdb9800')
      c.fillStyle=shine;c.fillRect(x,y,rand()*7+2,81-y)
    }
  })})
  return {lightwash,stone,oak,glass,polished,lit,reflection}
}
export type Finishes=ReturnType<typeof materials>
export type Displays='dress'|'watch'|'case'|'cake'|'bank'|'bag'
export type Face=[name:string, display:Displays, shell:string, accent:string]

// Shop lettering stays on its own material. Public directories give the unit,
// not the lease line. Width and display fittings are compressed for this walk.
function letters(text:string){
  return print(paint(768,128,c=>{
    const bank=text==='HSBC',watch=text==='ROLEX'
    c.fillStyle=watch?'#f0c069':'#fff6de'
    const serif=watch||['VALENTINO','LADY M','TUDOR'].includes(text)
    c.font=(serif?'bold 107px Georgia':text==='DOLCE&GABBANA'?'94px sans-serif':'bold 102px sans-serif')
    c.textAlign='center'; c.textBaseline='middle'
    c.fillText(text,bank?455:384,69,bank?510:749)
    if(bank) {
      c.fillStyle='#f32730'
      for(const [x,y] of [[78,65],[138,65],[108,35],[108,95]]){
        c.beginPath();c.moveTo(x,y)
        if(y===65){c.lineTo(x+(x<108?35:-35),9);c.lineTo(x+(x<108?35:-35),121)}
        else {c.lineTo(38,y===35?9:121);c.lineTo(178,y===35?9:121)}
        c.fill()
      }
    }
  }))
}
function clothes(m:Module,u:number,fabric:string,long:boolean){
  const skin='#dcb492'
  m.pipe(gold,u,.336,0,.32,.036)
  m.pipe(gold,u,.86,0,.043,1.04)
  m.add(globe,skin,u,1.973,0,.191,.26,.201)
  m.pipe(skin,u,1.837,0,.103,.19)
  m.add(skirt,fabric,u,1.145,0,.614,long?.96:.61,.399)
  m.add(skirt,fabric,u,1.566,0,.413,.456,.294,Math.PI)
  m.box(gold,u,1.367,.005,.328,.038,.246)
  for(const s of side) {
    m.box(fabric,u+.237*s,1.49,0,.121,.561,.138,0,0,.203*s)
    m.box(skin,u+.297*s,1.191,0,.081,.144,.104)
    if(!long)m.box('#32303b',u+.103*s,.611,0,.13,.572,.14)
  }
}
function display(m:Module,kit:Finishes,u:number,w:number,type:Displays,accent:string,id:number) {
  const dark=id%2===0?ink:'#937664'
  m.box(kit.oak,u,1.688,-1.722,w,3.35,.172)
  m.box(id%2?kit.lit:kit.polished,u,1.711,-1.606,w*.835,2.94,.086)
  m.box(dark,u,.148,-.422,w,.266,1.66)
  m.box(light,u,.281,-.419,w*.917,.025,1.61)
  m.box(ivory,u,.306,-.419,w*.948,.046,1.597)
  m.panel(kit.glass,u,1.635,.427,w,3.249)
  m.panel(kit.reflection,u,.024,2.231,w,3.62,-Math.PI/2)
  m.panel(kit.lightwash,u,.028,1.12,w*.98,2.96,-Math.PI/2)
  for(const s of side) {
    m.box(dark,u+s*(w-.058)/2,1.695,.37,.059,3.39,.094)
    m.box(light,u+s*w*.411,1.668,-1.534,.036,2.94,.042)
  }
  if(type==='dress'){
    clothes(m,u-w*.158,accent,true)
    clothes(m,u+w*.168,id%2?'#f2d9b7':'#593543',false)
    return
  }
  if(type==='bank'){
    m.box('#edddc6',u,1.08,-.38,w*.79,.943,.625)
    m.box(ink,u,1.567,-.38,w*.82,.094,.643)
    for(const d of side) {
      m.box('#414253',u+d*w*.21,1.878,-.332,.58,.37,.086)
      m.box(ink,u+d*w*.21,1.714,-.361,.072,.285,.085)
      m.box(accent,u+d*w*.21,1.88,-.275,.52,.303,.027)
    }
    return
  }
  if(type==='case'){
    for(const i of [-1,0,1]){
      const x=u+w*.241*i,h=1.069+.155*i
      m.box(i?accent:'#b5bfc0',x,.43+h/2,-.264,.601,h,.343)
      for(let k=-2;k<=2;k++)m.box('#fff7e2',x+k*.121,.449+h/2,-.088,.027,h*.906,.026)
      for(const s of side) {
        m.pipe(ink,x+s*.206,.388,-.273,.109,.194,Math.PI/2)
        m.box(gold,x+s*.109,.658+h,-.28,.025,.525,.027)
      }
      m.box(ink,x,.915+h,-.283,.245,.056,.046)
    }
    return
  }
  for(let k=0;k<3;k++){
    const x=u+(k-1)*w*.273,y=.896+(k%2)*.306
    m.box(k%2?gold:ivory,x,(y+.339)/2,-.27,w*.204,y-.333,.635)
    m.box(light,x,y,-.27,w*.211,.036,.666)
    if(type==='cake'){
      m.pipe('#fbdcb6',x,y+.144,-.27,.446,.233)
      for(let n=0;n<4;n++)m.pipe('#a05a44',x,y+.058+n*.053,-.27,.452,.012)
      for(const d of side)m.add(globe,'#9d2a39',x+d*.078,y+.29,-.26,.12,.12,.101)
      m.box(kit.glass,x,y+.223,-.209,w*.213,.455,.61)
    }else if(type==='watch'){
      m.box(ink,x,y+.22,-.26,.24,.419,.114,-.21)
      m.pipe(gold,x,y+.22,-.173,.224,.092,1.32)
      m.pipe(ivory,x,y+.23,-.128,.177,.012,1.32)
      m.box(ink,x+.014,y+.251,-.114,.016,.101,.018,0,0,-.55)
    }else{
      m.add(loop,gold,x,y+.306,-.301,.221,.231,.201)
      m.box(k===1?'#cc895e':accent,x,y+.166,-.263,.49,.304,.236)
      m.box(dark,x,y+.211,-.137,.464,.057,.026)
      m.box(gold,x,y+.19,-.114,.084,.092,.031)
    }
  }
}

export function boutique(root:T.Group,k:Finishes,x:number,z:number,yaw:number,width:number,face:Face){
  const [name,type,base,accent]=face
  const m=new Module(),edge=width/2
  m.box(ink,0,2.74,-2.66,width,5.52,.313)
  m.box(base,0,4.457,-.756,width,2.418,2.454)
  m.box(k.oak,0,5.836,-.73,width,.398,2.995)
  m.box(ink,0,5.048,.47,width,.272,.081)
  for(const y of [3.319,4.924,5.18,5.66])m.box(y===5.66?light:gold,0,y,.52,width,.041,.122)
  for(const d of side) {
    m.box(base,d*(edge-.195),1.649,-.772,.391,3.302,2.52)
    m.box(gold,d*(edge-.336),1.536,.546,.047,3.069,.053)
    const span=edge-1.407
    display(m,k,d*(1.017+span*.5),span,type,accent,d>0?1:0)
    m.panel(k.glass,.74*d,1.568,-.307,.58,3.1)
    m.box(gold,.551*d,1.139,-.242,.043,.64,.049)
    m.box(ink,1.014*d,1.6,-.172,.061,3.218,1.31)
  }
  for(let j=-1;j<=1;j++){
    m.box(k.oak,.595*j,1.765,-2.322,.57,3.56,.251)
    m.box(light,.596*j,2.884,-2.163,.454,.051,.052)
  }
  for(let j=0;j<width-1;j++)m.box(ink,j+1-edge,5.059,.525,.038,.243,.061)
  if(name==='DOLCE&GABBANA'){
    for(let i=-3;i<=3;i++){
      const y=2.41+Math.abs(i)*.111
      m.pipe(gold,i*.177,2.81,-1.54,.022,.92)
      m.add(globe,'!#ffedb9',i*.177,y,-1.54,.135,.23,.131)
    }
  }
  const sign=letters(name)
  const w=Math.min(width*.848,Math.max(2.45,name.length*.411))
  m.panel(sign,0,4.072,.524,w,.782)
  if(name==='ROLEX'){
    for(let n=-2;n<=2;n++)m.box('!#e3bc58',n*.082,4.596,.546,.039,.241,.037,0,0,-n*.24)
  }
  return m.finish(root,'ELEMENTS · '+name,x,z,yaw)
}
