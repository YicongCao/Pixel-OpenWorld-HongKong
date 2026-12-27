import * as T from 'three'
import { Module, paint, print, seeded } from './art'
import { frontGlass } from './facade'
import { canopy, reflectedLight, shutters } from './mongKokFront'
import { nightfall } from './solar'
import type { Point } from './road'

const grey='#8f8279',metal='#b4b4ac',dark='#252635',ivory='#ebe8dc',violet='#443777'
const half=Math.PI/2
const palette=['#ad3753','#709644','#cf6b3c','#528ca5','#b87d32','#ecb248','#6abab3','#cfdbd3','#465396']
const sides=[-1,1]

// Outlined LF, pale letters and a line of household product pictograms.
// Kept separate from the ad boxes and the frame for small-type grading.
export function lungTitle(){
  return print(paint(768,144,c=>{
    c.fillStyle=violet;c.fillRect(0,0,768,144)
    c.save()
    c.transform(1,0,-.329,1,51,21)
    c.fillStyle='#fff8f1';c.fillRect(0,0,106,99)
    c.fillStyle='#da2d3b';c.fillRect(4,4,24,91);c.fillRect(27,72,29,23)
    c.fillRect(63,33,25,62);c.fillRect(79,33,23,21)
    c.fillStyle='#2355ad';c.fillRect(33,4,69,24);c.fillRect(33,23,25,44)
    c.fillStyle=violet;c.fillRect(91,58,16,43)
    c.restore()
    c.textBaseline='middle'
    for(const d of [5,0]){
      c.fillStyle=d?'#25233f':'#fff5e3'
      c.font='900 77px "PingFang HK",sans-serif';c.fillText('龍豐',155+d,56+d,152)
      c.font='bold 78px Arial';c.fillText('Mall',319+d,76+d,148)
      c.font='bold 24px Arial';c.fillText('LUNG  FUNG',158+d,108+d,144)
    }
    c.strokeStyle='#dfd7d2';c.fillStyle='#ece8dd';c.lineWidth=2
    c.font='20px "PingFang HK",sans-serif';c.textAlign='center'
    for(const [i,word] of ['彩妝','日用品','零食','中西藥品','母嬰產品','保健產品'].entries()){
      const x=520+i%3*94,y=20+Math.floor(i/3)*63
      c.fillText(word,x,y,85)
      c.save();c.translate(x,y+27);c.rotate(i%2?.27:-.263)
      c.strokeRect(-17,-11,13,26);c.strokeRect(-15,-16,9,5)
      c.strokeRect(-16,0,11,7)
      c.beginPath();c.arc(10,4,10,0,2*Math.PI);c.moveTo(1,3);c.lineTo(19,3);c.stroke()
      c.restore()
    }
  }))
}

function packageFace(seed:number) {
  const r=seeded(seed)
  return print(paint(384,224,c=>{
    c.fillStyle='#ded6c9';c.fillRect(0,0,384,224)
    for(let j=0;j<5;j++){
      const y=44*j
      c.fillStyle='#464355';c.fillRect(0,y,384,40)
      for(let i=0;i<24;i++){
        const x=i*16,h=23+Math.floor(r()*14)
        c.fillStyle=palette[Math.floor(r()*9)];c.fillRect(x+1,y+40-h,14,h)
        c.fillStyle='#fff3d8';c.fillRect(x+1,y+43-h,14,5);c.fillRect(x+3,y+30,9,1)
        c.fillStyle='#412641';c.fillRect(x+2,y+45-h,10,1)
        if(i%5===3){c.fillStyle='#ffce52';c.fillRect(x,y+36,21,8);c.fillStyle='#a62d3a';c.fillRect(x+5,y+39,11,2)}
      }
    }
  }))
}

// The right-hand aisle keeps the scripted clerk free to move between the
// front mat and the shelves. Product faces are small repeated atlas strips;
// end caps, bottles, shopping baskets and the cabinet all have real depth.
function stock(m:Module,light:T.Material) {
  const faces=[packageFace(612),packageFace(42)]
  for(const s of sides) {
    m.panel(faces[+(s>0)],1.59*s,1.403,-2.904,3.139,2.561)
    for(let i=0;i<6;i++){
      m.box(ivory,1.59*s,.139+i*.51,-2.791,3.166,.046,.27)
      m.box(light,1.59*s,.161+i*.51,-2.639,3.134,.024,.033)
    }
  }
  for(const [j,u] of [-2.76,-1.24,.63,2.925].entries()){
    const width=j===3?.393:.591,z=j===3?-1.885:-1.533
    m.box('#7d7472',u,.768,z,width,1.454,1.956)
    for(const s of sides)m.panel(faces[j%2],u+s*(width/2+.006),.827,z,1.893,1.376,0,s*half)
    for(let k=0;k<=4;k++){
      const y=.192+k*.34
      m.box(ivory,u,y,z,width+.056,.036,1.964)
      for(const d of sides)m.box(metal,u+d*(width*.5+.04),y+.09,z,.023,.025,1.969)
      for(let i=-1;i<=1;i++){
        const x=u+i*width*.305,c=palette[(j*3+i+4*k+1)%9],h=.189+((j+k)%3)*.039
        m.box(c,x,y+h*.5+.023,z+1.017,width*.278,h,.124)
        m.box('#f6ead3',x,y+h*.5+.05,z+1.087,width*.238,.058,.018)
        if(k===4)m.box(metal,x,y+h+.055,z+1.017,.09,.059,.084)
      }
      if(k%2===0){
        m.box('#ffcf4a',u,y+.039,z+1.13,.295,.134,.026)
        m.box('#b22f43',u,y+.04,z+1.149,.194,.037,.018)
      }
    }
  }
  // Three nested wire carts by the outer jamb.
  for(let i=0;i<3;i++) {
    const x=-2.034,z=-.396-i*.223
    for(const s of sides) {
      m.pipe(dark,x+.207*s,.11,z,.128,.061,0,half)
      m.box(dark,x+.207*s,.49,z,.036,.714,.037,.163)
      m.box(metal,x+.207*s,.489,z-.199,.027,.032,.399)
      m.box(dark,x+.207*s,.788,z-.129,.035,.048,.568)
    }
    m.box(dark,x,.817,z+.142,.456,.043,.043)
    for(let j=0;j<4;j++)m.box(metal,x,.47+j*.078,z-.403,.46,.022,.025)
  }
  for(let i=-1;i<=1;i++)for(let j=0;j<3-(i===1?1:0);j++){
    const x=1.557+i*.263,y=.198+j*.245
    m.box('#ae8355',x,y,-1.32,.25,.229,.41)
    m.box('#c9a677',x-.02,y,-1.113,.043,.225,.014)
  }
}

export function lungFung(m:Module,ground:Module,sign:T.MeshBasicMaterial,oak:T.Material,w:number){
  const h=3.038,z=.253
  const light=new T.MeshBasicMaterial(),litWindow=new T.MeshBasicMaterial()
  const shop=new Module()
  shop.box('#bba58d',0,.036,-1.43,w,.072,3.034)
  for(let j=0;j<14;j++)shop.box('#978775',-3.24+j*.489,.074,-1.435,.018,.009,3.001)
  shop.box('#703a40',1.958,.081,-.347,1.573,.019,.758)
  shop.box('#90353d',-1.764,.081,-.343,1.613,.011,.746)
  shop.box('#544b50',0,1.55,-3.03,w,3.11,.226)
  shop.box(oak,0,h,-1.412,w,.153,3.786)
  for(let i=-4;i<=4;i++)for(let j=0;j<=4;j++)shop.pipe(light,i*.719,h-.089,.44-j*.724,.213,.044)
  stock(shop,light)
  shop.finish(m.root,'Nelson · shelves')
  for(const x of [-w*.5+.131,-.137,w*.5-.131]){
    m.box(grey,x,1.52,-1.504,.239,3.04,3.336)
    m.box(metal,x,1.478,.135,.196,2.954,.138)
    for(const s of sides)m.box(dark,x+s*.121,1.47,.212,.039,2.964,.054)
    for(let j=0;j<5;j++)m.box('#635860',x,1.02+j*.094,.212,.121,.024,.018)
  }
  const shutter=shutters(m.root,[[-1.729,2.921],[1.596,3.172]],2.977,z)
  m.box(iron,0,3.639,.117,w+.03,1.245,.747)
  m.box(violet,0,3.602,.466,w,1.189,.155)
  m.panel(sign,0,3.616,.564,w-.086,1.163)
  for(const s of sides){
    m.box(violet,s*(w*.5-.053),3.578,-1.19,.203,1.142,3.414)
    m.panel(sign,s*(w*.5+.057),3.561,-1.123,3.238,.776,0,s*half)
    m.box(dark,s*(w*.5-.021),1.482,-1.474,.119,2.913,2.992)
    m.panel(frontGlass(),s*(w*.5+.043),1.514,-1.411,2.833,2.731,0,s*half)
    for(let j=0;j<=4;j++)m.box(grey,s*(w*.5+.061),1.478,-.012-j*.703,.074,2.906,.078)
  }
  for(const y of [3.007,4.193])m.box('#746199',0,y,.535,w+.051,.055,.128)
  for(let i=-3;i<=3;i++){
    const x=i*.961
    m.box(iron,x,4.362,.438,.062,.085,.987)
    m.box(metal,x,4.534,.354,.052,.065,.815,.492)
    m.box(dark,x,4.334,.881,.359,.128,.264,.275)
    m.box(light,x,4.262,.864,.324,.045,.229,.275)
    m.pipe(light,x,2.973,.447,.122,.046)
  }
  for(let i=-2;i<=1;i++){
    const x=i*1.614+.81
    if(i===0||i===-2)continue
    m.box(litWindow,x,5.588,.052,1.431,1.686,.022)
    for(let j=0;j<4;j++)m.box('#4e4250',x-.517+j*.31,5.538,.083,.049,1.658,.056)
  }
  const runoff=canopy(m,0,4.809,.868,w-.098,.843,3.282,ground)
  const gold=reflectedLight('#ffd690'),wetSign=reflectedLight('#af9aed',true)
  for(const x of [-1.65,1.72])ground.panel(gold,x,.046,.89,3.864,3.51,-half)
  for(const x of [-2.45,-.97,.87,1.79])ground.panel(wetSign,x,.042,1.49,1.538,4.46,-half)
  return (hour:number,wet:boolean,t:number,p:Point|undefined,close:number)=>{
    if(p&&Math.hypot(p.x+947.05,p.z+253.492)>41)return
    const night=nightfall(hour)
    const amount=Math.max(1-T.MathUtils.smoothstep(hour,9.39,9.5),T.MathUtils.smoothstep(hour,close,close+.11))
    shutter(amount)
    shop.root.visible=amount<1
    litWindow.color.set(hour>17.91&&hour<23.36?'#c09565':'#374453')
    light.color.set('#fff2cd').multiplyScalar(.151+1.21*(1-amount))
    sign.color.setScalar(1-.69*amount)
    gold.opacity=(.071+.371*night)*(1-.92*amount)
    wetSign.visible=wet
    wetSign.opacity=(.146+.211*night)*(1-.86*amount)
    runoff(t,wet,hour)
  }
}
const iron='#4c4347'
