import * as T from 'three'
import { label, Module, print, repeated } from './art'
import { mkkStairHeight, mkkStairX, stairLip, stairPitch, stairWidth } from './mkkLayout'

const metal='#b1c0c1', charcoal='#2c3741', light='!#dcfcff', caution='#e9bc54'
const sign=(cn:string,en:string,bg:string,w=512)=>print(label(cn,en,'#fffdf3',bg,w))

// Keep all the walking room in front of the service windows. The far left
// bay is set back from the player boundary at z=-3.62.
function serviceWindow(m:Module) {
  const x=-20.76
  m.box(charcoal,x,1.4,-5.35,3.87,2.8,.74)
  m.box('#38665c',x,.53,-4.873,3.87,1.04,.35)
  m.box(metal,x,.99,-4.775,4,.12,.66)
  for(const side of [-1,1]){
    const u=x+side*.919
    m.box('#5b818c',u,1.772,-4.915,1.78,1.39,.117)
    m.box('#94afad',u,2.246,-4.842,1.72,.145,.065)
    m.box(metal,u+.856*side,1.74,-4.77,.136,1.82,.299)
    m.box('#20394a',u-.38,1.293,-4.64,.466,.482,.135)
    m.box('#77b8b9',u-.38,1.293,-4.566,.39,.328,.048)
    m.box('#f5eedb',u+.478,1.457,-4.804,.537,.59,.021)
    for(let j=0;j<4;j++)m.box('#416274',u+.478,1.619-j*.105,-4.782,.404,.037,.032)
  }
  m.box(metal,x,1.748,-4.785,.082,1.464,.274)
  m.box(charcoal,x,2.837,-4.864,4.055,.855,1.148)
  m.panel(sign('客務中心','Customer Service Centre','#234459'),x,2.837,-4.279,3.64,.803)
  m.box(light,x,2.425,-4.416,3.794,.046,.115)
}

// A lit drinks cabinet in the B corridor. No unverified vendor branding.
function vending(m:Module) {
  const x=-10.721
  m.box('#d6dad5',x,1.038,-5.181,.829,2.076,.815)
  m.box('#395560',x,1.251,-4.763,.743,1.378,.032)
  for(let row=0;row<4;row++){
    const y=1.815-.321*row
    m.box(light,x,y-.123,-4.729,.706,.027,.025)
    for(let j=0;j<5;j++){
      const u=x+(j-2)*.139
      m.pipe(['#649db0','#839352','#db8c38','#a05638'][(row+j)%4],u,y,-4.706,.085,.189)
      m.pipe('#f4fcfc',u,y+.107,-4.706,.059,.042)
    }
  }
  m.box(charcoal,x,.322,-4.765,.605,.166,.073)
}

function downwardFlights(m:Module, stone:T.Texture) {
  const left=15-stairWidth, right=15+stairWidth
  const tile=(x1:number,x2:number,z1:number,z2:number)=>{
    const w=x2-x1,d=z2-z1
    const floor=new T.MeshLambertMaterial({map:repeated(stone,w/2.4,d/2.4),color:'#fff2d8'})
    m.box(floor,(x1+x2)/2,-.084,(z1+z2)/2,w,.168,d)
  }
  tile(-23,23,stairLip,6)
  tile(-23,left,-6,stairLip)
  tile(right,23,-6,stairLip)
  m.box('#273d48',15,.57,-5.942,3.84,5.29,.19)
  for(const x of [13.265,15,16.735]) {
    m.box(metal,x,.658,-5.801,.08,4.91,.093)
    m.box(light,x,.44,-5.741,.054,4.16,.049)
  }
  for(let i=0;i<3;i++)m.box('#506675',15,.23-i*.342,-5.81,3.43,.047,.032)
  for(const number of [1,3]) {
    const x=mkkStairX(number)
    for(let i=0;i<12;i++){
      const depth=.342,z=stairLip-(i+.5)*depth,y=mkkStairHeight(z)
      m.box(i%2?'#68717b':'#727883',x,y-.098,z,stairWidth,.196,depth)
      m.box(caution,x,y+.007,z+depth/2-.031,stairWidth-.16,.018,.047)
    }
    // The full bilingual destination board above both flights is driven
    // by railView. Keep the individual lane numbers visible below it.
    m.box('#24384c',x,2.055,-5.715,1.38,1.242,.25)
    m.panel(sign(String(number),'','#22577b',128),x,2.064,-5.568,1.14,1.14)
    for(const d of [-.085,0,.085]) m.box('#69675e',x+d,.009,stairLip/2,.046,.017,-stairLip)
    m.box(caution,x,.015,stairLip+.258,1.32,.021,.375)
  }
  m.box('#7b7466',15,.007,0,stairWidth,.012,.212)
  for(const x of [left,15,right]) {
    m.box(metal,x,.56,-1.583,.16,1.12,.393)
    m.box('!#89d7b7',x,.796,-1.37,.106,.169,.053)
    for(let i=0;i<5;i++) {
      const z=stairLip-i*.968
      m.pipe(metal,x,mkkStairHeight(z)+.49,z,.095,1.02)
    }
    m.box(metal,x,mkkStairHeight(-3.65)+.44,-3.65,.11,.155,4.24,-Math.atan(stairPitch))
    m.box(charcoal,x,mkkStairHeight(-3.65)+1.02,-3.65,.149,.12,4.265,-Math.atan(stairPitch))
  }
}

// Unpaid corridor based on the beige stone, lit ceiling strips and brown
// slats of the station. Leave the cutaway over the foreground path open.
export function mkkHall(hall:T.Group, stone:T.Texture) {
  hall.getObjectByName('Hall stairs')!.removeFromParent()
  hall.getObjectByName('Hall floor')!.removeFromParent()
  const m=new Module()
  downwardFlights(m,stone)
  serviceWindow(m)
  vending(m)
  // Keep the overhang high enough to read the actual direction sign above
  // the stairs, even at the bottom of the descent.
  m.box('#6a6965',0,4.427,-5.856,46,.965,.236)
  for(let i=0;i<11;i++) {
    const x=-20.9+4.18*i
    m.box('#403731',x,4.964,-4.654,4.18,.229,2.624)
    for(let k=0;k<17;k++)m.box(k%3?'#966b4d':'#775743',x+(k-8)*.232,5.034,-4.61,.175,.391,2.71)
    m.box('#c6bdab',x+2,4.978,-4.61,.267,.435,2.722)
    m.box(light,x+2,4.968,-3.241,.207,.25,.046)
    m.box(light,x,4.837,-3.212,3.676,.067,.061)
  }
  for(let i=0;i<12;i++) {
    const x=-22.083+1.833*i
    m.box(i%2?'#cbbda4':'#d5c6b0',x,1.91,-5.715,1.821,3.098,.027)
  }
  for(const s of [-1,1]){
    m.box('#586561',s*22.964,1.54,-.14,.159,3.08,11.71)
    for(let i=0;i<9;i++)m.box('#c8baa5',s*22.853,1.705,-5.346+i*1.294,.09,2.732,1.275)
    m.box(metal,s*22.798,3.047,-.14,.254,.12,11.71)
    m.box(light,s*22.785,2.919,-.14,.20,.079,11.71)
    // Trim on the near edge stops short of the B exit.
    const span=s<0?4.9:34.9, x=s<0?-20.55:5.55
    m.box('#5f6563',x,.008,5.32,span,.013,.236)
    m.box('#5f6563',x,.008,5.66,span,.013,.083)
    m.box('#5f6563',-15+s*3.18,.008,4.67,.173,.013,1.56)
    m.pipe(metal,-15+s*3.24,4.251,-3.904,.053,1.158)
  }
  m.box(charcoal,-15,3.59,-5.152,2.6,.737,.058)
  m.box(charcoal,-15,3.799,-3.906,7.115,.981,.196)
  m.panel(sign('B','','#1d6746',128),-18.016,3.804,-3.796,.935,.924)
  m.panel(sign('出口 ↓','Exit','#1d6746',271),-16.46,3.803,-3.796,2.036,.916)
  m.panel(sign('公共運輸交匯處','Public Transport Interchange','#234459',565),-13.462,3.804,-3.796,3.81,.916)
  m.finish(hall,'MKK · B concourse and platform stairs')
}
