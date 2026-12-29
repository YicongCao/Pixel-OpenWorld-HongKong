import * as T from 'three'
import { Module,seeded,print,label,repeated,type Art } from './art'
import {roundel} from './railModels'
import {districtPoint,heading} from './sspLayout'

const warm='!#ffe4a7',light='!#fbf9de',white='#efeacf',zinc='#858a88',steel='#515363'
const iron='#323744',sides=[-1,1],pi=Math.PI
const hues=['#b9513e','#27746d','#d38c39','#ab3d35','#215b77','#4b7850']
const cladding=['#d4b6a1','#c3c0ad','#c5b8ac','#b1c2bf','#c8ad8b','#809ea5','#cca584','#b99075']

// Apliu Street is a pedestrian link. Model only the mouths at Pei Ho and
// Kweilin streets: the exit sign and green wing wall are separately placed.
function subway(scene:T.Group){
  const shrub=new T.IcosahedronGeometry(.5),logo=roundel(),name=print(label('深水埗站  Sham Shui Po Station','','#fffbe8','#30303d',1152))
  for(const [u,ref] of [[296.8,'A2'],[349.58,'C2']] as const){
    const m=new Module(),p=districtPoint(u,17.74)
    const roof='#a7a99e',green='#238068',cream='#d4c9b6'
    m.box('#20232b',0,1.58,-2.85,3.67,3.03,2.73)
    for(let i=0;i<5;i++){
      m.box('#99948c',0,.177-i*.009,-.8-i*.148,3.34,.119,.161)
      m.box('#4a4946',0,.24-i*.009,-.736-i*.148,3.33,.01,.025)
    }
    for(const s of sides){
      m.box(cream,s*1.976,1.04,-3.27,.407,1.914,5.119)
      m.box(green,s*1.994,2.25,-2.173,.448,2.12,3.357)
      m.box(green,s*1.994,1.55,-4.651,.45,2.1,1.879,.642)
      m.box('#706863',s*1.605,.89,-1.26,.072,.081,1.314,-.16)
      m.pipe(roof,s*1.977,1.927,-.707,.702,3.437)
      for(let j=0;j<12;j++)m.box('#606367',s*1.97,1.31+j*.099,-.369,.292,.025,.047)
      m.box(cream,s*2.641,.53,-1.264,.609,.773,1.608)
      for(let j=0;j<8;j++){
        m.add(shrub,j%2?'#40734a':'#729851',s*2.66,.97,-1.937+.197*j,.763,.417,.443)
      }
    }
    m.box(steel,0,3.533,-1.41,5.969,.193,4.774)
    m.box(roof,0,3.679,-1.41,6.023,.248,4.807)
    m.box(white,0,3.799,-1.41,6.029,.069,4.848)
    for(let i=-2;i<=2;i++)m.box(light,i*1.102,3.418,.292,.362,.04,.128)
    m.box('#272b36',0,2.877,.831,3.65,.663,.312)
    m.panel(name,-.261,2.877,.997,2.957,.435)
    m.panel(print(label(ref,'',white,'#365584',158)),1.485,2.877,.996,.516,.426)
    m.box(cream,-2.112,2.971,.824,.866,.876,.18)
    m.panel(logo,-2.112,2.971,.928,.792,.792)
    m.finish(scene,'SSP · gate '+ref,p.x,p.z,heading)
  }
}

// Shutter bays, concave windows, exposed downpipes, cooling units and
// individual laundry poles let the two sides read as different buildings.
export function sspFront(scene:T.Group,art:Art){
  const random=seeded(80417)
  const tile=new T.MeshLambertMaterial({map:repeated(art.mosaic,4.1,6.31),color:'#d7bdb0'})
  let seq=0
  function row(a:number,b:number,v:number,side:number,cant=true,market=false,n=7,depth=8.3){
    const count=Math.max(1,Math.round((b-a)/(market?8.15:12.7)))
    const width=(b-a)/count
    for(let i=0;i<count;i++){
      const k=++seq,u=a+(i+.5)*width
      const m=new Module(),face=cladding[(k*5+Math.floor(random()*4))%cladding.length]
      const accent=hues[(k*3+i)%hues.length],w=width-.124,bays=market?3:4
      const storeys=n+Math.floor(random()*4),h=storeys*2.714
      const yaw=(cant?heading:0)+(side>0?pi:0),p=cant?districtPoint(u,v):{x:-u,z:v}
      m.box(k%8?face:tile,0,h/2+3.963,-depth/2,w,h,depth)
      m.box(iron,0,2.135,-depth/2-1.12,w,4.07,depth-2.03)
      m.box('#605341',0,3.735,-.362,w,.521,1.011)
      for(let j=0;j<storeys;j++){
        const y=5.32+j*2.714
        const deck=market||k%3===1
        const dz=deck?.559:.109
        m.box(j%2?face:'#c4b49e',0,y-1.218,.19,w,.236,dz+.442)
        for(let f=0;f<bays;f++){
          const x=(f-(bays-1)*.5)*w/bays,r=w/bays-.383
          const pane=['#617785','#3c5262','#344054','#75828d','#4b5d66',warm][Math.floor(random()*5.33)]
          m.box(white,x,y,dz*.5,r,1.745,dz+.037)
          m.box(pane,x,y,dz+.034,r-.098,1.64,.053)
          m.box(zinc,x,y+.108,dz+.079,.056,1.623,.044)
          m.box(zinc,x,y+.37,dz+.083,r,.049,.041)
          if(random()>.571){
            m.box('#afa893',x+.259,y-.86,dz+.242,.817,.455,.593)
            m.box('#4d555a',x+.259,y-.86,dz+.549,.643,.332,.034)
            for(let j=0;j<3;j++)m.box('#9e998d',x+.259,y-.965+.11*j,dz+.567,.646,.026,.017)
          }else if(deck&&random()>.59){
            m.box(steel,x,y+.32,dz+.619,r,.056,.053)
            for(const s of sides){
              m.box(steel,x+s*r*.42,y+.32,dz+.331,.045,.049,.692)
              m.box(s===1?accent:white,x+s*.34,y-.071,dz+.625,.598,.751,.064,0,0,s*.078)
            }
          }
        }
      }
      for(const s of sides){
        m.pipe('#918475',s*(w/2-.165),h*.5+4,.147,.157,h)
        m.box(white,s*(w/2-.298),2.232,-.279,.441,4.011,.468)
        m.box('#6f6457',s*(w/2-.298),.697,-.279,.467,1.023,.483)
      }
      // No invented brand names. Shelves, power strips and parcels remain
      // distinct from the removable street stalls.
      const shutter=k%5===0
      if(shutter){
        for(let j=0;j<18;j++)m.box(j%2?steel:'#595d66',0,.334+.172*j,-.733,w-.82,.163,.159)
      }else{
        m.box(k%3?warm:light,0,3.006,-1.02,w-.58,.087,.19)
        for(let j=0;j<3;j++){
          const y=.469+.672*j
          m.box('#7f6851',0,y,-1.421,w-.961,.13,.962)
          for(let l=0;l<9;l++){
            const x=(l-4)*(w-.984)/9
            m.box([white,'#9a7259',accent,'#55616b','#a99062'][(l+j+k)%5],x,y+.307,-1.483,(w-1.298)/9,.418+random()*.191,.837)
            m.box(white,x,y+.281,-1.06,(w-1.23)/31,.059,.041)
          }
        }
      }
      m.box('#857668',0,3.516,.212,w,.137,1.808,.162)
      for(let l=0;l<15;l++){
        const x=(l-7)*w/15
        m.box(l%2&&k%3?white:accent,x,3.504,.542,w/15,.072,1.36,.158)
        m.box(l%2&&k%3?white:accent,x,3.286,1.194,w/15,.224,.068)
      }
      m.box('#ae9d86',0,h+4.161,0,w,.466,.709)
      if(k%2)m.box(zinc,1,h+4.622,-3.013,3.239,1.773,3.642)
      m.finish(scene,'SSP · frontage '+k,p.x,p.z,yaw)
    }
  }
  row(1248.33,1292,-167.34,1,false)
  row(1298.78,1344.36,-167.34,1,false)
  row(1262.58,1347.4,-188.02,-1,false)
  row(15,233.2,-13.71,-1,true,false,9)
  row(252,361,-13.71,-1,true,false,8)
  for(const [a,b] of [[20,43.7],[50.31,99.25],[105.88,143.7],[152,188.86],[195.6,233.2]])
    row(a,b,4.637,1)
  for(const [a,b] of [[253,292.93],[301.89,345.78],[355.08,375]])
    row(a,b,16.47,-1,true,true,5,10.91)
  row(255,360,29.28,1,true,true,6)
  subway(scene)
}
