import * as T from 'three'
import {Module,seeded} from './art'
import {airBlocks,serviceRoads,edgePlots} from './windowLayout'
import {nightfall} from './solar'
import {type Point} from './road'

const steel='#71828c',snow='#e1ded1',dark='#2d424e',teal='#25857c',kerb='#bcb59e'
const skins=['#438091','#546b82','#6a929a','#3b6573']
const paint=['#cc5646','#d4d3cc','#e6c16a','#487784','#aac2bf']
const greens=['#38643c','#557847','#44684b','#68874b']
const tree=new T.IcosahedronGeometry(.5)
const sides=[-1,1]

function parking(m:Module,w:number,d:number,coach:boolean,lamps:T.Material){
  m.box('#606169',0,-.173,0,w,.135,d)
  const span=coach?4.39:2.94,length=coach?11.14:4.23,n=Math.floor((w-8)/span)
  const z=d*.5-length*.52-1.1
  for(const side of sides){
    for(let i=0;i<n;i++){
      const x=span*(i-n/2)
      m.box(snow,x,-.093,z*side,.115,.029,length+.68)
      if(i%5===1){
        m.box(steel,x,3.44,side*(d/2-.5),.19,7.14,.19)
        m.box(lamps,x,7.12,side*(d/2-.91),1.69,.25,.62)
      }
      if((i*17+side*4)%7<3)continue
      const a=x+span*.5,body=paint[(i+side+1)%5],height=coach?1.51:.81
      m.box(body,a,height*.5+.17,z*side,span*.67,height,length)
      m.box(dark,a,height+.21+height*.32,z*side,span*.65,height*.7,length*(coach?.98:.67))
      m.box(body,a,height*1.7+.27,z*side,span*.65,.18,length*(coach?.98:.63))
      if(coach){
        m.box(kerb,a,3.02,z*side,1.91,.39,3.76)
        for(let j=-4;j<=4;j++)m.box(steel,a,2.24,z*side+j*1.1,span*.665,1.15,.081)
      }
      for(const k of sides)m.box('#242934',a,.241,z*side+k*length*.31,span*.68,.61,.69)
    }
  }
}

function block(spec:typeof airBlocks[number],lamps:T.Material){
  const {id,floors,w,d,roof,base,apron,podium}=spec
  const m=new Module()
  if(apron){
    parking(m,w,d,id===591620470,lamps)
    return m
  }
  const tall=floors>20,step=tall?1.84:podium?3.4:3.03
  const h=roof?5.7:floors*step
  if(roof){
    for(let i=-2;i<=2;i++)for(const side of sides)m.box(steel,side*w*.37,h/2,i*d*.2,.7,h,.7)
    m.box(teal,0,h-.28,0,w,.77,d)
  }else{
    const glass=skins[id%skins.length]
    m.box(glass,0,base+h/2,0,w,h,d)
    for(let i=0;i<floors;i++){
      const y=base+step*i
      m.box(i%4===0?kerb:snow,0,y+.34,0,w+.59,.66,d+.62)
      if(i%3===1)m.box(steel,0,y+step-.29,0,w+.41,.27,d+.41)
    }
    for(const side of sides)for(const turn of [false,true]){
      const [u,v]=turn?[d,w]:[w,d],bays=Math.floor(u/(tall?3.04:5.76))
      for(let j=0;j<bays;j++){
        const a=u*((j+.5)/bays-.5),b=side*(v*.5+.11)
        m.box(j%4===0?snow:steel,turn?b:a,base+h*.5,turn?a:b,turn?.57:.34,h,turn?.34:.57)
        for(let i=(id+j*7)%4;i<floors;i+=tall?6:4){
          m.box(lamps,turn?b:a+1,base+step*(i+.57),turn?a+1:b,turn?.31:1.48,step*.33,turn?1.48:.31)
        }
      }
    }
    m.box(steel,0,base+h+.85,0,w*.44,1.74,d*.62)
    if(!tall)for(let j=0;j<4;j++)m.box('#acb8b3',(j-1.5)*w*.11,base+h+1.88,0,w*.084,.51,d*.51)
  }
  m.box(snow,0,base+h,0,w+1.24,.47,d+1.26)
  return m
}

// Service verge between the airport ramp and its sea wall. Low equipment
// follows the water, leaving the turn and all ramp columns clear.
function rampGarden(root:T.Group,light:T.Material){
  const m=new Module(),r=seeded(10791)
  for(let i=0;i<14;i++){
    const x=-2443.8+i*5.57,z=10255+Math.sin(i*.25)*8,h=3.26+r()*3
    m.box(kerb,x,-.058,z,5.86,.38,5.52)
    m.box('#576443',x,.23,z,5.77,.24,4.98)
    m.box('#655240',x,h*.51,z,.34,h,.34)
    for(let j=0;j<4;j++){
      const a=j*1.91
      m.add(tree,greens[(i+j)%4],x+1.12*Math.sin(a),h+j*.38,z+Math.cos(a),4.31,3.29,3.71,.24,a)
      m.add(tree,greens[j],x+1.55*j-2.11,.58,z+1.63,2.24,1.44,1.82,.3,a)
    }
  }
  for(let i=0;i<24;i++){
    const x=-2419+i*2.05,z=10212+(x+2421)*.38
    m.box(steel,x,.64,z,.129,1.86,.135,0,-.36)
    m.box(snow,x,1.32,z,2.28,.111,.125,0,-.36)
    m.box(dark,x,.48,z,2.28,.13,.12,0,-.36)
    if(i%6===0){
      m.box(steel,x,2.44,z,.18,5.3,.19)
      m.box(light,x,5.17,z,.65,.39,.49)
    }
  }
  const apron=new Module()
  apron.box('#73777a',0,-.124,0,42,.197,12.8)
  for(let i=-4;i<=4;i++){
    const x=i*4.2
    apron.box('#eed38b',x-2,.012,0,.121,.024,9.26)
    if(i%3===1)continue
    apron.box('#364553',x,.42,-.61,2.49,.79,6.14)
    apron.box(i%2?teal:snow,x,1.51,-1.52,2.41,1.75,4.28)
    apron.box('#e4c870',x,1.34,1.61,2.38,1.07,1.86)
    apron.box(dark,x,2.14,1.61,2.21,.83,1.71)
    apron.box(snow,x,2.59,1.61,2.31,.18,1.89)
  }
  apron.finish(root,'Airport · service fleet',-2398,10239,-.364)
  // Staff parking and ventilated sheds against the terminal's service
  // elevation. The lanes run around the yard, clear of the A21 ramp.
  const utility=new Module()
  parking(utility,68,32,false,light)
  utility.finish(root,'Airport · staff yard',-2513,10277,.156)
  const stores=new Module()
  for(let i=0;i<8;i++){
    const x=i*5.14
    stores.box(i%3===1?'#637d81':'#8b9893',x,1.98,0,5.14,4.41,9.47)
    stores.box('#365465',x,1.64,4.76,4.03,3.33,.119)
    stores.box(light,x,3.75,4.83,3.61,.39,.131)
    stores.box(snow,x,4.35,0,5.15,.37,10.59,.051)
    for(let j=0;j<7;j++)stores.box(steel,x,1+j*.31,4.83,3.97,.075,.09)
  }
  stores.finish(root,'Airport · service sheds',-2534,10252,.16)
  const lining=new Module()
  for(const [x0,z0,angle,n]of [[-2486,10246,-1.57,11],[-2542,10298,.15,9],
    [-2335,9701,1.12,17],[-2475,9672,-.34,14],[-2372,9473,-.41,11]]){
    for(let i=0;i<n;i++){
      const x=x0+Math.cos(angle)*5.11*i,z=z0-Math.sin(angle)*5.11*i
      lining.box(kerb,x,-.11,z,5.13,.35,2.36,0,angle)
      lining.box('#63744e',x,.134,z,5.09,.19,2.11,0,angle)
      if(i%6===0){
        lining.box(steel,x,3.44,z,.15,7,.21)
        lining.box(light,x,7.01,z,2.42,.29,.39)
      }else{
        const h=2.7+r()*2.36
        lining.box('#694d3e',x,h*.48,z,.24,h,.28)
        lining.add(tree,greens[i%4],x,h,z,4.71,3.82,4.73,.21,i)
        lining.add(tree,greens[(i+1)%4],x+.81,h+.94,z-.32,3.91,2.79,3.24,.08,i)
      }
    }
  }
  // The outer turns expose the top surface of the reclamation, including
  // the apron between the service roads. Mark service bays on that surface.
  const apronLots=new Module()
  for(const [x,z,a,n]of [[-2513,10203,-.74,8],[-2311,9673,-.39,7]]){
    const bays=new Module()
    bays.box('#66666a',0,-.105,0,n*4.35+4,.17,17.6)
    bays.box('#dbcc9e',0,.004,7.02,n*4.35,.021,.12)
    for(let j=0;j<n;j++){
      const u=(j+.5-n*.5)*4.35
      bays.box('#ddd2b8',u-2.09,.027,-1,.114,.022,11)
      if(j%3===1)continue
      bays.box(dark,u,.36,-1,2.39,.72,7.21)
      bays.box(j%3===0?'#997666':'#bdc1b7',u,1.76,-2.55,2.38,2.12,5.77)
      bays.box(teal,u,1.04,1.41,2.4,1.23,2.02)
      bays.box(dark,u,2.06,1.41,2.28,.81,1.96)
      bays.box(snow,u,2.61,1.41,2.35,.32,2.03)
      for(let k=-2;k<=2;k++)bays.box(steel,u+1.2,1.79,k-.9,.047,1.92,.073)
    }
    bays.finish(root,'Airport · marked bays',x,z,a)
  }
  for(let i=0;i<=16;i++){
    const x=-2513+3.41*i,z=10190+3.23*i
    apronLots.box('#4e595a',x,-.71,z,4.84,2.13,1.52,0,-.757)
    apronLots.box('#b6b9ac',x,.376,z,4.81,.19,1.65,0,-.757)
    apronLots.box(steel,x,.98,z,.122,1.22,.121)
    apronLots.box(snow,x,1.55,z,4.81,.087,.09,0,-.757)
    if(i%4===0){
      apronLots.box(steel,x,3.17,z,.15,5.81,.14)
      apronLots.box(light,x,6.11,z,.714,.41,.7)
    }
  }
  // Low stepped banks on the seaward side of the inspection roads.
  // Keep gaps across the service entrances rather than enclosing the site.
  const bank=new Module()
  for(let i=0;i<28;i++){
    const u=i*7
    if(i===3||i===4||i===14||i===15)continue
    bank.box('#808c60',u,-.054,0,7.04,.36,16.79)
    bank.box('#bdb395',u,.11,-8.36,7.05,.45,.41)
    bank.box('#556164',u,.72,-6.9,.16,1.89,.14)
    for(const h of [.31,1.48])bank.box(steel,u,h,-6.9,7.02,.12,.11)
    for(let j=0;j<4;j++){
      const a=u-2.81+j*1.86
      bank.add(tree,greens[(i+j)%4],a,.58,-2.47+r()*2,3+r()*1.41,1.8+r()*2.94,3.81,.18,j)
    }
    if(i%4===1){
      bank.box(steel,u,3.74,3.2,.24,7.6,.22)
      bank.box(light,u,7.63,3.2,1.76,.26,.56)
    }
    if(i%3===0)continue
    bank.box('#66634d',u,2.35,1.24,.4,4.97,.41)
    bank.add(tree,greens[i%4],u,5.06,1.24,5.93,5.8,6.72,.141,i)
    bank.add(tree,greens[(i+1)%4],u+2,6.34,1.24,4.29,3.42,4.92,0,i)
  }
  bank.finish(root,'Airport · port perimeter',-2329,9722,1.113)
  apronLots.finish(root,'Airport · ramp breakwater')
  lining.finish(root,'Airport · service lane planting')
  m.finish(root,'Airport · shore planting')
}

function apronRoads(root:T.Group){
  const groups=[new Module(),new Module()]
  for(const [id,way] of serviceRoads)for(let j=1;j<way.length;j++){
    const [x,z]=way[j-1],[u,v]=way[j]
    const m=groups[Number(z>10000)]
    const l=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
    const y=-.204+(id%8)*.002
    m.box('#5d5c60',(x+u)/2,y,(z+v)/2,l+.53,.038,4.62,0,a)
    if(l>8)for(const k of sides)m.box(kerb,(x+u)/2+k*Math.sin(a)*2.15,y+.021,
      (z+v)/2+k*Math.cos(a)*2.15,l,.008,.091,0,a)
  }
  groups.forEach((m,i)=>m.finish(root,'Airport · service loop '+i))
}

function verges(root:T.Group,light:T.Material){
  const rand=seeded(416)
  const cells=new Map<string,Module>()
  for(const {x,z,yaw,style,index} of edgePlots()){
    const key=style+'/'+Math.floor(z/114)
    if(!cells.has(key))cells.set(key,new Module())
    const m=cells.get(key)!,garden=style==='garden'
    if(style==='yard'){
      m.box('#73736d',x,-.23,z,3.18,.61,6.82,0,yaw)
      m.box('#547269',x,1.51,z,3.13,3.46,2.74,0,yaw)
      m.box(snow,x,3.34,z,3.2,.268,3.54,0,yaw)
      m.box(index%3?dark:light,x,2.21,z+1.31,2.69,1.15,.59,0,yaw)
      continue
    }
    const h=(garden?2.5:4.4)+rand()*2.35
    m.box(kerb,x,-.063,z,garden?7.37:9.88,.55,3.61,0,yaw)
    m.box('#5e7246',x,.21,z,garden?7.23:9.58,.208,3.26,0,yaw)
    for(let i=0;i<5;i++){
      const u=(i-2)*1.32
      m.add(tree,i===3&&garden?'#c98b91':greens[i%4],x+Math.cos(yaw)*u,.53,z-Math.sin(yaw)*u,
        2.23,.83+rand()*.65,1.77,.16,i)
    }
    if(index%5===1){
      m.box(steel,x,2.63,z,.16,5.07,.16)
      m.box(light,x,5.24,z,.56,.38,.56)
      continue
    }
    m.box('#6a5143',x,h*.51,z,.34,h,.34,0,yaw)
    for(let i=0;i<4;i++){
      const a=i*2.06,r=(garden?2.8:3.77)+rand()*1.41
      m.add(tree,greens[(index+i)%4],x+1.25*Math.cos(a),h+.62*(i%3),z+1.25*Math.sin(a),r,r*.84,r,0,a)
    }
  }
  cells.forEach((m,key)=>m.finish(root,'Roadside · '+key))
}

export function windowRoadside(scene:T.Group){
  const lamps=new T.MeshBasicMaterial(),day=new T.Color('#809ba0'),night=new T.Color('#ffb462')
  const root=new T.Group()
  root.name='Coach · airport service districts and planted verges'
  scene.add(root)
  const cells:{obj:T.Object3D,bounds:T.Box3}[]=[]
  let apron=false,plots=false
  const here=new T.Vector3()
  return (p:Point,hour:number)=>{
    const start=root.children.length
    if(!apron&&p.z>8620){
      apron=true
      apronRoads(root)
      rampGarden(root,lamps)
      for(const spec of airBlocks)block(spec,lamps).finish(root,'Airport · '+spec.id,spec.x,spec.z,spec.yaw)
    }
    if(!plots&&(p.z<1550||p.z>4900&&p.z<6460)){
      plots=true
      verges(root,lamps)
    }
    for(const obj of root.children.slice(start)){
      obj.traverse(o=>o.castShadow=false)
      cells.push({obj,bounds:new T.Box3().setFromObject(obj)})
    }
    here.set(p.x,3,p.z)
    for(const {obj,bounds}of cells)obj.visible=bounds.distanceToPoint(here)<(p.z>7900?700:256)
    const t=nightfall(hour)
    lamps.color.copy(day).lerp(night,t).multiplyScalar(.9+.74*t)
  }
}
