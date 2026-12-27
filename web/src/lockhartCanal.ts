import * as T from 'three'
import { Module, shade, label, print, type Art, repeated } from './art'
import { canal } from './lockhartLayout'
import { car } from './coachRoadside'
import { type Point } from './road'

const pi=Math.PI, sides=[-1,1], bone='#cdc5b6',chalk='#eee4d1',iron='#687273',soot='#494550'
const rim=new T.TorusGeometry(.31,.028,5,14)
function bicycle(m:Module,u:number,v:number,tint:string){
  for(const s of sides){
    m.add(rim,'#262631',u+s*.543,.479,v,1,1,1)
    for(let j=0;j<4;j++)m.box('#a79f91',u+s*.543,.479,v,.019,.598,.016,0,0,j*pi/4)
    m.box(tint,u+s*.292,.65,v+.04,.053,.64,.052,0,0,s-.194)
  }
  m.box(tint,u,.852,v+.04,.743,.057,.049,0,0,.13)
  m.box(iron,u+.408,.822,v+.04,.042,.84,.042,0,0,.347)
  m.box(tint,u-.103,.722,v+.04,.055,.69,.054,0,0,.334)
  m.box('#353036',u-.22,1.073,v+.04,.267,.09,.162)
  m.box(iron,u+.274,1.205,v+.04,.055,.062,.588)
  m.box('#875639',u+.528,.946,v+.04,.352,.261,.4)
  m.box('#423538',u+.528,1.083,v+.04,.319,.015,.365)
}

// Two independent spans. Split at the road and the kerbs so that a walking
// camera can see the underside of the far span without clipping the hero.
export function lockhartCanal(parent:T.Group,art:Art){
  const root=new T.Group()
  root.position.set(canal.x,0,canal.z)
  root.rotation.y=canal.yaw
  root.name='Canal Road · twin viaduct'
  parent.add(root)
  const decks:{obj:T.Group,a:number,b:number}[]=[]
  const paving=new T.MeshLambertMaterial({map:repeated(art.asphalt,2,6)})
  for(const [a,b] of [[-63,-12],[-12,-4.2],[-4.2,4.2],[4.2,12],[12,43]]){
    const m=new Module(),len=b-a
    for(const s of sides){
      const u=s*3.768
      m.box('#978e84',u,7.452,0,7.467,.661,len)
      m.box(paving,u,7.792,0,7.38,.04,len)
      for(let j=-2;j<=2;j++){
        m.box('#998c80',u+j*1.478,6.727,0,.338,1.03,len)
        m.box(bone,u+j*1.478,6.162,0,.65,.16,len)
      }
      m.box(chalk,s*7.452,7.744,0,.372,.93,len)
      m.box(iron,s*7.465,8.372,0,.157,.22,len)
      for(let z=.62;z<len;z+=2.36)m.box(iron,s*7.446,8.107,z-len/2,.106,.58,.115)
      for(let j=Math.ceil(a/5);j*5+1<b;j++)m.box(chalk,u,7.826,j*5+.5-(a+b)*.5,.117,.014,1.7)
      m.pipe(iron,s*7.125,6.639,0,.287,len,pi/2)
      m.box('#d6d2ba',u,6.421,0,7.38,.231,.243)
      m.box('!#ffdc9b',u,6.257,0,1.74,.084,.136)
    }
    decks.push({a,b,obj:m.finish(root,'Canal Road · beams '+a,0,(a+b)/2)})
  }
  const landing=new Module(),back=new Module()
  const underlay=shade(art.contact)
  underlay.opacity=.67
  landing.panel(underlay,0,.14,0,29,32,-pi/2)
  for(const s of sides){
    landing.box('#8c8277',s*4.94,5.71,-8.69,4.827,.64,3.993)
    landing.box(bone,s*4.94,5.456,-7.116,4.83,.31,.884)
    landing.box('!#ffda86',s*4.4,5.278,-7.092,2.21,.081,.165)
    landing.box('#aa9786',s*5.111,2.728,-9.125,1.92,5.337,1.122)
    landing.pipe(iron,s*4.416,2.73,-8.437,.187,5.425)
    for(let j=0;j<5;j++)landing.pipe('#58534b',s*4.416,.867+j,-8.437,.257,.088)
  }
  for(const s of sides){
    for(const v of [-48,-28,-10.57,10.57,31]){
      const p=v>0?back:landing,u=s*4.69
      p.box(bone,u,3.099,v,2.514,6.16,1.76)
      p.box('#94877c',u,.56,v,2.699,.86,1.881)
      p.box(chalk,u,5.37,v,3.341,.68,1.865)
      p.box('#b2a699',u,5.857,v,5.706,.479,1.987)
      p.box(soot,u,6.091,v,5.691,.13,1.327)
      p.pipe(iron,u+s*.93,3.247,v+1.089,.16,5.926)
      for(let j=0;j<5;j++)p.pipe('#463e38',u+s*.93,.886+j*1.072,v+1.089,.204,.103)
      for(let j=-1;j<=1;j++)p.box('#bcb3a8',u+j*.65,2.997,v+.883,.029,4.062,.028)
    }
    // Rail gap matches the crossing, racks stay off the pedestrian apron.
    for(let j=0;j<=3;j++){
      const u=(2.21+j*1.34)*s
      landing.pipe(iron,u,.604,0,.082,1.023)
      landing.pipe('#ecd9ba',u,.958,0,.094,.185)
    }
    for(const h of [.601,1.069])landing.box(iron,4.24*s,h,0,4.218,.068,.071)
    bicycle(landing,s*3.49,.347,s<0?'#933d32':'#1c786f')
    bicycle(landing,s*5.12,-.392,s<0?'#a6894a':'#518aaf')
    const look=print(label(s<0?'←  LOOK LEFT':'LOOK RIGHT  →','','#ebe7ce','',384))
    landing.panel(look,0,.117,s*3.624,2.98,.709,-pi/2,s<0?pi:0)
    landing.box('#e6d4ac',0,.232,s*4.817,3.361,.033,.652)
    for(let j=-9;j<=9;j++)landing.box('#b18a46',j*.174,.261,s*4.817,.053,.035,.584)
  }
  // Recessed tiled public convenience under the south approach.
  landing.box('#4c4242',0,2.84,-15.137,11.446,5.273,7.39)
  for(const s of sides){
    for(let j=0;j<14;j++){
      landing.box(j%3?'#aba89f':'#c9c0ae',s*2.975,.354+j*.283,-11.353,3.024,.277,.332)
    }
    for(let j=0;j<9;j++)landing.box(iron,s*2.975,2.782+j*.082,-11.152,2.561,.045,.114)
    landing.box('!#ffe3b5',s*1.631,3.762,-10.998,.279,.188,.246)
    landing.box('#464651',s*1.66,2.241,-11.103,.345,.614,.091)
    landing.pipe(chalk,s*1.66,2.34,-11.04,.11,.102)
    landing.box(chalk,s*1.66,2.162,-11.04,.142,.182,.063)
  }
  landing.box('#6a6663',0,4.548,-11.137,8.936,1.082,.627)
  landing.panel(print(label('堅拿道公廁','Canal Road Public Toilet','#fff5d3','',512)),0,4.576,-10.805,4.27,.869)
  landing.finish(root,'Canal Road · south piers')
  const north=back.finish(root,'Canal Road · north piers')
  const traffic=sides.map((s,i)=>{
    const m=new Module()
    car(m,{x:s*2.23,z:0,yaw:s*pi/2},7.826,i+1)
    return m.finish(root,'Canal Road · upper traffic')
  })
  const c=Math.cos(canal.yaw),s=Math.sin(canal.yaw)
  function along(p:Point){return (p.x-canal.x)*s+(p.z-canal.z)*c}
  return (p:Point,time:number,eye?:T.Vector3)=>{
    const v=along(p),u=(p.x-canal.x)*c-(p.z-canal.z)*s
    root.visible=Math.abs(u)<105&&Math.abs(v)<122
    if(!root.visible)return
    const cut=Math.abs(u)<10.62&&Math.abs(v)<16
    const front=eye?along(eye)>v:true
    north.visible=!cut||!front
    for(const {obj,a,b} of decks)obj.visible=!cut||(front?b<=v-2:a>=v+2)
    for(const [i,o] of traffic.entries()){
      const z=o.position.z=sides[i]*(45-(time*(10+i)+39*i)%90)-10
      o.visible=decks.some(d=>d.obj.visible&&z>d.a&&z<d.b)
    }
  }
}
