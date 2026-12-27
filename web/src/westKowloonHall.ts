import * as T from 'three'
import { Module, shade, type Art } from './art'
import type { Game } from './journey'
import { actor } from './actor'
import { wekHall, wekLift } from './westWalkLayout.ts'
import { beam, bridgeV, deck, floorGroup, guide, hallV, ink, iron, pi, sides, silver, surfaces, white,
  type Pt, type Surface } from './westHallKit'
import { lift, coveredBridge } from './westHallBridge'

const base=wekLift[0].y,top=wekLift[1].y
const brown='#854e3b'
const orb=new T.IcosahedronGeometry(.5,1)
const root=wekHall[0].z

function tubePath(points:Pt[],radius:number) {
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  return new T.TubeGeometry(curve,12,radius,12,false)
}
const stem=tubePath([[0,0,0],[.05,1.2,0],[.42,3.6,-.05],[1.2,5.7,-.33],[2.89,8.52,-.94],[4.86,12.93,-2.66]],.506)
const fork=tubePath([[.63,4.22,-.08],[.42,5.77,-.21],[-.47,7.53,-.41],[-3.67,12.8,-1.34]],.397)
const spur=tubePath([[1.04,5.35,-.27],[1.11,6.52,-1.61],[.93,8.05,-3.95],[.27,10.7,-6.15]],.312)

// The white Y-shaped supports sit back from the strip of public circulation.
// The crown joins the rear half of the vaulted span. The near half is open
// to the side camera rather than becoming a ceiling across the player.
function vault(m:Module,f:Surface) {
  for(let k=0;k<5;k++){
    const u=104.4+k*12.96,v=hallV(u)-5.96
    m.pipe(silver,u,.11,v,1.13,.22)
    for(const piece of [stem,fork,spur])m.add(piece,white,u,.17,v,1,.775,1,0,.16)
  }
  function rib(u:number,t:number):Pt{
    const a=.12+1.869*t
    return [u,4.88+5.38*Math.sin(a),hallV(u)-17.1+15.27*(1-Math.cos(a))]
  }
  for(let i=0;i<=20;i++){
    const u=97.7+i*3.2
    for(let j=0;j<8;j++){
      const a=rib(u,j/8),b=rib(u,(j+1)/8)
      beam(m,white,a,b,.236,.334)
      if(i===20)continue
      const d=rib(u+3.2,j/8)
      beam(m,j%3===1?f.light:silver,a,d,.101,.124)
      const v=hallV(u+1.6)-hallV(u)
      beam(m,i%4===1?f.sky:'#b5c4ca',[u+1.6,a[1]+.18,a[2]+v-.16],[u+1.6,b[1]+.18,b[2]+v-.16],3.36,.079)
      if(j===7){
        beam(m,white,[u,b[1]+.2,b[2]],[u+3.2,b[1]+.2,b[2]+v*2],.14,.198)
        for(let k=0;k<6;k++){
          const t=(k+.5)/6,z=a[2]+t*(b[2]-a[2])-.13,y=a[1]+t*(b[1]-a[1])+.247
          beam(m,i%4===1?white:'#6f808a',[u,y,z],[u+3.2,y,z+v*2],.076,.058)
        }
      }
    }
  }
  // Concave public gallery, its narrow glass sill and perforated ventilation
  // band run above the shutters, with skylight visible through the grid.
  for(let i=0;i<16;i++){
    const u=98+i*4,a=hallV(u)-13.74,b=hallV(u+4)-13.74
    const run=(y:number,w:number,h:number,c:string|T.Material,offset=0)=>
      beam(m,c,[u,y,a+offset],[u+4,y,b+offset],w,h)
    run(2.08,.35,4.17,i<8?'#6a8286':'#707983')
    run(4.22,2.78,.54,white,.61)
    run(3.918,.082,.063,f.light,1.91)
    run(4.97,.064,1.17,f.glazing,1.89)
    run(5.55,.099,.078,silver,1.91)
    run(7.86,.147,6.94,i%3?f.sky:f.silverSky,-3.82)
    for(let j=0;j<4;j++)run(4.81+j*1.06,.098,.078,iron,-3.64)
    m.box(white,u,6.58,a-3.61,.223,6.35,.251)
    m.box(silver,u,5.03,a+1.93,.086,1.07,.078)
    if(i%2===0)m.pipe('#98a8af',u,2.14,a+1.26,.664,4.32)
    for(let j=0;j<4;j++){
      const v=a+(b-a)*(.125+j*.25)
      m.pipe('#6d828a',u+.5+j,4.17,v+2.009,.194,.074,pi/2)
    }
    if(i>=11){
      // B1-7 was listed as temporarily closed. Leave the shutters down.
      for(let j=0;j<14;j++)run(.33+j*.217,.104,.175,'#a4adb0',.23)
      run(3.59,.11,.56,ink,.23)
    }else if(i<6){
      run(2.12,.086,2.89,i%2?'#688471':'#526654',.24)
      for(let j=0;j<23;j++)m.add(orb,j%3?'#52815e':'#829956',u+.28+j%7*.553,.85+(j%5)*.62,
        a+.36+(b-a)*(j%7)/7,.95,.94,.56)
    }else{
      run(2.25,.11,2.88,'#2e4854',.27)
      run(2.61,.168,.649,'#d5b177',.37)
      for(let j=0;j<4;j++)m.box(silver,u+.51+j,1.82,a+.41+j*(b-a)*.25,.078,3.51,.142)
    }
  }
}

function waiting(m:Module,u:number,v:number,columns:number) {
  const width=columns*.71
  m.box(iron,u,.326,v,width,.109,.099)
  for(const s of sides){
    m.box(iron,u+s*(width/2-.32),.19,v,.098,.34,.46)
    m.box(silver,u+s*(width/2-.32),.056,v,.157,.082,.64)
  }
  for(let k=0;k<columns;k++){
    const x=u+(k+.5)*.71-width/2
    m.box(brown,x,.476,v,.657,.109,.487,-.061)
    m.box(brown,x,.801,v-.273,.649,.683,.081,-.174)
    m.box('#926453',x,1.14,v-.333,.577,.089,.071)
    if(k%2===0){
      m.box(silver,x-.327,.547,v,.047,.356,.064)
      m.box(silver,x-.327,.726,v,.047,.056,.462)
    }
  }
}

function lamp(m:Module,f:Surface,u:number,v:number){
  m.pipe(iron,u,1.55,v,.233,3.1)
  m.pipe(silver,u,1.59,v+.01,.193,3.15)
  for(const y of [.16,2.85,3.17])m.pipe(silver,u,y,v,.441,.104)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    m.box('#9caab0',u+.207*Math.sin(a),3.01,v+.206*Math.cos(a),.176,.264,.106,.37,a)
  }
  m.pipe(f.light,u,3.88,v,.262,1.44)
  m.panel(f.gleam,u,3.88,v+.14,1.1,2.42)
  m.panel(f.gleam,u,.028,v+.95,.64,2.76,-pi/2)
}

const benchRows=[108,122,135,148]
function hall(parent:T.Group,f:Surface,art:Art){
  const m=new Module(),contact=shade(art.contact)
  const shape=[
    [root-1.3,-3.25,3.25],[root+2,-3.25,3.25],[98,-17,8],[106,-17,8],
    [124,-17,8],[152,-17,8],[164.1,-21,13],[170.36,-16,19],[182,-5,29],
  ]
  deck(m,f.terrazzo,shape.map(([u,a,b])=>[u,hallV(u)+a,hallV(u)+b]),-.013)
  // The planted edge turns into the entry passage. Return the stone fascia
  // at the camera cut so the concourse never reads as a floating island.
  deck(m,f.slate,[[67,237,320],[207,237,320]],-1.84)
  for(let i=1;i<shape.length;i++){
    const [a,,x]=shape[i-1],[b,,z]=shape[i]
    beam(m,'#908984',[a,-.919,hallV(a)+x],[b,-.919,hallV(b)+z],.23,1.79)
  }
  // Austin Station's connecting passage widens onto the unpaid concourse.
  const v0=hallV(root)
  m.box('#b4b9b9',root+3,2.24,v0-4.21,8.26,4.62,.46,0,.19)
  m.box(white,root+3,4.55,v0-3.39,8.49,.341,2.13,0,.19)
  m.box(iron,root+3,.21,v0-3.93,8.26,.16,.221,0,.19)
  guide(m,root+3.69,3.16,v0-3.13,'A',4.63)
  for(const x of [root+1.34,root+6.04])m.pipe('#bac4ca',x,3.96,v0-3.18,.045,1.33)
  for(let k=0;k<4;k++)m.box(silver,root+1.59+k*1.55,2.11,v0-3.79-.297*k,.054,4.1,.113)
  beam(m,'#9baba9',[95.37,2.271,284.63],[98,2.271,hallV(98)-13.74],.231,4.7)
  beam(m,white,[95.37,4.55,284.63],[98.85,4.55,hallV(98)-13.74],1.87,.314)
  m.box('#6b7d82',92.9,6.06,273.17,15.69,13,.311)
  m.box('#748993',89.61,5.984,284.17,13.49,3.16,.39,0,.19)
  for(let j=0;j<4;j++){
    const x=162+j*4.79
    m.box('#6d7983',x+2.395,2.187,249.36,4.82,4.43,.41)
    m.box(ink,x+2.395,2.01,249.67,4.3,3.67,.13)
    for(const s of sides){
      m.box(f.silverSky,x+2.395+s*1.027,1.939,249.78,1.969,3.35,.112)
      m.box(white,x+2.395+s*1.027,1.194,249.84,2.034,.134,.091)
    }
    m.pipe(silver,x,2.2,250.57,.66,4.48)
  }
  beam(m,'#70848b',[161.89,2.08,hallV(162)-13.74],[162,2.08,249.36],.43,4.17)
  m.box(white,171.6,4.48,250.87,19.52,.536,4.59)
  m.box(f.light,171.6,4.22,252.93,19.43,.11,.119)
  m.box('#7c8a95',180.16,3.29,264.71,.418,6.84,31.1)
  for(let j=0;j<7;j++)m.pipe(silver,179.95,3.511,250.82+j*4.15,.448,7.16)
  vault(m,f)
  for(let i=1;i<wekHall.length;i++){
    const a=wekHall[i-1],b=wekHall[i]
    const stop=i===wekHall.length-1?.724:1
    for(let k=-1;k<=1;k++){
      const z=.78+.071*k
      beam(m,iron,[a.z,.015,-a.x+z],[a.z+(b.z-a.z)*stop,.015,-a.x-(b.x-a.x)*stop+z],.047,.019)
    }
    if(i>=wekHall.length-1)continue
    for(const side of sides)beam(m,'#8d827c',[a.z,.003,-a.x+side*2.67],[b.z,.003,-b.x+side*2.67],.055,.01)
  }
  for(const [i,u] of benchRows.entries()){
    const v=hallV(u)
    for(const [dx,k] of [[.45,-4.1],[2.36,-8.5]]){
      waiting(m,u+dx,v+k,6)
      m.panel(contact,u+dx,.031,v+k,5.94,1.67,-pi/2)
    }
    lamp(m,f,u+4.7,v-4.09)
    if(i%2===1)waiting(m,u-4.96,v+4.95,4)
  }
  for(let i=0;i<18;i++){
    const u=99.58+3.38*i,v=hallV(u)
    m.panel(f.sun,u,.012,v-.81,1.39,13.54,-pi/2,-.387)
    m.panel(f.gleam,u,.017,v-1.81,2.73,8.61,-pi/2,.19)
  }
  // Glass balustrade and return upstand at the edge of the central void.
  for(let i=0;i<23;i++){
    const a=98+i*2.55,b=a+2.55,u=hallV(a)+6.24,v=hallV(b)+6.24
    beam(m,f.glazing,[a,.57,u],[b,.57,v],.049,1.065)
    for(const y of [.11,1.13])beam(m,silver,[a,y,u],[b,y,v],.098,.073)
    m.box(iron,a,.59,u,.065,1.07,.059)
  }
  guide(m,160.91,3.19,hallV(160.91)-4.79,'M',5.51)
  for(const s of sides)m.pipe(iron,160.91+s*2.41,1.81,hallV(160.91)-4.79,.096,3.53)
  for(let j=0;j<4;j++){
    const x=benchRows[j]+.29,z=hallV(benchRows[j])-3.68
    for(const s of sides){
      m.box('#42404c',x,.481,z+s*.09,.424,.166,.149)
      m.box('#393745',x+.189,.283,z+s*.09,.136,.456,.133,0,0,.12)
      m.box('#26232c',x+.272,.074,z+s*.09,.244,.134,.143)
    }
  }
  m.finish(parent,'WEK · ticketing concourse')
}

function travellers(parent:T.Group,art:Art,up:boolean) {
  const colors=['#81503d','#265975','#986a2e','#357464']
  const cast=Array.from({length:up?5:10},(_,i)=>{
    const person=actor(parent,art,[1,3,2,0,3,2,1,0,2,3][i],1.58+.073*(i%4),0)
    person.mesh.name='WEK · traveller'
    const kit=new Module()
    kit.box(colors[i%4],0,.394,0,.44,.618,.283)
    kit.box('#dba349',0,.38,0,.451,.054,.289)
    for(const s of sides){
      kit.box(silver,s*.077,.864,0,.026,.442,.028)
      kit.pipe(ink,s*.155,.069,0,.126,.153,pi/2)
    }
    kit.box(ink,0,1.095,0,.221,.055,.044)
    const bag=kit.finish(parent,'WEK · luggage')
    return {person,bag}
  })
  return (g:Game,yaw:number)=>{
    let count=0
    for(const [i,{person,bag}] of cast.entries()){
      const seated=!up&&i<4,travelator=up&&i<2
      const len=travelator?23.9:up?25.1:54.5
      const cycle=len+4,t=(g.time*(travelator?.76:1.17)+i*(up?11.97:9.67))%cycle
      const dir=travelator||i%2===0?1:-1,pass=dir>0?t:len-t
      const x=seated?benchRows[i]+.09:travelator?181.46+pass:(up?179.28:99.81)+pass
      const v=up?bridgeV(x):hallV(x)
      const z=v+(seated?-3.92:travelator?-3.45:dir>0?2.09:-2.045)
      if((!seated&&t>len)||Math.abs(x-g.p.z)>23){
        person.hide();bag.visible=false
        continue
      }
      const h=seated?.462:travelator?.149:0
      person(x,z,seated?'front':dir>0?'right':'left',t,!seated&&!travelator,h,yaw+pi/2,seated)
      bag.position.set(x-(seated?.57:.58*dir),seated?0:h,z+(seated?.392:.147))
      bag.rotation.z=seated||travelator?0:-dir*.116
      bag.visible=true
      count++
    }
    return count
  }
}

export function westKowloonHall(scene:T.Group,art:Art) {
  const b1=floorGroup(scene,'B1',base),l1=floorGroup(scene,'L1',top),f=surfaces()
  hall(b1,f,art)
  const bridge=coveredBridge(l1,f)
  const lower=travellers(b1,art,false),upper=travellers(l1,art,true)
  const cabin=lift(scene,f)
  return (g:Game,yaw:number)=>{
    const up=g.p.y>(base+top)/2
    b1.visible=!up
    l1.visible=up
    if(up)bridge(yaw)
    f.update(g.hour,g.rainAmount)
    cabin(g)
    return up?upper(g,yaw):lower(g,yaw)
  }
}
