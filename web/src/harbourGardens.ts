import * as T from 'three'
import { Module, repeated, seeded, type Art } from './art'
import { actor } from './actor'
import { gap, type Point } from './road'
import { harbourSections } from './harbourGardensLayout'

const crown=new T.IcosahedronGeometry(.5,1)
const ivory='#e8dcc3', granite='#af9e8c',steel='#3c5757', teak='#aa6945'
const light='!#ffe7ad'
type Roll=()=>number

// Layer the canopy in small clusters. The low fork and the gaps between
// the branches leave the windows and the lower path visible in profile.
function canopy(m:Module,x:number,z:number,h:number,r:Roll){
  m.pipe('#654434',x,h*.42,z,.31,h*.84)
  for(const side of [-1,1]){
    m.pipe('#70523d',x+side*.53,h*.63,z,.178,h*.51,0,-side*.56)
    m.pipe('#785440',x+side*.85,h*.75,z+.31,.103,h*.3,.58,-side*.17)
  }
  for(let j=0;j<17;j++){
    const a=j*2.4,d=j<12?1.83*r()+.38:.92*r(),w=1.52+r()*1.58
    const y=h-d*.53+r()*.7
    const color=['#93af4f','#739142','#537939','#33704d','#2d583f'][Math.min(4,Math.floor(d*2))]
    m.add(crown,color,x+d*Math.cos(a),y,z+d*Math.sin(a),w,w*.71,w*.93,r()*.32,a)
  }
}

function bed(m:Module,x:number,z:number,w:number,r:Roll,warm:boolean){
  m.box('#816e63',x,.354,z,w,.61,1.58)
  m.box(granite,x,.674,z,w+.064,.16,1.65)
  m.box('#415f37',x,.834,z,w-.19,.36,1.44)
  for(let i=0;i<w*4;i++){
    const u=x+(r()-.5)*(w-.4),v=z+r()-.51
    m.add(crown,i%2?'#568540':'#819948',u,1.04,v,.64,.45+r()*.43,.66)
    const petals=warm?['#d44d42','#fa9456','#ffce78']:['#ab3a70','#de6993','#f5afb4']
    for(let j=0;j<3;j++)m.box(petals[j],u+r()*.34-.17,1.24+r()*.22,v+.32*r(),.161,.157,.179)
  }
}

function bench(m:Module,x:number,z:number){
  for(const side of [-1,1])m.box(steel,x+side*.87,.46,z,.11,.52,.64)
  for(let i=0;i<5;i++)m.box(teak,x,.716,z-.32+i*.16,2.48,.102,.136)
  for(let i=0;i<3;i++)m.box(teak,x,.86+i*.149,z-.392,2.48,.124,.077,-.15)
}

// The academy's existing entrance occupies the preceding bay. Continue
// its pale concrete, horizontal glazing and exposed diagonal trusses here.
function returnWing(m:Module){
  m.box('#b9b9ae',0,9,-1,33,18.5,7)
  for(let i=0;i<10;i++){
    const x=i*3.2-14.4
    m.box('#244655',x,4.1,2.56,3.15,8,.27)
    m.box(i%3?'#507887':'#67909a',x,6.71,2.72,3.08,2.47,.092)
    m.box('#9ea7a2',x,2.51,2.76,.08,4.8,.086)
    m.box('#85a1a1',x,3.89,2.75,3.19,.11,.09)
    m.box(ivory,x-1.59,4.1,2.95,.32,8.24,.86)
    m.box(ivory,x,6.69,3,3.875,.24,.46,0,0,i%2?.68:-.68)
    m.box(light,x,4.82,3.8,2.27,.082,.34)
    for(let j=0;j<3;j++){
      m.box('#395a67',x,9.76+3*j,2.54,3.03,2.34,.12)
      m.box(ivory,x-1.54,9.76+3*j,2.69,.25,3.07,.42)
    }
  }
  m.box(ivory,0,5.12,3.39,32.69,.49,2.2)
  m.box('#687778',0,5.34,4.46,32.77,.14,.09)
  m.box(ivory,0,8.07,3,33,.44,.92)
  for(let i=0;i<4;i++)m.box(granite,0,.18+i*.135,4.28-i*.49,32.58,.17,.57)
}

function lowWall(m:Module,r:Roll){
  m.box('#756d5d',0,.54,0,17,1.11,2.79)
  m.box('#c3b399',0,1.14,0,17.09,.17,2.86)
  for(let i=-8;i<=8;i++){
    m.add(crown,i%2?'#537f47':'#68863f',i,1.64+r()*.42,0,1.88,1.6,2.35)
    m.box('#635948',i,.593,1.399,.055,.924,.04)
  }
  for(const x of [-6,.3,6.86])canopy(m,x,-.1,5.51+r()*2.85,r)
}

function arcade(m:Module,pier:boolean){
  for(const x of [-6,-2,2,6]){
    for(const z of [-1.48,1.48]){
      m.box(steel,x,1.87,z,.175,3.33,.16)
      m.box(granite,x,.545,z,.45,.74,.43)
      m.box(ivory,x,3.04,z,1.51,.128,.143,0,0,x<0?.53:-.53)
    }
    m.box(ivory,x,3.52,0,.22,.19,4.69)
    m.box(light,x,3.39,0,.12,.091,2.09)
  }
  for(const side of [-1,1]){
    m.box(ivory,0,3.51,1.52*side,13.62,.23,.27)
    if(pier){
      m.box('#438d83',0,4.06,side*1.11,13.68,.175,2.42,side*.31)
      for(let j=-13;j<=13;j++)m.box('#296e69',j*.51,4.164,side*1.11,.058,.064,2.47,side*.31)
      m.box('#225950',0,3.699,side*2.273,13.91,.232,.146)
    }
  }
  if(!pier)for(let j=-19;j<=19;j++)m.box('#c29b6c',j*.357,3.8,0,.182,.289,4.22)
  for(const x of [-4,0,4])bench(m,x,-.57)
  if(pier){
    for(const side of [-1,1]){
      m.box(ivory,0,1.32,side<0?-1.58:-1.31,12,.08,.07)
      for(let i=-8;i<=8;i++)
        m.box('#52857d',i*.71,.767,side<0?-1.58:-1.31,.05,1.09,.068)
      // White perforated end screens beneath the roof trusses.
      m.box(ivory,side*6.22,3.58,0,.12,.13,3.78)
      for(let i=-4;i<=4;i++)
        m.box(ivory,side*6.22,3.92-Math.abs(i)*.061,i*.366,.1,.63-Math.abs(i)*.111,.055)
    }
  }
}

export function harbourGardens(parent:T.Group,art:Art){
  const paving=new T.MeshLambertMaterial({map:repeated(art.paving,4,3),color:'#d6cab7'})
  const sections=harbourSections.map(q=>{
    const m=new Module(),r=seeded(q.metres*11)
    if(q.kind==='wing'){
      m.box(paving,0,.012,5.1,33.16,.199,10.8)
      returnWing(m)
    }
    else if(q.kind==='border')lowWall(m,r)
    else{
      // Recess the apron below the existing footway. Extend it to the
      // curb paving to avoid a narrow strip of bare soil under the step.
      m.box(paving,0,.027,0,q.width,.349,q.depth)
      if(q.kind==='shade'||q.metres===772)
        m.box(paving,0,.013,0,q.width+.18,.263,10.7)
      if(q.kind==='trees'){
        bed(m,0,0,9.61,r,q.metres%2===0)
        const trunks=q.metres%3===0?[.34]:[-3.29,3.19]
        for(const x of trunks)canopy(m,x,0,4.65+2.24*r(),r)
      }else if(q.kind==='garden'){
        bed(m,-3.05,-.85,7.19,r,false)
        canopy(m,-5.35,-.74,5.24+r(),r)
        bed(m,4.77,-.85,4,r,true)
        bench(m,1.68,-.5)
        m.pipe(steel,5.81,2.55,-.81,.165,4.9)
        m.pipe(light,5.81,5.02,-.81,.334,.46)
      }else arcade(m,q.kind==='shade')
    }
    const body=m.finish(parent,'North shore · '+q.kind+' '+q.metres,q.x,q.z,q.yaw)
    return {q,body}
  })
  // Short independent loops on the pavement, never on the zebra crossings.
  const walks=sections.filter(({q})=>['garden','shade','terrace'].includes(q.kind)).map(({q,body},i)=>{
    const draw=actor(body,art,[1,2,0,3][i%4],1.63+.08*(i%3))
    const wait=q.kind==='shade'?actor(body,art,(i+1)%4,1.72):undefined
    return {q,body,draw,wait}
  })
  return (p:Point,yaw:number,time:number,dusk:number,sailing:boolean)=>{
    const s=Math.sin(yaw),c=Math.cos(yaw)
    for(const {q,body} of sections){
      const dx=q.x-p.x,dz=q.z-p.z
      body.visible=!sailing&&gap(p,q)<74&&(dx*s+dz*c<.5||Math.abs(dx*c-dz*s)>27)
    }
    for(const {q,body,draw,wait} of walks){
      if(!body.visible)continue
      if(dusk>.93){draw.hide();wait?.hide();continue}
      wait?.(q.metres%3?3.78:-.41,-.48,'right',0,false,.77,yaw-q.yaw,true)
      const t=(time+q.metres)%24,u=Math.min(1,Math.min(24-t,t)/9)
      draw(-5.6+11.2*u,.887,t>12?'left':'right',u*11.2,u<1,.214,yaw-q.yaw)
    }
  }
}
