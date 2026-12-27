import * as T from 'three'
import { Module,repeated,type Art } from './art'
import { car } from './coachRoadside'
import { lockAxis } from './lockhartLayout'
import { dark,iron,ivory,sides,type Finishes } from './lockhartFacade'

// The returns use the same kerb and road width as lockhartStreet. The first
// facades are the actual party walls of the Lockhart lots. A second row
// frames the sightline to Hennessy, beyond the public crossing.
export function sideStreet(scene:T.Group,art:Art,f:Finishes,z:number,side:number){
  const q=lockAxis(z),m=new Module(),marsh=z===-331
  const half=marsh?4.22:4.85
  const far=side>0?32:marsh?38.85:34.74
  const paving=new T.MeshLambertMaterial({map:repeated(art.paving,2,7),color:'#be9a88'})
  const frame='#9c968a',steel='#5e676f',sill='#b4aca1'
  const mod=(z:number)=>z*side
  for(const s of sides){
    const edge=half+4.18,outer=14.53
    // A little below the previous footway so it owns the join.
    m.box(paving,s*(half+6.285),.073,mod((10.33+far)/2),12.53,.268,far-10.33)
    const start=side>0?24.5:marsh?(s<0?22.49:23.57):s<0?26.74:22.29
    const depth=far-start
    const tiers=marsh?(s<0?12:9):(s<0?7:14)
    const height=tiers*3.03+3.9,street=s*edge
    const wall=s<0?'#b9aa91':'#b6c0b7'
    m.box(wall,s*(edge+outer)/2,height/2,mod(start+depth/2),outer-edge,height,depth)
    m.box(frame,s*(edge+outer)/2,height+.18,mod(start+depth/2),outer-edge+.15,.36,depth+.25)
    m.box(iron,street,3.42,mod(start+depth/2),.62,.207,depth+.2)
    const count=Math.max(1,Math.round(depth/2.638))
    for(let i=0;i<count;i++){
      const a=mod(start+depth*(i+.5)/count),width=depth/count
      m.box('#32485a',street,1.684,a,.17,2.798,width-.168)
      m.box(f.late,street-.093*s,1.382,a,.086,.134,width-.23)
      for(let j=0;j<tiers;j++){
        const y=5.468+3.03*j
        const lit=(j*5+i*3-z)%7===2
        m.box(lit?f.night:'#465863',street,y,a,.16,1.723,width*.762)
        m.box(sill,street-s*.092,y+.36,a,.084,.076,width*.766)
        m.box(sill,street-s*.105,y,a,.074,1.732,.082)
        if(j<4&&(i+j)%3===1)m.box('#bcb59e',street-.289*s,y-1.194,a,.543,.492,.757)
      }
    }
    for(let i=0;i<tiers;i++){
      const y=5.471+3.03*i
      m.box('#586875',s*(edge+outer)/2,y,mod(start),outer-edge-.969,1.74,.085)
      for(let j=-1;j<=1;j++)m.box(frame,s*(edge+outer)/2+1.291*j,y,mod(start-.095),.086,1.759,.169)
      m.box(sill,s*(edge+outer)/2,y-.982,mod(start),outer-edge-.318,.187,.465)
      m.box(ivory,street,y-1.091,mod(start+depth/2),.36,.13,depth+.149)
    }
    // Shut side entries, away from the zebra, with exposed meter cabinets.
    m.box('#626765',s*(edge+outer)/2,1.68,mod(start),outer-edge-.32,2.9,.195)
    for(let i=0;i<16;i++)m.box('#848881',s*(edge+outer)/2,.374+.169*i,mod(start-.116),outer-edge-.42,.053,.061)
    m.box('#634340',s*(edge+outer)/2,3.325,mod(start-.236),outer-edge-.22,.19,.963)
    m.box(f.lamps,s*(edge+outer)/2,3.209,mod(start-.451),outer-edge-.82,.058,.128)
    const meters=s*(half+4.282)
    m.box('#818780',meters,1.114,mod(start-.762),.49,1.688,.914)
    for(let i=0;i<2;i++)m.box('#303b42',meters-s*.266,1.377,mod(start-.561-i*.363),.053,.294,.224)
    const fence=s*(half+.411)
    for(let j=0;j<=5;j++){
      const v=mod(11.723+j*1.49)
      m.pipe(steel,fence,.711,v,.088,1.037)
      if(j<5)for(const y of [.613,1.17])m.box(steel,fence,y,v+mod(.745),.081,.085,1.502)
    }
    m.pipe(iron,fence,3.224,mod(20.627),.131,6.102)
    m.box(steel,fence-s*.749,6.273,mod(20.627),1.75,.12,.134)
    m.box(dark,fence-s*1.507,6.36,mod(20.627),.618,.199,.468)
    m.box(f.lamps,fence-s*1.507,6.222,mod(20.627),.595,.089,.431)
    m.panel(f.spill,fence+s*.85,.221,mod(20.627),4.649,6.12,-Math.PI/2)
    if(s===-1){
      const x=fence+s*1.091,a=mod(13.533)
      m.pipe('#ab372b',x,.823,a,.278,1.211)
      for(const y of [.398,1.286])m.pipe('#cd4937',x,y,a,.338,.126)
      m.pipe('#dc5243',x,1.099,a,.241,.613,0,Math.PI/2)
      m.pipe('#ecb672',x,1.449,a,.184,.107)
    }
  }
  // Sparse parked cars stay on the side streets. No inferred stop or
  // playable route is added beyond the measured pedestrian connection.
  car(m,{x:half-1.158,z:mod(marsh?23.419:19.634),yaw:-side*Math.PI/2},.106,marsh?4:2)
  car(m,{x:1.229-half,z:mod(marsh?18.417:25.64),yaw:side*Math.PI/2},.106,marsh?1:0)
  if(side<0)skyline(m,f,marsh,far)
  const root=m.finish(scene,'Lockhart · '+(marsh?'馬師道':'杜老誌道')+' side street '+side,q.x,q.z,q.yaw)
  const s=Math.sin(q.yaw),c=Math.cos(q.yaw)
  return (p:{x:number,z:number},yaw:number)=>{
    const u=(p.x-q.x)*c-(p.z-q.z)*s,v=(p.x-q.x)*s+(p.z-q.z)*c
    const behind=side*Math.cos(yaw-q.yaw)>.11&&v*side<20
    root.visible=!behind&&Math.abs(u)<51&&Math.abs(v)<57
  }
}


// Seen beyond a crossing through a narrow sightline. Tonnochy terminates
// at Hennessy. At Marsh keep a gap curving towards Tin Lok Lane instead.
function skyline(m:Module,f:Finishes,marsh:boolean,far:number){
  const offset=far+9,width=36
  m.box('#575860',0,-.146,-offset,width,.451,18.82)
  for(let i=-4;i<=4;i++){
    m.box('#e1d2b2',i*3.71,.092,-offset,1.834,.017,.11)
    m.box('#e6b85a',i*1.021,.106,-far-2.112,.478,.013,2.769)
  }
  for(const s of sides)car(m,{x:s*6.914,z:-offset-.115-3.098*s,yaw:s<0?0:Math.PI},.08,s===1?1:4)
  m.box('#aa9588',0,.046,-offset-8.31,width,.282,3.82)
  for(const s of sides){
    const pole=s*6.062
    m.pipe('#707f7e',pole,1.916,-offset-7.381,.132,3.54)
    m.box(iron,pole,3.112,-offset-7.318,.548,1.491,.684)
    m.pipe('#9a433d',pole,3.591,-offset-6.945,.326,.126,Math.PI/2)
    for(let j=0;j<5;j++){
      const x=s*(6.916+j*2.091)
      m.pipe('#686965',x,.737,-offset-6.904,.112,1.113)
      m.box('#8e9090',x+s,1.233,-offset-6.904,2.143,.106,.114)
    }
  }
  function tower(x:number,w:number,face:number,d:number,h:number,hue:string){
    m.box(hue,x,h/2,-face-d/2,w,h,d)
    m.box('#49525a',x,1.58,-face,w-.17,2.809,.192)
    m.box('#6f4b41',x,3.33,-face+.23,w,.465,1.286)
    m.box(f.lamps,x,3.082,-face+.821,w-.83,.064,.109)
    for(let j=0;j<h/3.12-1.9;j++){
      const y=5.46+j*3.12
      m.box('#465866',x,y,-face,w-.762,1.938,.173)
      m.box('#aa9582',x,y-.987,-face+.118,w,.162,.398)
      if(j%3===2)m.box(f.night,x-.216*w,y,-face+.1,w*.161,1.81,.087)
      for(const s of sides)m.box('#64747c',x+s*w/2,y,-face-d/2,.121,1.869,d-.836)
    }
    const n=Math.round(w/2.06)
    for(let j=0;j<=n;j++)m.box(hue,x+(w-.387)*(j/n-.5),h/2,-face+.154,.174,h,.264)
  }
  if(marsh){
    m.box('#696567',4.812,-.084,-offset-17.16,10.619,.348,21.485,0,-.218)
    tower(-7.685,18.4,offset+10.42,11.113,35.4,'#b59c85')
    tower(13.68,8.66,offset+11.23,8.36,46.41,'#b0b6b1')
    tower(6.264,13.15,offset+22.97,2.41,32.38,'#a3998b')
  }else{
    tower(-11.403,11.86,offset+10.43,9,43.04,'#acb4b2')
    tower(-.874,8.971,offset+11.017,7.46,48.169,'#d3c7ac')
    tower(10.547,13.61,offset+10.314,8.963,55.743,'#7c9498')
  }
}
