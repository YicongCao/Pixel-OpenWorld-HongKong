import * as T from 'three'
import { Module,repeated,shade,type Art } from './art'
import { car } from './coachRoadside'
import { junctionCar } from './lockhartLayout'
import { wanAtOffset } from './wanTramLayout'
import { local } from './road'
import type { Game } from './journey'

export function lockhartJunction(root:T.Group,art:Art){
  const m=new Module(),bone='#e0d8c9',ink='#333842',teal='#557174',red='#934138'
  const panels=['#c9af92','#a4aaa8','#bbc1b9','#81726c','#a8b2b4']
  // Return faces across the wide intersection. Vary the partition widths
  // and recessed entrances to follow the bend into Johnston Road.
  function shops(x:number,z:number,angle:number,width:number,k:number){
    const p={x,z,yaw:angle},wall=panels[k%panels.length]
    const box=(color:string,u:number,y:number,v:number,w:number,h:number,d:number)=>{
      const q=local(p,u,v)
      m.box(color,q.x,y,q.z,w,h,d,0,angle)
    }
    const count=Math.round(width/3.6),unit=width/count
    box(wall,0,13.1,-5.57,width,26.4,10.82)
    box('#ae9381',0,.078,1.394,width,.254,3.13)
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*unit
      const frame=[red,teal,'#916949','#494659'][(i+k)%4]
      box(ink,u,1.858,-.142,unit-.133,3.364,.17)
      box('#455761',u,1.975,-.023,unit-.448,2.211,.126)
      box(wall,u-unit*.46,1.823,.067,.358,3.493,.694)
      box('#ad9577',u,1.458,.171,unit-.609,.122,.428)
      box('#c3b197',u-.19,1.71,.071,.074,2.681,.148)
      box(frame,u,3.275,.768,unit-.124,.468,1.902)
      box('!#ffdb8d',u,3.036,1.399,unit-.45,.084,.192)
      for(let j=0;j<5;j++){
        box((j*5+i+k)%7===1?'!#efbc82':'#486070',u,5.55+3.03*j,-.044,unit-.443,1.932,.414)
        for(const d of [-.276,.21])box(bone,u+unit*d,5.55+3.03*j,.207,.098,2.12,.163)
        box('#9c9b8b',u,4.406+3.03*j,.142,unit,.39,.446)
        if((i+j)%2===1)box('#a7a495',u+.675,4.932+3.03*j,.481,.713,.57,.546)
      }
    }
    for(const y of [4.042,10.12,16.08])box('#877b70',0,y,.234,width,.27,.687)
  }
  shops(1108.43,-205.74,-1.571,21.568,1)
  shops(1120.63,-194.914,0,24.03,2)
  shops(1121.633,-180.06,-1.17,19.133,3)
  // Continue the tram boulevard's far pavement and line of poles to the
  // portion before the first old shop. No access to the track here.
  for(const z of [-174.1,-169.74,-165.38,-161.02,-156.66,-152.3]){
    const yaw=.403
    for(const x of [wanAtOffset(z,6.884),wanAtOffset(z,-4.984)]){
      for(const s of [-1,1]){
        const a=local({x,z,yaw},0,s*1.159)
        m.pipe(teal,a.x,.756,a.z,.071,1.109)
      }
      for(const h of [.754,1.225])m.box('#a6a59a',x,h,z,.078,.067,2.353,0,yaw)
    }
  }
  for(const [x,z] of [[1085.92,-191.95],[1091.41,-199],[1100.689,-197],[1104.679,-183.96],
    [1114.957,-177.17],[1118.58,-168.18]]){
    m.pipe(ink,x,3.146,z,.117,6.1)
    m.box(teal,x,6.205,z,.129,.13,1.681)
    m.box('!#ffda8e',x,6.102,z+.61,.292,.173,.699)
    m.pipe('#f4b44a',x,1.132,z,.146,.42)
  }
  m.box(new T.MeshLambertMaterial({map:repeated(art.asphalt,4,11)}),1093.8,.003,-148.5,14.57,.165,61.32)
  for(let j=0;j<13;j++){
    for(const s of [-1,1])m.box('#dfd5bf',1093.76+s*3.72,.097,-176+j*4.61,.113,.016,2.234)
    m.box('#c89b4b',1093.76,.095,-176+j*4.61,.178,.015,4.627)
  }
  m.box('#82716a',1100,-.226,-202,76,.357,64)
  for(let i=0;i<2;i++){
    const x=1089.14+i*9.31
    m.box(bone,x,.106,-192.044,4.921,.016,.169)
    // Shaded guardrail along the turning island.
    for(const s of [-1,1]){
      const u=1103.37+s*.22
      m.pipe(teal,u,.713,-184.637+i*1.936,.078,1.054)
      if(i===0)for(const y of [.741,1.143])m.box('#939288',u,y,-183.617,.083,.079,2.145)
    }
  }
  const junction=m.finish(root,'Hennessy · intersection and returns')
  const vehicles=Array.from({length:4},(_,i)=>{
    const n=new Module()
    car(n,{x:0,z:0,yaw:0},.1,[2,0,3,4][i])
    n.panel(shade(art.contact),0,.131,0,5.81,2.52,-Math.PI/2)
    return n.finish(root,'Hennessy · through traffic')
  })
  return (g:Game)=>{
    junction.visible=g.p.z> -281&&g.p.z< -69
    for(const [i,o] of vehicles.entries()){
      const p=junctionCar(i,g.clock)
      o.visible=junction.visible&&p.z> -238&&p.z< -120
      o.rotation.y=p.yaw
      o.position.set(p.x,0,p.z)
    }
  }
}
