import * as T from 'three'
import { type Art,Module,label,print,paint,seeded,shade } from './art'
import { actor } from './actor'
import { ausApproach,ausPublic } from './westWalkLayout'
import { gap,local } from './road'
import type { Game } from './journey'
import { roundel } from './railModels'

const rail='#a4b0ad',blue='#345168',ink='#1c3042',silver='#c4ccca',taupe='#937650'
const strip='!#fff8e0',amber='#d8b053',sides=[-1,1],pi=Math.PI
function terrazzo(){
  return new T.MeshLambertMaterial({map:paint(128,128,c=>{
    const rand=seeded(1306)
    c.fillStyle='#bcbab4';c.fillRect(0,0,128,128)
    for(let i=0;i<580;i++){
      c.fillStyle=i%2?'#dfdcd6':'#999893'
      c.fillRect(Math.floor(128*rand()),Math.floor(128*rand()),2,1)
    }
    c.fillStyle='#787d82'
    for(let x=0;x<128;x+=32){c.fillRect(x,0,1,128);c.fillRect(0,x,128,1)}
  })})
}
function machine(m:Module,x:number,v:number){
  m.box(rail,x,1.15,v,.94,2.31,.73)
  m.box(ink,x,1.41,v+.37,.853,1.32,.12)
  m.box('#516c77',x,.46,v+.412,.81,.72,.19)
  m.box('#151f25',x,.68,v+.52,.52,.215,.103)
  m.box('!#a4dcc9',x,1.513,v+.466,.676,.61,.028)
  for(let j=0;j<4;j++)m.box(j%2?blue:'#6799ae',x-.095,1.732-j*.114,v+.491,j===0?.416:.331,.055,.03)
  m.box(amber,x-.12,1.05,v+.473,.31,.125,.088)
  m.box(silver,x+.26,1.09,v+.467,.227,.24,.051)
  m.box('#345365',x,1.99,v+.44,.77,.06,.064)
  m.box('!#7bdeba',x,2.184,v+.385,.416,.067,.056)
}
export function ausConcourse(scene:T.Group,art:Art){
  const sLevel=new T.Group(),hall=new T.Group()
  scene.add(sLevel,hall)
  const paving=terrazzo()
  const sheen=shade(paint(32,64,c=>{
    for(let u=0;u<32;u++)for(let v=0;v<64;v++){
      const falloff=Math.max(0,1-((u-16)/16)**2-((v-32)/32)**2)
      c.fillStyle='rgba(255,247,216,'+falloff**2*(v===29||v===33?.37:.156)+')'
      c.fillRect(u,v,1,1)
    }
  }))
  const station=print(label('柯 士 甸','Austin','#f8f1d9','#385574',490))
  const toward=print(label('西九龍站　→','West Kowloon Station','#ffffff','#1e293e',588))
  const wayBack=print(label('←　出口 F','Exit F     Canton Road','#ffffff','#1e293e',436))
  const lift=print(label('升降機','Lift','#f9faf2','#192536',212))
  const code=print(label('C','','#f5f7ef','#3f627f',148))
  const emblem=roundel()
  const foyer=new Module(),start=ausApproach[0]
  const floor=new Module()
  floor.box(paving,0,-.108,2.7,7,.214,9.6)
  floor.panel(sheen,0,.013,2.67,6.51,6.615,-pi/2)
  for(const x of [-1.492,-1.33,-1.168])floor.box(amber,x,.022,1.46,.089,.035,3.96)
  for(const s of sides)for(let j=0;j<9;j++){
    foyer.box(j<2?rail:'#5a7587',s*3.437,.266+j*.496,3.19,.07,.48,7.45)
    if(j===7)foyer.box(strip,s*3.36,3.731,3.19,.12,.12,7.45)
  }
  const upper=floor.finish(sLevel,'Austin · landing',start.x,start.z)
  upper.position.y=start.y
  foyer.box(blue,0,2.42,6.1,7.48,4.88,.45)
  for(const sign of sides){
    foyer.box(silver,sign*3.62,2.27,3.19,.32,4.51,7.48)
    foyer.box(rail,-1.33+sign*1.32,1.87,5.1,.21,3.72,1.97)
    foyer.box(strip,sign*1.82,3.62,5.74,2.49,.103,.245)
    for(let i=0;i<10;i++)foyer.box(ink,1.26+sign*.9,.61,2.7+i*.32,.08,.91,.31)
  }
  foyer.box(ink,-1.33,1.6,5.75,2.53,3.35,.254)
  foyer.panel(lift,-1.33,3.42,5.52,2,.74,0,pi)
  foyer.panel(station,1.37,2.89,5.78,2.15,1.21,0,pi)
  for(let i=0;i<10;i++)foyer.box('#657486',1.26,.05+i*.081,2.7+i*.32,1.6,.14,.299)
  foyer.finish(sLevel,'Austin · lift vestibule',start.x,start.z).position.y=start.y
  // The display is a sectional cut through a basement, with a lower
  // plinth carrying the floor across the polygon joins.
  for(const [parent,x,z,y] of [[sLevel,start.x,start.z,-8.1],[hall,-256,48,-8.1]] as const){
    const bed=new Module()
    bed.box('#232d39',0,-.62,0,210,.55,164)
    bed.finish(parent,'Austin · section',x,z).position.y=y
  }
  const paths=ausPublic.slice(1).map((to,i)=>{
    const from=ausPublic[i],l=gap(to,from),yaw=Math.atan2(from.z-to.z,to.x-from.x)

    const m=new Module(),wall=new Module()
    const n=Math.ceil(l/3.3),w=l/n,depth=i<3||i>4?3.25:5.61
    for(let j=0;j<n;j++){
      const x=w*(j+.5)
      for(const d of sides){
        const z=depth*.5*d
        m.box(paving,x,-.124+i*.001,z,w+.014,.237,depth+.033)
        m.box('#666c6a',x,.006,(depth-.43)*d,w,.021,.13)
        if(d<0)m.panel(sheen,x,.032,0,w*1.32,depth*1.995,-pi/2)
        if(d<0)wall.box(ink,x,4.94,(depth-.41)*d,w+.013,.18,.61)
        if(d<0)wall.box(strip,x,4.827,(depth-.54)*d,w*.79,.05,.21)
      }
      for(const v of [-.16,0,.16])m.box(amber,x,.014,v,w-.022,.023,.069)
      if(l>2&&i!==6&&!(i===5&&j===n-1)){
        const q=-depth
        wall.box('#526e83',x,2.24,q-.22,w+.016,4.54,.44)
        for(let b=0;b<8;b++)wall.box(b<2?'#758c92':b%2?'#39566f':'#405e74',x,.27+b*.533,q+.004,w-.042,.52,.061)
        wall.box(ink,x,.164,q+.07,w+.033,.31,.145)
        wall.box(rail,x,1.054,q+.099,w,.081,.124)
        wall.box(silver,x,4.42,q+.169,w+.015,.448,.496)
        wall.box('#233c51',x,4.91,q-.77,w+.01,.95,1.64)
        wall.box('#d8d3c3',x,5.41,q-.13,w+.02,.091,2.96)
        if(j%4===1&&i>=3&&i<=4){
          for(const d of sides)machine(wall,x+d*.61,q+.51)
        }else if(j%4===0&&j!==Math.floor(n/2)){
          wall.panel(station,x,2.38,q+.069,Math.min(3.03,w),1.287)
        }else if(j%4===3&&j!==Math.floor(n/2)){
          wall.panel(emblem,x,2.31,q+.066,1.23,1.23)
        }
        if(depth>5&&j%3===1){
          m.pipe(rail,x,2.3,-3.39,.84,4.61)
          for(const y of [.19,.41,3.84,4.19])m.pipe(y<1?ink:taupe,x,y,-3.39,.858,.12)
          m.pipe(silver,x,4.4,-3.39,1.11,.35)
        }
      }
      if(j===Math.floor(n/2)&&l>9){
        const z=-depth+1.09
        wall.box(ink,x,3.59,z,5.45,1.2,.159)
        wall.panel(toward,x+.43,3.59,z+.084,4.49,1.111)
        wall.panel(code,x-2.25,3.59,z+.084,.824,.968)
      }
    }
    for(const d of [0,l])m.box(paving,d,-.108+i*.001,0,4.42,.206,depth*1.61)
    // Reveal the deeper line of panels through the two widening joints.
    if(i===2||i===3||i===4||i===7){
      const x=i===7?l:0
      wall.box(blue,x,2.38,-depth-2.81,8.35,4.75,2.5)
      wall.box(silver,x,4.79,-depth-2.78,8.5,.243,3.01)
      for(const s of sides){
        wall.box(ink,x+s*1.47,2.31,-depth-1.55,.17,4.62,.16)
        wall.box(strip,x+s*1.72,3.91,-depth-1.55,2.05,.14,.21)
      }
    }
    if(i===0)wall.panel(wayBack,l*.5,3.31,-depth+.22,3.76,1.16)
    m.finish(hall,'Austin · concourse '+i,from.x,from.z,yaw).position.y=from.y
    const back=wall.finish(hall,'Austin · tiles '+i,from.x,from.z,yaw)
    back.position.y=from.y
    return {from,to,l,yaw,back}
  })
  const daily=Array.from({length:15},(_,i)=>({draw:actor(hall,art,i%4,1.56+.029*(i%6)),i}))
  return(g:Game,angle:number)=>{
    const {p}=g
    sLevel.visible=p.y> -6.1
    upper.visible=p.y>=start.y-.01
    hall.visible=!sLevel.visible
    if(!hall.visible)return 0
    for(const path of paths){
      const {from,to,back}=path
      const near=Math.min(gap(p,from),gap(p,to))
      back.visible=near<57&&Math.cos(angle-back.rotation.y)>-.12
    }
    let active=0
    for(const {draw,i} of daily){
      const {from,l,yaw}=paths[i%5===1?7:i%5===2?5:4]
      const turn=(g.time*(1.01+.07*(i%4))+i*8.72)%(l*2)
      const s=Math.min(turn,l*2-turn),outside=turn<l
      const q=local({...from,yaw},s,(outside?1:-1)*(1.16+(i%3)*.34))
      if(i>7&&(g.hour<7||g.hour>=21)||gap(q,p)>46||gap(q,p)<.99){draw.hide();continue}
      draw(q.x,q.z,outside===(Math.cos(yaw-angle)>0)?'right':'left',turn,true,from.y,angle)
      active++
    }
    return active
  }
}
