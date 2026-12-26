import * as T from 'three'
import { Module, shade, type Art } from './art'
import { createTaxi } from './taxi'
import { gap, local } from './road'
import { queenAxis, queenDrive, queenFleet, walkingGreen } from './wanMarketLayout'
import { axis, board, cream, face, half, ink, iron, light, navy, pi, sides, white, zinc,
  type Frame, type MarketKit } from './wanMarketKit'
import { carriageway } from './wanMarketStreet'

function vehicle(parent:T.Group,kind:'car'|'van'|'truck') {
  const m=new Module(),cargo=kind!=='car',box=kind==='truck'
  const body=box?'#4689a4':cargo?'#e1e1d8':'#4e6372'
  const c=box?'#114c63':cargo?'#cc6338':'#2e4857'
  const length=box?5.16:4.54,nose=length*.5
  m.box(iron,0,.45,0,length-.04,.23,1.72)
  m.box(body,0,.74,0,length-.19,.43,1.86)
  m.box(body,.11,1.02,0,length-.46,.18,1.8)
  m.box(ink,nose-.08,.74,0,.17,.25,1.31)
  if(cargo){
    m.box(body,.96,1.15,0,2.26,.93,1.81)
    m.box(navy,1.14,1.72,0,1.57,.83,1.77)
    m.box(body,1.04,2.19,0,2.01,.16,1.8)
    m.box(zinc,1.95,1.74,0,.072,.93,1.73,0,0,.24)
    m.box('#355464',2.004,1.74,0,.061,.81,1.55,0,0,.24)
    m.box(box?white:body,-.93,1.72,0,box?3.31:2.7,box?2.21:1.13,1.92)
    m.box(c,-.93,1.08,0,box?3.36:2.72,.133,1.955)
    m.box('#23363e',-nose,.57,0,.091,.11,1.79)
    m.box('#e4c96f',-nose-.052,.7,0,.048,.148,.57)
    for(const s of sides) {
      for(let j=0;j<6;j++)m.box(zinc,-.94,1.34+j*(box?.228:.137),.961*s,box?3.09:2.51,.018,.014)
      m.box(zinc,-nose+.018,1.64,s*.704,.054,box?1.77:1.05,.045)
      m.box(cream,.81,1.85,s*.904,.092,.791,.067)
      m.box(iron,.57,1.05,s*.936,.27,.074,.023)
      m.box(iron,1.82,1.4,s*1.01,.136,.33,.16)
    }
    if(box){
      const stamp=face('冷凍','−18°C','#214654','#e1f2fb',201)
      for(const s of sides)board(m,stamp,-1.78,2.03,s*.981,.78,.52,s<0?pi:0)
      m.box(zinc,.783,2.54,0,.39,.42,1.47)
      for(let j=0;j<4;j++)m.box(iron,.989,2.43+j*.077,0,.031,.037,1.26)
    }
  }else{
    m.box('#2f4a57',-.11,1.33,0,2.52,.53,1.64)
    m.box(body,-.15,1.63,0,2.18,.115,1.57)
    m.box('#355664',1.24,1.31,0,.079,.87,1.59,0,0,.82)
    m.box('#283d54',-1.48,1.34,0,.079,.79,1.59,0,0,-.82)
    for(const s of sides){
      for(const x of [-1.15,-.14,.84])m.box(body,x,1.36,s*.819,.09,.575,.061)
      m.box(zinc,.59,1.04,.92*s,.31,.052,.046)
      m.box(iron,1.21,1.23,s*.939,.226,.131,.165)
    }
  }
  for(const s of sides){
    m.box(light,nose-.046,.869,.647*s,.074,.172,.36)
    m.box('!#f6ae37',nose-.053,.714,.782*s,.065,.1,.11)
    m.box('!#c92727',-nose+.016,.827,.753*s,.078,.237,.244)
    for(const a of sides){
      const x=a*(nose-.864)
      m.pipe(ink,x,.421,.889*s,.835,.237,half)
      m.pipe('#aaa99d',x,.421,1.014*s,.524,.026,half)
      m.pipe('#626a71',x,.421,1.036*s,.262,.026,half)
      for(let j=0;j<5;j++)m.box('#deddd6',x+.171*Math.sin(j*2*pi/5),.421+.171*Math.cos(j*2*pi/5),
        1.043*s,.062,.069,.014)
    }
  }
  return m.finish(parent,'WAC · '+kind)
}

function lantern(k:MarketKit,side:number) {
  const pose=axis(queenAxis,1.86*side,4.51*side,side>0?pi:0)
  const m=new Module()
  m.pipe('#3e4a4a',0,1.97,0,.108,3.65)
  m.pipe('#202e34',0,.64,0,.253,.82)
  m.box(ink,0,2.94,0,.485,.92,.272)
  m.box('#293238',0,1.48,0,.218,.37,.198)
  m.box('#f3cb4a',0,1.44,.111,.16,.225,.047)
  m.box('#d36735',0,1.42,.152,.094,.083,.029)
  for(const y of [2.73,3.15]){
    m.box('#3d4447',0,y,.141,.364,.368,.076)
    m.box('#192328',0,y,.19,.337,.331,.02)
    m.box(ink,0,y+.189,.207,.435,.035,.21)
  }
  board(m,face('H051','','#242830',cream,265),0,1.97,.021,.313,.132)
  for(const j of [-1,0,1])m.box('#b9b8a0',0,1.14+j*.056,0,.149,.021,.142)
  const obj=k.place(m,'H051 signal',pose,'low',32)
  const icon=(go:boolean)=>{
    const pix=new Module(),color=go?'!#50fa91':'!#ff4436'
    const rows=go?['0001100','0001100','0011000','0110100','1010010','0011000','0100100','1000100']
      :['001100','001100','011110','101101','101101','001100','010010','010010']
    for(const [j,row] of rows.entries())for(const [i,ch] of row.split('').entries())if(ch==='1')
      pix.box(color,.035*(i-(row.length-1)/2),(go?2.73:3.15)+.035*(3.5-j),.212,.036,.036,.016)
    return pix.finish(obj,go?'Walk':'Wait')
  }
  const green=icon(true),red=icon(false)
  return (walk:boolean)=>{green.visible=walk;red.visible=!walk}
}

export function marketTraffic(k:MarketKit,art:Art) {
  const gates=sides.map(s=>lantern(k,s))
  const parent=new T.Group()
  parent.name='WAC · traffic'
  k.parent.add(parent)
  const fleet=queenFleet.map(({kind})=>{
    const body=kind==='taxi'?createTaxi():vehicle(parent,kind)
    if(!body.parent)parent.add(body)
    const shadow=new T.Mesh(new T.PlaneGeometry(6.14,3.12),shade(art.contact))
    shadow.position.y=.018
    shadow.rotation.x=-half
    body.add(shadow)
    return body
  })
  return (f:Frame)=>{
    parent.visible=!f.lower&&!f.indoors&&f.x>1176
    if(!parent.visible)return
    const green=f.active===0||walkingGreen(f.time)
    for(const set of gates)set(green)
    const c=Math.cos(f.angle),s=Math.sin(f.angle)
    for(const [i,obj] of fleet.entries()){
      const {u,v,side,visible}=queenDrive(i,f.time)
      obj.visible=false
      if(!visible)continue
      const p=carriageway(u,v)
      if(gap(f,p)>36)continue
      const near=local({x:f.x,z:f.z,yaw:f.angle},0,3.25)
      const d=(p.x-f.x)*s+(p.z-f.z)*c
      if(d>.8&&d<5.6&&gap(p,near)<2.75)continue
      obj.position.set(p.x,.158,p.z)
      obj.rotation.y=p.yaw+(side<0?pi:0)
      obj.visible=true
    }
  }
}
