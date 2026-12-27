import * as T from 'three'
import { Module, paint, print, seeded } from './art'
import { frontGlass } from './facade'
import { nightfall } from './solar'
import { canopy, reflectedLight } from './mongKokFront'

const dark='#1e2331',silver='#a6a59f',brass='#b28458',white='#e5dece'
const sides=[-1,1]
const half=Math.PI/2

// The old marble lintel and left-hand flight are visible in the 2014
// photograph. Neither the posters nor neighbouring historical tenants
// are presented as current businesses.
function sino(m:Module,w:number,lamp:T.Material) {
  const fascia=print(paint(896,144,c=>{
    const r=seeded(22)
    c.fillStyle='#2e3535';c.fillRect(0,0,896,144)
    for(let i=0;i<3400;i++){
      c.fillStyle=i%2?'#7c735d55':'#151a1c55'
      c.fillRect(r()*896,r()*144,1+r()*6,1+r()*4)
    }
    c.strokeStyle='#bbaa8655';c.lineWidth=1
    for(let j=0;j<20;j++){
      let x=r()*896
      c.beginPath();c.moveTo(x,0)
      for(let y=0;y<=144;y+=5){x+=7*r()-4;c.lineTo(x,y)}
      c.stroke()
    }
    c.font='bold 92px "Songti TC",serif'
    for(const [i,g] of [...'信和中心'].entries()){
      c.fillStyle='#0b0c16';c.fillText(g,238+164*i,111)
      c.fillStyle='#e6d5b6';c.fillText(g,232+164*i,106)
    }
  }))
  m.box(dark,0,3.797,.32,w,1.574,.842)
  m.panel(fascia,0,3.811,.749,w-.062,1.495)
  m.pipe(brass,-w*.366,3.795,.833,1.035,.166,half)
  const badge=print(paint(128,128,c=>{
    c.fillStyle='#ede6d2'
    c.font='bold 119px Georgia';c.fillText('S',28,104)
    c.fillStyle='#262538'
    for(let j=0;j<7;j++)c.fillRect(14,42+j*6,108,1)
  }))
  m.panel(badge,-w*.366,3.819,.922,.953,.986)
  // Recessed escalator, guide rails and small illuminated poster panels.
  for(let j=0;j<13;j++){
    const y=.142+j*.152,z=-.291-j*.189
    m.box(j%2?'#69727c':'#565d71',-2.129,y,z,1.769,.153,.206)
    m.box('#cfb168',-2.129,y+.077,z+.092,1.715,.018,.033)
  }
  for(const s of sides){
    const x=-2.129+.925*s
    m.box(dark,x,1.083,-1.407,.141,1.307,3.192,.676)
    m.box(silver,x,1.793,-1.32,.109,.079,3.055,.676)
  }
  const glass=frontGlass('#91acc6')
  // Keep the brightly lit display returns visible at an oblique angle.
  for(const x of [-.33,1.42,3.17]){
    m.box('#2c2c39',x,1.472,-2.423,1.703,2.926,.397)
    for(let j=0;j<4;j++){
      const y=.626+j*.461
      m.box(silver,x,y,-2.119,1.646,.033,.238)
      for(let k=0;k<7;k++){
        const u=x-.692+.226*k
        m.box(['#627897','#a25052','#aa906e','#497786'][(j+k)%4],u,y+.19,-2.047,.194,.337,.13)
        m.box(white,u,y+.282,-1.97,.168,.032,.031)
      }
    }
    m.panel(glass,x,1.292,-1.938,1.61,2.094)
    m.box(lamp,x,2.512,-1.953,1.513,.061,.204)
    m.box('#243542',x,2.741,-2.022,1.533,.358,.196)
  }
  m.pipe('#ae9c7f',1.438,1.519,-.716,1.062,3.051)
  for(let i=0;i<3;i++){
    m.pipe(i%2?'#8c8893':'#e6ddbd',1.438,.704+i*.993,-.716,1.077,.99)
    m.pipe(silver,1.438,.281+i*.993,-.716,1.102,.048)
    m.box(i%2?'#be9953':'#306085',1.438,.799+i*.895,-.171,.714,.739,.059)
    for(let j=0;j<4;j++)m.box(white,1.48,.613+i*.895+j*.095,-.132,.447,.032,.012)
  }
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=s*(w*.5-.47-i*.446)
      m.box(dark,x,1.525,-.825,.418,3.045,1.561)
      for(let j=0;j<4;j++){
        const y=.595+j*.575
        m.box(['#9773ac','#b5824f','#558266','#934c56'][(i+j)%4],x,y,-.023,.382,.531,.078)
        m.box(lamp,x,y+.123,.024,.297,.048,.019)
        m.box(white,x,y+.013,.024,.192,.038,.019)
      }
    }
  }
  m.box('#6a6760',0,.069,-1.199,w,.138,2.917)
  for(let j=0;j<3;j++)m.box('#d1ad4e',-2.087,.149,.169-j*.073,2.143,.017,.048)
  for(let i=-4;i<5;i++)m.pipe(lamp,i*1.069,2.99,.277,.096,.051)
  for(const x of [-4.668,4.668])m.box('#dbd8c2',x,1.508,-.031,.136,3.028,.199)
}

function grand(m:Module,w:number,lamp:T.Material) {
  const glass=frontGlass('#d0dae8')
  m.box('#e0d4bc',0,.04,-1.242,w,.076,2.943)
  for(const s of sides){
    const x=s*(w*.5-.25)
    m.box('#a4785a',x,1.66,-1.244,.506,3.351,2.893)
    for(let j=0;j<=9;j++)m.box('#604735',x,.193+j*.32,.228,.512,.023,.056)
    m.box(silver,x*.952,.098,-1.266,.132,.042,2.734)
    m.box(silver,1.535*s,1.648,-.251,.107,3.204,.111)
    m.panel(glass,2.09*s,1.552,-.253,1.14,2.904)
    m.box('#544949',2.09*s,1.05,-.201,1.139,.078,.04)
    for(let i=0;i<3;i++){
      m.pipe(silver,1.082*s,.49,-.439-i*.816,.043,.936)
      m.pipe(dark,1.082*s,.123,-.439-i*.816,.311,.052)
      if(i)m.box(dark,1.082*s,.906,-.033-i*.816,.052,.075,.821)
    }
    m.box(lamp,2.511*s,.156,-1.28,.053,.038,2.483)
  }
  m.box('#3f3029',0,1.521,-2.691,w,3.082,.087)
  for(let j=0;j<3;j++)for(let i=0;i<5;i++) {
    const u=i*.993-1.986,y=.643+j*.764
    m.box(['#bd6263','#6877a3','#c18a67','#9c637d','#56a48f'][(i+3*j)%5],u,y,-2.601,.866,.679,.098)
    const k=(j*5+i)%4
    m.box(lamp,u,y+.127,-2.535,.154+k*.048,.161,.036,0,0,.75*k)
    m.box(white,u,y-.061,-2.536,.367,.025,.035)
    for(let e=0;e<4;e++)m.box(lamp,u+.092*(e-1.5),y-.153,-2.536,.062,.044,.035)
  }
  for(let i=0;i<6;i++){
    const z=-.039-.463*i
    m.box(white,0,3.227,z,w,.159,.429)
    for(let x=-2;x<=2;x++)m.pipe(lamp,x*1.213,3.147,z,.151,.041)
  }
  m.box('#35323a',0,3.76,.038,w,.937,.461)
  for(let i=0;i<11;i++){
    m.box(brass,(i-5)*.561,3.794,.341,.056,.931,.159)
    m.box(lamp,(i-5)*.561,4.102,.516,.314,.056,.581)
  }
}

// Preserve the common local +Z facade and the independent pavement. The
// west side uses the same handedness in its existing rotated Nathan cell.
export function mallEntrance(parent:T.Group,style:string,width:number,lamp:T.Material) {
  const isSino=style==='Sino',step=width/(isSino?7:5),w=step*(isSino?3:2)
  const m=new Module()
  if(isSino)sino(m,w,lamp)
  else grand(m,w,lamp)
  const y=isSino?4.714:4.339
  const drizzle=canopy(m,0,y,.759,w,.733,w/2-.289)
  const spill=reflectedLight(isSino?'#7093e1':'#e6b376',true)
  for(let i=-2;i<=2;i++)m.panel(spill,w*i*.161,.025,1.371,1.16,3.335,-half)
  const group=m.finish(parent,(isSino?'Sino Centre':'Grand Plaza')+' · entrance',isSino?0:-step/2)
  return (time:number,hour:number,rain:boolean)=>{
    if(!group.parent?.parent?.visible)return
    drizzle(time,rain,hour)
    spill.visible=rain
    spill.opacity=.062+nightfall(hour)*.287
  }
}
