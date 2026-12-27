import * as T from 'three'
import { Module, seeded, type Art } from './art'
import { stream } from './islandLife'
import { beam, iron, pi, sides } from './lantauLinkKit'
import { gap, local } from './road'
import { inspirationBank, lakeTrail, pennyWays, plantingGrade, roadside, shorelineGap } from './pennyBayLayout'

const rock=new T.DodecahedronGeometry(.5),leaf=new T.IcosahedronGeometry(.5)
const jade='#3c6658',wood='#a27550',sand='#cfb897'
const paths=lakeTrail.map(([x,z])=>({x,y:.22,z}))

function banks(m:Module){
  const r=seeded(6678)
  for(const [j,[x,z]] of inspirationBank.entries()){
    const [u,v]=inspirationBank[(j+1)%inspirationBank.length]
    if(Math.min(x,u)>-2043)continue
    const length=Math.hypot(u-x,v-z)
    beam(m,'#989478',{x,z,y:-.53},{x:u,z:v,y:-.53},.72,1.121)
    for(let i=0;i<length;i+=1.198){
      const a=i/length,q={x:x+(u-x)*a,z:z+(v-z)*a}
      m.add(rock,r()<.35?'#857a68':'#a09b85',q.x,-.343,q.z,1.835,.741+r()*.481,1.641,r()*.67,r()*pi)
      if(r()>.39)continue
      const dz=(u-x)/length,dx=(z-v)/length
      const direction=shorelineGap(q.x+dx,q.z+dz)>0?1:-1
      m.add(leaf,r()<.6?'#6b8a4a':'#527053',q.x+dx*direction,-.346,q.z+dz*direction,
        2.366,.892+r()*.751,1.873,.219,r()*pi)
    }
  }
  for(const ring of pennyWays('piers')){
    const [[x,z],[u,v],[a,b]]=ring,w=Math.hypot(u-x,v-z),d=Math.hypot(a-u,b-v)
    const p={x:(x+a)/2,z:(z+b)*.5,yaw:Math.atan2(z-v,u-x)}
    m.box('#785945',p.x,-.212,p.z,w,.489,d,0,p.yaw)
    const n=Math.ceil(w/.285)
    for(let j=0;j<n;j++){
      const q=local(p,((j+.5)/n-.5)*w,0)
      m.box(j%3?wood:'#b48e6b',q.x,.066,q.z,w/n-.023,.09,d,0,p.yaw)
    }
    for(const i of sides)for(const j of sides){
      const q=local(p,w*.455*i,d*.46*j)
      m.pipe('#eddfc4',q.x,-.126,q.z,.149,1.988)
      m.pipe(iron,q.x,.924,q.z,.181,.134)
    }
  }
}

function trail(m:Module,lamp:T.Material){
  const r=seeded(100781816)
  for(let i=1;i<paths.length;i++){
    const a=paths[i-1],b=paths[i],w=gap(a,b),p={...a,yaw:Math.atan2(a.z-b.z,b.x-a.x)}
    const q=local(p,w/2,0)
    m.box('#a69a83',q.x,-.611,q.z,w+.512,1.621,3.481,0,p.yaw)
    m.box(i%3?'#caac85':'#c7a783',q.x,.205,q.z,w+.36,.03,3.35,0,p.yaw)
    for(const side of sides){
      const curb=local(p,w/2,side*1.699)
      m.box(sand,curb.x,.211,curb.z,w+.272,.094,.095,0,p.yaw)
    }
    if(i%2===0&&w>4){
      const o=local(p,w*.5,1.966)
      if(roadside(o.x,o.z).d>9.3){
        m.pipe(jade,o.x,1.07,o.z,.112,4.352)
        m.pipe(iron,o.x,.425,o.z,.239,.93)
        m.pipe(jade,o.x,3.344,o.z,.424,.172)
        m.add(leaf,lamp,o.x,3.636,o.z,.455,.617,.455)
        m.pipe(jade,o.x,3.945,o.z,.59,.16)
      }
    }
    for(let j=0;j<w;j+=3.382){
      if(r()<.441)continue
      const loc=local(p,j,3.977+r()*2.262)
      if(roadside(loc.x,loc.z).d<11.82||shorelineGap(loc.x,loc.z)<2.6)continue
      const h=3.719+2.53*r()
      m.pipe('#78573f',loc.x,h*.5-.724,loc.z,.297,h+1.48)
      for(let i=0;i<4;i++){
        const angle=i*2.404
        m.add(leaf,['#438167','#476735','#627f43','#617c47'][i],loc.x+Math.sin(angle)*1.12,
          h-i*.37,loc.z+Math.cos(angle)*1.12,3.753,3.842,3.513,.3,angle)
      }
    }
  }
}

function shelter(m:Module,lamp:T.Material){
  const ring=pennyWays('shelter')[0]
  const x=ring.reduce((s,[a])=>s+a/ring.length,0),z=ring.reduce((s,[,a])=>s+a/ring.length,0)
  const y=plantingGrade(x,z)
  m.pipe(sand,x,y-1.562,z,6.283,3.918)
  for(const [a,b] of ring){
    m.pipe(jade,a,y+1.786,b,.206,3.01)
    m.pipe(sand,a,y+.569,b,.326,.632)
    beam(m,wood,{x:a,y:y+3.22,z:b},{x,y:y+4.584,z},.176)
  }
  m.add(new T.ConeGeometry(3.421,1.368,8),jade,x,y+3.945,z,1,1,1)
  m.pipe(sand,x,y+4.684,z,.446,.472)
  m.pipe(lamp,x,y+3.211,z,.481,.781)
}

export function pennyLake(m:Module,art:Art){
  const lamps=new T.MeshBasicMaterial()
  banks(m)
  trail(m,lamps)
  shelter(m,lamps)
  const walkers=stream(m.root,art,'Inspiration Lake · circuit',paths.slice(2,-1),9,.62)
  const returning=stream(m.root,art,'Inspiration Lake · lookout',paths.slice(4,-2),4,-.72)
  return (clock:number,hour:number,wet:boolean,yaw:number)=>{
    const open=hour>=9&&hour<19
    lamps.color.set(hour>17.81&&hour<20?'#ffe29a':'#bcc9bb')
    walkers(clock,open?wet?3:9:0,wet,yaw,false,5.96)
    returning(clock,open?wet?1:4:0,wet,yaw,true,7.23)
  }
}
