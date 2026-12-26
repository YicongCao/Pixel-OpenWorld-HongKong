import * as T from 'three'
import { Module, type Art } from './art'
import { actor } from './actor'
import { clamp, gap } from './road'
import { carton, produce } from './wanMarketGoods'
import { beam, cream, ink, iron, pi, red, sides, v3, type Frame, type MarketKit } from './wanMarketKit'
import { along, blueAxis, crossAxis, firstFoot, firstHead, leeBasement, leeElbow,
  leeLower, leeTungMouth, leeTurn, marketAisle, marketTail, node, on, queenAxis,
  queenPath, secondFoot, secondHead, stoneLane, streetAxis, toyAxis, wacD,
  wanRoad, wetMarket, type MarketNode } from './wanMarketLayout'
import type { Booth } from './wanMarketStalls'

const mix=(a:number,b:number,t:number)=>a+(b-a)*clamp(t)
const step=(a:number,b:number,t:number)=>clamp((t-a)/(b-a))
const shade=['#a13941','#265582','#1e664e','#494065','#b9653c','#188289']
const tints=['#ffffff','#eeedf8','#fff6db','#c1dbe4','#e6c2b5','#f6e8e7','#e1eac9','#d6c7e3']
type Carry='sack'|'shipment'|'baker'|'lunch'|'camera'|'basket'
type Role='vendor'|'customer'|'porter'|'sightseer'|'resident'|'clerk'|'commuter'|'diner'|'visitor'|'crossing'
type Look={sit?:boolean;weather?:boolean;carry?:Carry;lean?:number;height?:number}
type Motion={p:MarketNode;yaw:number;distance:number;moving:boolean}

// Umbrellas have a scalloped rim, sloping facets, ribs and a crooked handle.
// Three concentric rings give the fabric a flatter crown than a cone.
function shelter(tint:string){
  const m=new Module(),points:number[]=[],colors:number[]=[]
  const ring=(i:number,r:number,h:number)=>{
    const a=i*pi/8
    return v3(r*Math.cos(a),h,r*Math.sin(a))
  }
  for(let j=0;j<16;j++){
    const c=new T.Color(j%4<2?tint:cream)
    const a=ring(j,.337,.212),b=ring(j+1,.337,.212)
    const d=ring(j,.661,.059*(j%2)),e=ring(j+1,.661,.059*(1-j%2))
    for(const p of [a,v3(0,.296,0),b,a,b,e,a,e,d]){
      points.push(p.x,p.y,p.z)
      colors.push(c.r,c.g,c.b)
    }
    if(j%2===0)beam(m,v3(0,.108,0),d,iron,.014)
  }
  const cloth=new T.BufferGeometry()
  cloth.setAttribute('position',new T.Float32BufferAttribute(points,3))
  cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  cloth.computeVertexNormals()
  m.add(cloth,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0,1,1,1)
  m.box(ink,0,-.297,0,.024,1.331,.024)
  m.box(ink,.041,-.95,0,.11,.047,.048)
  m.box(ink,.086,-.916,0,.037,.067,.048)
  return m
}

function prop(kind:Carry){
  const m=new Module()
  switch(kind){
    case 'shipment':
      carton(m,0,0,0,.536,.346,.388)
      break
    case 'basket':
      produce(m,0,0,0,3,true)
      break
    case 'camera':
      m.box(ink,0,.134,0,.305,.186,.114)
      m.box('#c4bdb1',0,.213,0,.313,.045,.112)
      m.box(ink,-.067,.26,0,.072,.062,.089)
      m.pipe(iron,.017,.127,.076,.151,.094,pi/2)
      m.pipe('#244956',.017,.127,.131,.099,.021,pi/2)
      break
    case 'baker':
      m.box(cream,0,.088,0,.363,.176,.228)
      m.box('#9d6041',0,.178,0,.374,.023,.235)
      m.box(red,0,.095,0,.047,.203,.246)
      break
    case 'lunch':
    case 'sack':
      m.box(kind==='lunch'?'#ece2bd':red,0,.184,0,.315,.356,.145)
      m.box(kind==='lunch'?'#927153':cream,0,.187,0,.161,.129,.154)
      for(const s of sides){
        beam(m,v3(.086*s,.331,0),v3(.036*s,.493,0),cream,.027)
      }
      m.box(cream,0,.496,0,.091,.022,.019)
  }
  return m
}

// Equal distance steps on a route. A wait at a waypoint is a hold, not a
// short loop of the walking frames. Works for both stairs and flat landings.
function trip(points:MarketNode[],speed:number,waits:Record<number,number>={}){
  const legs:{a:MarketNode;b:MarketNode;start:number;end:number;hold:number;len:number;yaw:number}[]=[]
  let duration=0
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],len=gap(a,b)
    const start=duration,end=start+len/speed,hold=end+(waits[i]??0)
    legs.push({a,b,start,end,hold,len,yaw:along(a,b).yaw})
    duration=hold
  }
  return (time:number):Motion=>{
    const t=((time%duration)+duration)%duration
    const leg=legs.find(l=>t<l.hold)??legs[0]
    const {a,b,start,end,yaw,len}=leg,f=step(start,end,t)
    return {p:node(mix(a.x,b.x,f),mix(a.z,b.z,f),mix(a.y,b.y,f)),yaw,distance:f*len,moving:t<end}
  }
}
const round=(points:MarketNode[],speed:number,waits?:Record<number,number>)=>
  trip([...points,...points.slice(0,-1).reverse()],speed,waits)

function marketProps(parent:T.Group){
  type Item=Carry|number
  const all=new Map<Item,T.Group[]>(),used=new Map<Item,number>()
  function take(kind:Item){
    let list=all.get(kind)
    if(!list){list=[];all.set(kind,list)}
    const i=used.get(kind)??0
    used.set(kind,i+1)
    if(!list[i]){
      const m=typeof kind==='number'?shelter(shade[kind]):prop(kind)
      list[i]=m.finish(parent,typeof kind==='number'?'rain canopy':kind)
    }
    list[i].visible=true
    return list[i]
  }
  const clear=()=>{
    for(const [kind,count] of used){
      const list=all.get(kind)!
      for(let j=0;j<count;j++)list[j].visible=false
    }
    used.clear()
  }
  return {take,clear}
}


export function marketLife(k:MarketKit,art:Art,booths:Booth[]){
  const people=new T.Group()
  people.name='WAC · people'
  k.parent.add(people)
  const extras=marketProps(people)
  const actors:ReturnType<typeof actor>[]=[]
  let count=0,ca=1,sa=0,f:Frame
  const seen:MarketNode[]=[]

  function visible(p:MarketNode,buffer=.485){
    const x=p.x-f.x,z=p.z-f.z
    const front=x*sa+z*ca,side=Math.abs(x*ca-z*sa)
    if(Math.abs(p.y-f.y)>4.1||front< -17||front>7.8||side>13.3-.39*front)return false
    if(Math.abs(f.y-p.y)<1.94&&(x*x+z*z<.67**2||(front>0&&front<4.76&&side<buffer)))return false
    return !seen.some(q=>Math.abs(q.y-p.y)<.91&&gap(q,p)<.61)
  }

  function draw(role:Role,id:number,motion:Motion,look:Look={}){
    const {p,yaw,distance,moving}=motion
    const rain=look.weather&&f.rain>.16
    if(!visible(p,rain?.881:.564))return false
    seen.push(p)
    const a=actors[count]??(actors[count]=actor(people,art,0,1.72))
    count++
    const info=a.mesh.userData
    info.role=role;info.id=id;info.moving=moving
    const facing=Math.cos(yaw-f.angle)>0?1:-1
    const row=(id*7+Math.floor(id/3))%4
    const height=look.height??(.935+.032*(id%4))
    a.shift(row)
    a.mesh.material.color.set(tints[(id+Math.floor(id/5))%tints.length])
    a(p.x,p.z,facing===1?'right':'left',distance,moving,p.y,f.angle,look.sit)
    const lean=look.lean??0
    a.mesh.scale.multiplyScalar(height)
    a.mesh.scale.y*=1-lean*.091
    a.mesh.rotation.z=-lean*.149*facing
    a.mesh.position.y=p.y+.5*a.mesh.scale.y+.015
    const screen={...p,yaw:f.angle}
    if(rain){
      const hood=extras.take(id%shade.length)
      const q=on(screen,.18*facing,.203)
      hood.position.set(q.x,p.y+height*1.819+.032*Math.sin(distance*4.1),q.z)
      hood.rotation.set(0,f.angle,-.075*facing,'YXZ')
    }
    if(look.carry){
      const item=extras.take(look.carry)
      const hold=look.carry==='basket'||look.carry==='shipment'||look.carry==='baker'
      const lift=look.carry==='camera'
      const swing=moving?Math.sin(distance*4.333)*.1:0
      const q=on(screen,(hold?.13:lift?.22:.303+swing)*facing,hold?.34:.191)
      const h=lift?(1.085+.243*lean):hold?.761:.345
      item.position.set(q.x,p.y+h*height+.18*swing,q.z)
      item.rotation.set(0,f.angle,hold?0:swing*.817,'YXZ')
    }
    return true
  }

  const still=(p:MarketNode,yaw:number):Motion=>({p,yaw,moving:false,distance:0})
  function sell(b:Booth,weekend:boolean){
    if(!b.shown||!b.active||gap(b.pose,f)>19)return
    const {id,room,open,pose,order:t,w,y,closing}=b
    if((room==='market')!==f.indoors)return
    const sign=id%2===0?-1:1,offset=w*.27*sign
    const vegetable=b.goods==='greens'||b.goods==='fruit'
    const v=room==='market'?-.773:-.756
    if(open<1){
      // Two trips from the folded cabinet to the display. Reverse both
      // journeys as the seller stows the goods and lowers the canopy.
      const n=(open*2)%1
      const move=step(.154,.548,n)-step(.694,.966,n)
      const carrying=n>.142&&n<.605
      const p=on(pose,offset*(1-1.41*move),v,y)
      const lean=Math.max(0,1-Math.min(Math.abs(n-.142),Math.abs(n-.605))/.077)
      const moving=move>0&&move<1
      draw('vendor',id,{p,yaw:pose.yaw+(((n<.62)===closing)===(sign===1)?0:pi),distance:move*1.89,moving},
        {carry:carrying?(vegetable?'basket':'shipment'):undefined,lean})
      return
    }
    const trade=t>.19&&t<.64
    const serve=step(.21,.27,t)-step(.532,.59,t)
    const motion=serve>0&&serve<1
    const counter=on(pose,offset*(1-1.31*serve),v,y)
    const nod=Math.max(0,1-Math.abs(t-.435)/.041)
    if(trade||id%3!==2||weekend){
      draw('vendor',id,{p:counter,yaw:pose.yaw+(sign>0?pi:0)+(t>.52?pi:0),
        distance:serve*1.41,moving:motion},{lean:nod})
    }
    if(!trade||(!weekend&&id%4===2))return
    const approach=step(.19,.278,t)-step(.511,.64,t)
    const visit=on(pose,offset*(1-1.08*approach),room==='market'?1.17:1.875-.737*approach,y)
    const present=draw('customer',id+32,{p:visit,yaw:pose.yaw+(sign<0?0:pi)+(t>.511?pi:0),
      moving:approach<1,distance:approach*1.27},{carry:t>.448?'sack':undefined,lean:nod})
    if(present&&t>.393&&t<=.448){
      const purchase=extras.take('sack'),progress=step(.393,.448,t)
      const q=on(pose,-.19*offset,mix(.348,1.08,progress))
      purchase.position.set(q.x,y+1.32-.9*progress**2,q.z)
      purchase.rotation.set(0,pose.yaw,0)
    }
  }


  // Family stops under the toy-shop sign. Deliveries keep to the other
  // side of the lane. Shopper, clerk and porter all use distinct schedules.
  const family=round([on(toyAxis,1,.76),on(toyAxis,26.969,1.718),
    on(toyAxis,35.694,.86),on(crossAxis,17.28,.4),on(crossAxis,32.25,.54)],1.23,{1:12,4:4,7:6})
  const morning=round([on(toyAxis,5,-.73),on(toyAxis,34,-.78),on(toyAxis,51.348,-.81),
    on(toyAxis,56,-1.78)],1.335,{2:3,3:6})
  const rounds=round([on(crossAxis,2,.514),on(crossAxis,40,.61)],1.36,{1:6,2:4})
  const supplies=round([marketAisle,wetMarket,marketTail],1.245,{1:4,2:6,4:3})
  const roadside=round(wanRoad,1.17,{2:8,5:2})
  const office=round(queenPath.slice(0,-1),1.27,{6:6})
  const pastry=round([leeTungMouth,leeTurn,on(streetAxis,-2,-.57),on(streetAxis,10.426,.93),
    on(streetAxis,11.951,3),on(streetAxis,11.951,5.75)],1.33,{2:2,5:11})
  const arcade=round([leeTungMouth,leeTurn,on(streetAxis,25.38,.36)],1.47,{1:2,2:3})
  const service=round([on(streetAxis,1.634,6.14),on(streetAxis,4.083,5.92),
    on(streetAxis,7.492,5.91)],1.18,{1:6,2:4,4:12})
  const lane=round(stoneLane.slice(1),1.29,{3:3,6:7})
  const visit=round([stoneLane[2],stoneLane[4],on(blueAxis,2.35,.72),on(blueAxis,5.713,.62)],1.14,{2:13,3:4})
  const connected=round([firstHead,leeBasement,leeLower,leeElbow,secondFoot],1.14,{1:5,4:2})
  const arrivals=round([wacD,firstFoot],1.03,{1:1,2:4})
  const homeward=round([on(toyAxis,1,.69),on(toyAxis,40,.71),
    on(crossAxis,22.181,.68),on(crossAxis,44.83,.77)],1.23,{1:3,3:6})
  function escalator(a:MarketNode,b:MarketNode,id:number){
    const pose=along(a,b),d=gap(a,b),rate=id===0?14:24
    const t=(f.time*1.76/rate+id*.41)%1
    const p=on(pose,(1-t)*d,1.53,mix(b.y,a.y,t))
    draw('commuter',113+id,still(p,pose.yaw+pi),{carry:'lunch'})
  }
  function passage(){
    if(f.hour<5.5)return
    draw('commuter',82,connected(f.time+8),{carry:'lunch'})
    draw('commuter',83,connected(f.time-11))
    if(f.hour>8&&f.hour<22.5)draw('clerk',28,still(on(along(firstHead,leeBasement),5.703,-2.164,leeBasement.y),1))
    draw('commuter',84,arrivals(f.time))
    escalator(firstFoot,firstHead,0)
    escalator(secondFoot,secondHead,1)
  }
  function cafes(weekend:boolean){
    if(f.hour>6.45&&f.hour<23.62){
      draw('visitor',56,pastry(f.time+11),{carry:'baker',weather:true})
      draw('resident',99,arcade(f.time+1),{weather:true})
      if(weekend)draw('visitor',108,arcade(f.time+33),{carry:'lunch',weather:true})
    }
    if(f.hour>9.26&&f.hour<21.52&&f.rain<.16){
      const waiter=service(f.time)
      draw('clerk',37,waiter,{carry:waiter.moving?'baker':undefined})
      for(const [i,u] of [2.207,5.986,15.03,19.319].entries()){
        if(i>1&&!weekend)continue
        for(const s of sides){
          if(i===2&&s>0)continue
          const p=on(streetAxis,u+s*.653,4.996,.781)
          draw('diner',48+i*4+s,still(p,streetAxis.yaw+(s>0?pi:0)),{sit:true,lean:.25*Math.sin(.733*f.time+i+s)})
        }
      }
    }
  }

  function publicStreet(weekend:boolean){
    const {hour,time}=f
    if(hour<5||hour>23.6)return
    if(hour<20.25){
      const shopper=family(time+14)
      const pair=on({...shopper.p,yaw:shopper.yaw},-.858,-.22)
      if(hour>8){
        draw('visitor',42,shopper,{weather:true,carry:'lunch'})
        if(weekend&&f.rain<.16)draw('visitor',45,{...shopper,p:pair},{height:.762})
      }
      const porter=morning(time+3)
      draw('porter',21,porter,{carry:hour<10?'basket':'shipment',lean:porter.moving?.2:.73})
      draw('customer',77,rounds(time+9),{weather:true,carry:'sack'})
      if(weekend)draw('resident',85,rounds(time-12),{weather:true})
    }else draw('resident',16,homeward(time+12),{weather:true,carry:'lunch'})
    draw('commuter',53,roadside(time+5),{weather:true})
    draw('resident',32,office(time+9),{weather:true,carry:'lunch'})
    draw('resident',91,lane(time+17),{weather:true,carry:'sack'})
    if(hour>9&&hour<19){
      const camera=visit(time+6)
      draw('sightseer',26,camera,{weather:true,carry:'camera',lean:camera.moving?0:.67+.29*Math.cos(1.84*time)})
    }
    for(const side of sides){
      const t=(time+40)%40,begin=side===1?8:10
      if(t<begin-4||t>begin+10)continue
      const v=side*mix(-6.15,6.15,step(begin,begin+7.5,t))
      draw('crossing',68+side,{p:on(queenAxis,.897*side,v),yaw:queenAxis.yaw-side*pi/2,
        distance:6.15+side*v,moving:Math.abs(v)<6.15},{weather:true})
    }
  }

  return (frame:Frame)=>{
    f=frame
    ca=Math.cos(f.angle)
    sa=Math.sin(f.angle)
    extras.clear()
    const before=count
    count=seen.length=0
    const weekend=f.day%7>=5
    if(f.lower)passage()
    else{
      for(const b of booths)sell(b,weekend)
      if(f.indoors){
        if(f.hour>=6&&f.hour<20){
          const task=supplies(f.time+7)
          draw('porter',14,task,{carry:task.moving?'basket':undefined,lean:task.moving?0:.47})
        }
      }else{
        if(f.z>0)cafes(weekend)
        if(f.x<1193&&f.z>15&&f.hour>=5.5)escalator(secondFoot,secondHead,1)
        publicStreet(weekend)
      }
    }
    for(let j=count;j<before;j++)actors[j].hide()
    return count
  }
}
