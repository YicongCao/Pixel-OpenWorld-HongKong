import * as T from 'three'
import { Module } from './art'
import { branchRail, branchSiding } from './pennyBayLayout'
import { r8a } from './resortDriveService'
import { local } from './road'
import { beam, iron, sides } from './lantauLinkKit'

const dark='#203447',metal='#a6b2b4',stone='#9e978a',gold='#dfae64',navy='#293566'
function alignment(path:number[][]){
  let distance=0
  return path.slice(1).map(([x,z],i)=>{
    const [a,b]=path[i],start=distance,length=Math.hypot(x-a,z-b)
    distance+=length
    return {x:a,z:b,yaw:Math.atan2(b-z,x-a),start,length}
  })
}
const running=alignment(branchRail)
const last=running.at(-1)!
const length=last.start+last.length
export function branchPose(u:number) {
  const seg=running.find(q=>u<q.start+q.length)??last
  return {...local(seg,u-seg.start,0),yaw:seg.yaw}
}

// The running line passes beneath both elevated decks. The siding
// starts at the switch and stops short of the east cutting.
function permanentWay(m:Module,path:typeof running,side:number){
  for(const seg of path){
    const at=(u:number,v:number,y:number)=>({...local(seg,u,v),y})
    const band=(color:string,v:number,y:number,w:number,h:number)=>
      beam(m,color,at(0,v,y),at(seg.length,v,y),w,h)
    band('#686664',0,-.271,2.157,.775)
    for(const s of sides)band('#847a70',s*.974,.178,.145,.183)
    for(let i=0;i<seg.length;i+=1.13){
      const q=at(i,0,.135)
      m.box('#4d4c47',q.x,q.y,q.z,.195,.07,1.622,0,seg.yaw)
    }
    for(const s of sides)band(metal,s*.417,.212,.091,.104)
    band(iron,0,3.491,.033,.034)
    band(iron,0,3.891,.027,.022)
    for(let i=Math.ceil(seg.start/18)*18-seg.start;i<seg.length;i+=18){
      if(seg.start+i<8||side<0&&seg.start+i<35)continue
      const a=at(i,side*1.209,1.618),b=at(i,side*.578,4.093)
      m.box('#7a8581',a.x,a.y,a.z,.141,5.174,.129,0,seg.yaw)
      m.box(metal,b.x,b.y,b.z,.127,.127,1.817,0,seg.yaw)
      beam(m,metal,at(i,side*1.208,3.519),at(i,.023,4.054),.067)
      const c=at(i,0,3.811)
      m.pipe(iron,c.x,c.y,c.z,.087,.557)
    }
  }
}

function portal(m:Module){
  const a=running[0]
  for(const side of sides){
    const q=local(a,-4.11,side*2.273)
    m.box(stone,q.x,1.916,q.z,11.818,6.147,.792,0,a.yaw)
    const d=local(a,2.01,side*2.374)
    m.box('#bebbad',d.x,2.411,d.z,.612,5.783,1.104,0,a.yaw)
    beam(m,stone,{...local(a,2.16,side*2.539),y:1.986},{...local(a,7.36,side*5.193),y:.827},.843,3.954)
  }
  const roof=local(a,-3.79,0)
  m.box('#85918a',roof.x,5.198,roof.z,12.492,.962,6.64,0,a.yaw)
  m.box('#c5bfa6',a.x,5.92,a.z,5.172,.484,7.926,0,a.yaw)
  const throat=local(a,-8.72,0)
  m.box('#101720',throat.x,1.954,throat.z,.524,6.483,4.152,0,a.yaw)
}

// Four short cars, plain rectangular glazing and the same indigo belt
// as the station model. Each car turns about its own bogie chord.
function carriage(parent:T.Object3D,i:number){
  const m=new Module(),end=i===0?1:i===3?-1:0
  m.box(iron,0,.492,0,10.182,.236,1.26)
  m.box('#c0c5c5',0,1.221,0,9.934,1.589,1.56)
  m.box('#dadcd3',0,2.091,0,9.977,.231,1.534)
  for(const s of sides){
    m.box(dark,3.366*s,.411,0,1.566,.351,1.403)
    m.box('#899395',2.906*s,2.292,0,2.871,.192,1.174)
    for(let i=0;i<4;i++)m.box(iron,s*2.86+i*.208,2.393,0,.108,.031,.96)
    m.box(navy,0,.812,.786*s,9.993,.435,.024)
    m.box(gold,0,1.021,.788*s,9.988,.055,.024)
    for(let j=-4;j<=4;j++){
      const x=j*1.083
      if(j%3===0){
        m.box('#adb5b5',x,1.281,.8*s,.767,1.48,.032)
        m.box(dark,x,1.522,.824*s,.608,.681,.022)
        m.box(metal,x,1.298,.839*s,.057,1.403,.012)
      }else{
        m.box(dark,x,1.502,.794*s,.932,.721,.032)
        m.box('#3a607b',x,1.511,.824*s,.821,.612,.032)
        m.box('#8caeaf',x,1.715,.848*s,.828,.076,.014)
      }
    }
    if(end===s){
      m.box(navy,4.968*s,1.192,0,.277,1.713,1.527)
      m.box(dark,5.097*s,1.552,0,.111,.893,1.453,0,0,.091*s)
      for(const d of sides)m.box(s===1?'!#fff6cd':'!#ec423e',5.11*s,.822,d*.518,.069,.144,.211)
    }else m.box(dark,5.049*s,1.232,0,.224,1.628,1.238)
  }
  return m.finish(parent,'Penny’s Bay · car '+i)
}

export function pennyRail(m:Module) {
  permanentWay(m,running,1)
  permanentWay(m,alignment(branchSiding),-1)
  portal(m)
  const train=new T.Group()
  train.name='Penny’s Bay · shuttle'
  m.root.add(train)
  const cars=Array.from({length:4},(_,i)=>carriage(train,i))
  return (clock:number,hour:number)=>{
    // Background service. Turnbacks happen beyond both ends of the view.
    // Sixteen round trips per simulated coach cycle keep the passing
    // train visible through both views of the rail overbridge.
    const period=r8a.duration/16
    const phase=(clock+76.05)%period,dir=phase<period/2?1:-1
    train.visible=hour>6&&hour<23.8
    for(const [i,car] of cars.entries()){
      const s=(phase%(period/2))*12.4-i*10.38-18,u=dir===1?s:length-s
      car.visible=u>-2&&u<length+2
      if(!car.visible)continue
      const a=branchPose(u-dir*3.36),b=branchPose(u+dir*3.36)
      car.position.set((a.x+b.x)/2,0,(a.z+b.z)/2)
      car.rotation.y=Math.atan2(a.z-b.z,b.x-a.x)
    }
  }
}
