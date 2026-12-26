import * as T from 'three'
import {type Art, Module, label, paint, print, repeated, seeded} from './art'
import {frontGlass, gradient, finish} from './facade'
import {roundel} from './railModels'
import {shaTinAxis, shaTinPaths, shaTinRamps, shtA3} from './shaTinLayout'
import {type Point, gap} from './road'
import {stream} from './islandLife'
import {actor} from './actor'
import {shaTinLife} from './shaTinLife'

const sides=[-1,1], lit='!#ffe6b5', steel='#a6b4b4', cream='#ddd6c8', pi=Math.PI
const logo=(cn:string,en:string,bg='#243346',ink='#fffbe6')=>print(label(cn,en,ink,bg,526))
const leaf=new T.IcosahedronGeometry(.5,0)
const rng=()=>seeded(1967)
function grain(base:string,fluid=false) {
  return paint(128,128,c=>{
    c.fillStyle=base;c.fillRect(0,0,128,128)
    const r=rng()
    for(let i=0;i<4500;i++){
      c.fillStyle=i%2?'#ffffff13':'#18192b13'
      c.fillRect(Math.floor(r()*128),Math.floor(r()*128),fluid?1:2,fluid?3:1)
    }
    if(!fluid) for(let n=0;n<128;n+=32) {
      c.fillStyle='#43301c36';c.fillRect(n,0,1,128);c.fillRect(0,n,128,1)
      c.fillStyle='#ffffe330';c.fillRect(n+1,0,1,128);c.fillRect(0,n+1,128,1)
    }
  })
}
function tree(m:Module,x:number,y:number,z:number,r:number,rand:()=>number) {
  const large=r>=1
  if(large) {
    m.pipe('#765643',x,y+r*.5,z,.073*r,r)
    for(const s of sides)m.pipe('#5f4c40',x+r*s*.122,y+.78*r,z,.051*r,.61*r,0,-s*.49)
    y+=r*.91
  }
  for(let i=0;i<(large?16:4);i++){
    const a=rand()*2*pi,b=rand(),w=r*(.51+rand()*.31),d=(.2+rand()*.31)*Math.cos(b*1.478)
    const colors=['#284638','#375943','#567847','#769144','#91a953']
    m.add(leaf,colors[Math.floor(3*b+rand()*1.78)],x+r*Math.sin(a)*d,y+b*r*.72,
      z+r*Math.cos(a)*d,w,w*.72,w,0,a)
  }
}

function plaza(scene:T.Object3D,art:Art) {
  const m=new Module(),rand=rng(),glass=frontGlass('#afd9e1')
  const shop=[gradient('#594037','#ae7356','#352522'),gradient('#66594e','#f8d79c','#524436'),
    gradient('#403938','#766363','#433338'),gradient('#aaaaa9','#f3eee3','#c6c1b6')]
  const marble=finish('#d0c6b9','#f8dcbb47',23,32)
  const sign=logo('新城市廣場','NEW TOWN PLAZA','#373237')
  const iron='#4e4c50',oak='#b98957',lamp='!#fff8e5',titanium='#aaa8a5'
  m.box('#7e7267',24,6.23,-14,97,.59,12)
  m.box('#ae9d8b',19,16.11,-12.71,91,27,5.64)
  for(let j=0;j<4;j++){
    const y=6.6+4.21*j
    const width=10.512
    for(let i=-2;i<=5;i++){
      const x=1.474+width*i,apple=i===3&&j===1
      const theme=apple?3:Math.abs(i+j*2)%3
      const trim=apple?titanium:theme===1?oak:iron
      m.panel(shop[theme],x,y+1.992,-9.728,width,4.165)
      m.box(trim,x,y+3.667,-8.646,width-.036,1.06,2.116)
      m.box(lamp,x,y+3.102,-8.57,width-.194,.049,1.84)
      m.box(trim,x+width/2-.061,y+1.593,-8.578,.122,3.24,2.105)
      for(const s of sides) {
        m.box(steel,x+s*2.57,y+1.601,-7.77,.054,3.24,.081)
        m.panel(glass,x+s*3.029,y+1.602,-7.721,4.272,3.172)
        const tx=x+s*2.718
        if(apple) {
          for(let a=-1;a<=1;a++) {
            m.box(lamp,tx+a*.928,y+1.989,-9.718,.84,1.395,.053)
            m.box('#262933',tx+a*.928,y+1.176,-8.767,.56,.397,.041,-.18)
            m.box('#686872',tx+a*.928,y+.959,-8.728,.539,.043,.335)
          }
          m.box('#c79764',tx,y+.913,-8.75,3.18,.134,1.011)
          for(const n of sides)m.box(oak,tx+n*1.487,y+.461,-8.75,.122,.923,1)
        } else if(theme===1) {
          m.box('#fff3df',tx,y+.182,-8.747,3.943,.347,1.184)
          for(let l=0;l<3;l++) {
            const cx=tx+1.044*(l-1),cy=y+.978+rand()*.256
            const tint=['#a06964','#628997','#d3a96e','#743d3c'][(l+j+Math.abs(i))%4]
            m.pipe('#6e5749',cx,y+.68,-8.729,.036,1.022)
            m.box(tint,cx,cy,-8.729,.582,.614,.354)
            for(const v of sides)m.box(tint,cx+v*.336,cy+.01,-8.73,.155,.636,.246,0,0,v*.21)
            m.pipe(cream,cx,cy+.472,-8.729,.242,.317)
          }
        } else if(theme===2) {
          m.box('#705031',tx,y+1.397,-9.237,3.782,2.81,.432)
          for(let a=-1;a<=1;a++) {
            const h=y+1.822+.58*a
            m.box(lit,tx,h,-8.987,3.761,.066,.222)
            for(let b=-4;b<=4;b++)m.box(b%3?'#fad99b':'#995f4d',tx+b*.37,h+.216,-8.847,.219,.362,.204)
          }
          m.box('#857468',tx,y+.421,-8.51,3.789,.857,.831)
          m.box(cream,tx,y+.873,-8.51,3.821,.049,.867)
        } else {
          m.box(iron,tx,y+.423,-8.378,2.95,.847,.802)
          m.box(cream,tx,y+.874,-8.378,3.048,.102,.904)
          for(let a=-2;a<=2;a++) {
            const tint=['#854347','#e4d0ad','#495568','#be945a'][Math.floor(rand()*4)]
            m.box(tint,tx+a*.481,y+1.059,-8.402,.36,.251+rand()*.223,.282)
            m.box('#e4d6b4',tx+a*.481,y+1.19,-8.398,.363,.036,.291)
          }
          for(let l=0;l<3;l++)m.box(lit,tx,y+1.453+.382*l,-9.52,3.66,.041,.38)
        }
      }
      if(apple)m.panel(print(art.fruit),x,y+3.67,-7.582,.662,.792)
      if(!j)m.box(marble,x,y-.141,-7,width,.27,5.42)
    }
    if(j) {
      m.box(cream,19.046,y-.361,-7.36,84.122,.723,5.129)
      m.box(lit,19.046,y-.621,-4.757,84.12,.059,.11)
      m.box(steel,19.046,y+.977,-4.998,84.12,.074,.073)
      m.panel(glass,19.046,y+.492,-5,84.12,.993)
      for(let k=-8;k<=22;k++)m.box(steel,k*2.719,y+.488,-4.985,.051,.976,.071)
    }
  }
  for(let k=-2;k<7;k++){
    const x=-1.62+k*9.253
    m.pipe(cream,x,13.41,-6.39,1.162,20.43)
    m.pipe(iron,x,6.742,-6.39,1.199,.29)
    m.box(iron,x,23.66,-6.7,.18,.53,8.29)
  }
  // A3 faces down the shopping arcade, with the station name on the lintel.
  const gate=new Module()
  for(const s of sides){
    gate.pipe(cream,s*5.34,10.91,0,1.056,8.62)
    gate.pipe(iron,s*5.34,6.672,0,1.137,.144)
  }
  gate.box('#e3dfd3',0,10.92,0,10.77,1.531,.957)
  gate.panel(roundel(),-3.051,10.92,.487,.872,.872)
  gate.panel(logo('沙田站     Sha Tin Station','','#e9e8e4','#202438'),.478,10.92,.487,5.967,1.143)
  gate.panel(glass,0,13.399,0,10.671,3.46)
  for(let k=-2;k<=2;k++)gate.box(steel,2.11*k,13.399,0,.064,3.46,.091)
  gate.finish(scene,'Sha Tin · A3',-1,0,pi/2)
  const inner=new Module(),round=roundel()
  inner.box(cream,0,12.02,-16,55,12.04,3.02)
  inner.box(iron,0,10.18,-13.57,23,1.097,1.991)
  inner.panel(logo('入閘','Entry'),0,10.184,-12.54,3.345,.911)
  inner.panel(round,3.05,10.21,-12.54,.85,.85)
  for(let j=-7;j<=7;j++){
    const x=j*1.24
    inner.box(steel,x,7.089,-10.937,.317,.972,1.387)
    inner.box('#373843',x,7.59,-10.937,.33,.064,1.396)
    inner.box(j%4?'!#4bf490':'!#e14334',x,7.416,-10.233,.188,.183,.026)
    if(j!==7)inner.box('#a32337',x+.62,7.24,-10.93,.946,.521,.191)
  }
  for(const j of sides){
    inner.box(iron,j*11.33,8.092,-3.863,.678,3.004,8.57)
    inner.box(cream,j*11.33,10.558,-3.863,.723,1.933,8.57)
    for(let k=0;k<=5;k++)inner.pipe(cream,j*5.4,11.397,-2.52-k*4.283,.854,9.594)
    for(let k=0;k<=5;k++)inner.box(lit,j*3.61,11.784,-2.55-k*2.437,3.009,.06,.487)
  }
  inner.finish(scene,'Sha Tin · ticket barriers',-1,0,pi/2)
  m.box(iron,4.54,10.55,-4.624,7.07,1.43,.169)
  m.panel(sign,4.54,10.55,-4.515,6.816,1.3)
  m.panel(logo('沙田站  A3  ←','Sha Tin Station'),4.54,8.672,-5.656,4.756,1.186)
  // Suspended lights below the atrium, set back beyond the cutaway.
  for(let i=0;i<20;i++){
    const x=23+i*1.27,y=13.46+Math.cos(i*.52)*1.746
    m.pipe(steel,x,(23+y)/2,-3.76,.029,23-y)
    m.pipe(lit,x,y,-3.76,.134,1.65)
  }
  // A low oval ceiling ring and stepped balconies wrap the entrance arena.
  const arc=new Module()
  for(let k=-9;k<11;k++){
    const a=(k+.5)*pi/24
    const at=(r:number)=>[56.98+Math.sin(a)*r,1.93-Math.cos(a)*r]
    const [x,z]=at(9.22)
    arc.box(cream,x,6.294,z,1.539,.732,3.84,0,-a)
    arc.box(lit,x,5.938,z,1.548,.049,3.859,0,-a)
    const [u,v]=at(7.479)
    arc.box(steel,u,7.651,v,1.031,.064,.059,0,-a)
    arc.box(steel,u,7.108,v,.055,1.061,.061,0,-a)
    arc.panel(glass,u,7.178,v,1.05,1.019,0,-a)
    const [l,w]=at(5.87)
    arc.box(iron,l,10.68,w,.794,.177,.268,0,-a)
    arc.box(lamp,l,10.58,w,.749,.046,.218,0,-a)
    if(k%3===0)arc.pipe(titanium,l,11.83,w,.048,2.23)
  }
  arc.finish(scene,'Sha Tin · entrance arena')
  for(const x of [43,49,55,61]) {
    m.box('#71433b',x,4.94,-7.484,5.986,3.284,1.213)
    m.panel(shop[x%3],x,4.91,-6.823,5.714,2.856)
    for(let n=-2;n<=2;n++)m.box(oak,x+n*1.127,4.833,-6.619,.075,3.046,.144)
    m.box(lit,x,6.122,-6.467,5.651,.062,.251)
  }
  for(const x of [14,20,26,32,38]) {
    m.box(steel,x,7.53,7.75,.041,1.86,.053)
    m.box('#676961',x,7.027,7.75,5.983,.838,.083)
    m.box(lit,x,7.461,7.75,5.988,.043,.127)
  }
  for(let j=0;j<5;j++){
    const x=6+j*7.84
    m.box(cream,x,6.935,-2.636,2.948,.67,.946)
    m.box(iron,x,7.27,-2.636,2.976,.082,.954)
    for(let i=-2;i<=2;i++)tree(m,x+i*.57,7.29,-2.636,.454,rand)
  }
  m.finish(scene,'Sha Tin · New Town Plaza')
}
function civic(scene:T.Object3D) {
  const m=new Module(),rand=rng()
  const tile=new T.MeshLambertMaterial({map:repeated(grain('#ddd4c6'),2,3)})
  const terracotta=new T.MeshLambertMaterial({map:repeated(grain('#b46b4b'),2,2)})
  const glazing=gradient('#29262b','#4e3b34','#281f20')
  // The terracotta hall and its paired white stair towers face the civic terrace.
  m.box(tile,106.25,12.211,-13.783,22.154,24.42,24.866)
  m.box(terracotta,103.866,13.834,-.755,14.132,6.954,3.067)
  m.box(cream,103.866,18.479,-.783,14.156,2.353,3.117)
  m.box('#493631',103.866,9.696,-.819,14.112,6.023,1)
  m.panel(glazing,103.866,9.696,-.291,14,5.99)
  for(let j=0;j<13;j++)m.box('#837572',97.1+j*1.126,9.569,-.23,.097,5.838,.151)
  for(const x of [96.214,111.52]) {
    m.pipe(tile,x,12.669,-.483,3.642,14.403)
    for(let j=0;j<=7;j++)m.pipe('#979498',x,6.678+j*1.865,-.483,3.66,.034)
  }
  m.box(cream,103.871,10.663,1.137,15.044,1.026,3.068)
  for(const x of [97.23,110.513]){
    m.box(terracotta,x,8.378,2.13,.452,3.56,.519)
    m.box(lit,x,10.109,1.369,.107,.067,1.762)
  }
  m.box(lit,103.836,10.121,2.422,13.256,.075,.192)
  m.panel(logo('沙田大會堂','SHA TIN TOWN HALL','','#2c2a2b'),103.87,10.603,2.697,6.69,.91)
  m.panel(logo('沙 田 大 會 堂','SHA TIN TOWN HALL','','#292a32'),103.82,17.987,.794,10.19,2.377)
  m.panel(logo('沙田大會堂','SHA TIN TOWN HALL','','#292a32'),95.138,14.478,-8.44,8.628,2.145,0,-pi/2)
  for(let j=0;j<5;j++) {
    const x=95.249-1.449*j
    m.box('#724134',x,9.19,-6.625,.217,5.18,.251)
    m.box('#a76448',x,11.86,-4.573,1.452,.295,7.412)
    m.box(cream,x,11.632,-.999,1.452,.183,.31)
    m.box(lit,x,11.458,-2.279,1.142,.161,.149)
  }
  const info=logo('沙田公園  →','Sha Tin Park','#654630')
  m.box('#735648',118.279,7.63,10.515,3.264,2.097,.601)
  m.panel(info,118.279,7.821,10.825,3.103,1.15)
  for(let j=0;j<9;j++){
    const z=7.717+j*1.29
    m.box('#847667',103.239,6.604,z,30.211,.01,j%3===2?.471:.144)
  }
  for(const [x,z] of [[91.5,14.1],[90.91,-1.891],[87.15,-4.92],[115.55,3.313],[123.1,28.241]]) {
    m.pipe(cream,x,6.876,z,2.241,.541)
    m.pipe('#604138',x,7.148,z,2.102,.071)
    for(let i=0;i<9;i++) {
      const a=i*pi*2/9
      tree(m,x+Math.cos(a)*.68,7.211,z+Math.sin(a)*.68,.546,rand)
    }
    tree(m,x,7.17,z,z>20?1.12:1.826,rand)
  }
  // A terraced approach between the lower shopping arena and the hall.
  for(const y of [3.4,6.6]){
    const x=y===3.4?73.083:88
    for(const side of sides) {
      const z=5.74+side*4.179
      m.box('#ab7d61',x,y+.356,z,5.179,.712,1.622)
      for(let i=0;i<6;i++)tree(m,x-2.153+i*.867,y+.737,z,.826,rand)
      m.pipe(steel,x,y+2.175,z,.11,4.35)
      m.pipe(lit,x,y+4.277,z,.413,.574)
      m.pipe('#4e5657',x,y+4.583,z,.493,.079)
    }
  }
  for(let j=0;j<22;j++){
    const x=64.662+j*1.185
    m.box('#b79c82',x,5.732,-8.619,1.175,5.318,3.561)
    m.box(cream,x,8.372,-8.479,1.182,.271,3.712)
    tree(m,x,8.512,-7.47,.839,rand)
    if(j%3===1)tree(m,x,8.509,-9.588,3.39+rand(),rand)
  }
  for(let j=0;j<6;j++){
    const x=67.652+j*3.052
    m.box('#917465',x,3.781,13.285,3.045,.768,1.14)
    for(let k=-2;k<=2;k++)tree(m,x+k*.564,4.151,13.285,.608,rand)
  }
  for(let j=0;j<5;j++){
    const x=68.122+j*3.091
    m.box('#a76849',x,6.835,-5.32,3.08,.536,3.8)
    m.box(cream,x,4.981,-4.698,.38,3.261,.38)
    m.box(lit,x,6.522,-3.72,1.943,.058,.13)
    m.panel(glazing,x,4.941,-6.73,2.922,2.944)
  }
  m.panel(logo('沙田大會堂  →','Sha Tin Town Hall'),78.14,5.286,-4.38,4.337,1.27)
  m.box(tile,122,5.156,-.171,10.101,10.314,13.879)
  m.box(terracotta,121.851,9.45,5.987,10.23,1.878,2.181)
  m.panel(glazing,122,7.807,6.795,9.583,1.621)
  m.box('#744139',127.219,6.298,13.629,2.12,.611,14.602)
  for(let k=0;k<8;k++)tree(m,126.773,6.611,7.821+k*1.772,1.946,rand)
  for(const [u,v,l] of [[119.29,-10.45,25.1],[127.09,13.289,14.197],[127.19,28.117,6.449]]){
    for(let j=0;j<=8;j++)m.pipe('#585757',u,7.092,v-l/2+j*l/8,.091,1.081)
    for(const y of [6.731,7.076,7.623])m.box(steel,u,y,v,.114,.067,l)
  }
  m.finish(scene,'Sha Tin · town hall')
}

function riverfront(scene:T.Object3D) {
  const m=new Module(),water=new Module(),spray=new Module(),rand=rng()
  const green=finish('#638044','#93b55548',12)
  green.map=repeated(green.map!,18,17)
  m.box(green,51.175,-.157,0,249.21,.627,268)
  const river=new T.MeshLambertMaterial({map:repeated(grain('#336a70',true),7,23)})
  m.box(river,214.54,-1.129,0,78.21,.43,273)
  m.box('#8d8074',175.684,-.567,0,.54,1.42,225)
  for(const x of [175.31,253.58]) {
    for(const z of [-37.34,63.99]) {
      m.box('#af6a5a',x-1.13,.192,z,2.258,.049,95.02)
      for(let j=0;j<17;j++){
        const w=z-44+j*5.5
        m.box('#fcf4bf',x-1.121,.224,w,.056,.013,2.566)
        m.pipe('#53716f',x,.709,w,.109,1.079)
      }
      for(let i=0;i<5;i++)m.box(i?'#6c8c8b':'#414948',x,1.251-i*.209,z,.086,.059,95.03)
    }
  }
  for(let j=0;j<268;j++) {
    const x=176+rand()*75,z=rand()*170-85
    water.box(j%3?'#5e8b91':'#749f9f',x,-.905,z,.128+rand()*.687,.021,.416+rand()*6.2)
  }
  m.box('#b8afa2',214.145,-.071,13.48,79.93,.57,5.46)
  for(const side of sides) {
    const z=13.48+side*2.619
    m.box('#e6d7c1',214.145,.387,z,79.93,.382,.218)
    m.box('#526365',214.145,1.268,z,79.93,.089,.096)
    for(let j=0;j<=60;j++)m.box('#9b9283',174.352+j*1.319,.812,z,.076,.849,.083)
  }
  for(let j=0;j<=5;j++) {
    const x=175.24+j*15.328
    m.pipe('#5a5a54',x,2.619,15.843,.116,4.929)
    m.box('#5a5a54',x,5.076,15.12,.125,.113,1.59)
    m.box(lit,x,4.938,14.69,.261,.134,.747)
  }
  for(let i=0;i<46;i++){
    const x=125+rand()*46,z=i%2?-7-rand()*32:36.86+rand()*34
    tree(m,x,.181,z,1.923+rand()*3.87,rand)
  }
  for(let j=0;j<3;j++){
    const x=143.16+j*6.22,z=31.106-j*4.193
    m.box('#7b7f75',x,.434,z,4.107,.484,1.047,0,.644)
    m.box('#a37b56',x,.701,z,4.138,.094,1.114,0,.644)
    for(let k=-3;k<=3;k++)tree(m,x+.553*k+.822,.231,z-.391*k+1.23,.834,rand)
  }
  for(let j=0;j<4;j++){
    const u=129.33-j*2.396
    m.box('#8e6b56',u,1.035,30.772,2.398,1.898,2.156)
    tree(m,u,1.937,30.772,1.431,rand)
  }
  for(const [x,z] of [[132.73,10.31],[129.58,16.71],[137.76,34.62],[160.476,3.66],[164.21,23.98],[171.65,20.74]]) {
    m.pipe('#b6a68e',x,.486,z,3.132,.568)
    tree(m,x,.749,z,3.018,rand)
    for(let j=0;j<13;j++)tree(m,x+Math.cos(j*.5)*1.099,.764,z+Math.sin(j*.5)*1.099,.698,rand)
  }
  const jets=new T.TorusGeometry(1,.023,5,16,pi)
  for(let i=0;i<3;i++){
    const level=.252+i*.42
    m.box('#a99a86',147.92,level-.138,.574,22.11-i*4,.276,20.22-i*3)
    m.box('#437171',147.92,level,.574,21.43-i*4,.045,19.62-i*3)
    for(let j=0;j<4;j++){
      const x=143.13+j*3.179,z=9.255-i*1.775
      m.box('#80b1b7',x,level+.214,z,2.37,.424,.111)
      m.box('#d1e1d5',x,level+.045,z+.154,2.579,.053,.307)
    }
  }
  for(let j=-3;j<=3;j++){
    const x=j*1.14
    spray.pipe('#b9dce0',x,.937,0,.082,1.877)
    for(const side of sides)spray.add(jets,'#afced7',x,0,side*1.21,1.227,1.473,1.174,0,pi/2)
    for(let k=0;k<5;k++)spray.pipe('#e2eee3',x+rand()*.367,1.847+rand()*.48,rand()*.327,.068,.091)
  }
  m.box('#655243',140.732,1.182,19.41,4.059,1.924,.463)
  m.panel(logo('沙田公園','Sha Tin Park','#655243'),140.732,1.296,19.665,3.891,1.242)
  for(const x of [142,159.45,169.25]) {
    const z=x===142?31.75:x===159.45?9.474:18.722
    m.pipe('#465456',x,2.831,z,.137,5.221)
    for(const s of sides){
      m.box('#415157',x+s*.57,5.49,z,.93,.301,.571,0,0,s*.39)
      m.box(lit,x+s*.61,5.317,z,.784,.106,.565,0,0,s*.39)
    }
  }
  m.finish(scene,'Sha Tin · Shing Mun River and Lek Yuen Bridge')
  const pool=spray.finish(scene,'Sha Tin · fountain',147.83,.41)
  pool.position.y=1.124
  const tide=water.finish(scene,'Sha Tin · river ripples')
  return (t:number,hour:number)=>{
    tide.position.z=(t%34)*.56
    pool.scale.y=hour<7||hour>22?.002:.978+.213*Math.sin(2.76*t)+.125*Math.sin(t*4.39)
  }
}

function skyline(scene:T.Object3D) {
  const m=new Module(),rand=rng()
  const towers=new T.MeshLambertMaterial({map:paint(192,384,c=>{
    c.fillStyle='#c6b7a8';c.fillRect(0,0,192,384)
    for(let i=0;i<12;i++)for(let j=0;j<24;j++) {
      const x=i*16,y=j*16
      c.fillStyle=['#6f878c','#b78e72','#3c5465','#9caca8'][Math.floor(rand()*4)]
      c.fillRect(x+2,y+2,12,11)
      c.fillStyle='#ded9c9';c.fillRect(x+7,y+3,1,12)
      if(rand()<.42)c.fillRect(x+2,y+11,5,5)
    }
  })})
  for(const [u,v] of [[26,-53],[45,-53],[67,-61],[86,-58],[111,-53],[146,-72],[275,8],[267,-13],[261,32]]) {
    const h=58+rand()*29
    m.box(towers,u,h/2,v,19,h,18)
    for(const side of sides)m.box(towers,u+side*5.4,h/2,v+side*9.41,7.33,h,4.074)
  }
  m.finish(scene,'Sha Tin · neighbourhood')
}

function pedestrianSpine(scene:T.Object3D,art:Art) {
  const m=new Module()
  const surface=grain('#d5d2c8')
  const tile=(u:number,v:number)=>new T.MeshLambertMaterial({map:repeated(surface,u,v),color:'#e1dfd6'})
  for(const [start,end,v,y,d] of [[-43,43.84,4,6.6,27],[48.55,75.66,2,3.4,20],
    [85.47,119.4,1,6.6,59],[119.4,127.33,18,6.6,23],[137.41,175,20,.22,34]]) {
    m.box(tile((end-start)/4,d/4),(start+end)/2,y-.18,v,end-start,.36,d)
    m.box('#776b62',(start+end)/2,y-3.36,v,end-start,6.02,d-.14)
  }
  m.box(tile(22,7),-4.5,6.409,21.64,96.68,.35,14.03)
  m.box(tile(12,7),58.9,3.214,13.77,53,.336,33)
  m.box(tile(12,7),67.52,3.192,-11.601,35.82,.352,21.63)
  m.box(new T.MeshLambertMaterial({map:repeated(art.paving,9,7)}),117.464,.106,7.55,43,.193,65)
  m.box(tile(7,3),139.835,.093,0,33.1,.205,20)
  for(const [a,b] of shaTinRamps) {
    const c=Math.cos(shaTinAxis.yaw),s=Math.sin(shaTinAxis.yaw)
    const u=(a.x-shtA3.x)*c-(a.z-shtA3.z)*s,v=(a.x-shtA3.x)*s+(a.z-shtA3.z)*c
    const span=(b.x-a.x)*c-(b.z-a.z)*s,rise=b.y-a.y, count=Math.ceil(Math.abs(rise)/.146)
    for(let j=0;j<count;j++) {
      const t=(j+.5)/count,x=u+span*t,y=a.y+rise*t
      m.box('#727980',x,y-.243,v,span/count,.486,5.92)
      m.box('#9da6ac',x,y-.016,v,span/count-.01,.032,5.92)
      m.box('#e9bb57',x-Math.sign(rise)*span/count*.39,y+.004,v,.033,.008,5.92)
    }
    for(const side of sides) {
      const z=v+side*2.78,r=Math.atan2(rise,span),l=Math.hypot(span,rise)
      m.box(steel,u+span/2,a.y+rise/2+.487,z,l,.923,.166,0,0,r)
      m.box('#393845',u+span/2,a.y+rise/2+.957,z,l,.069,.174,0,0,r)
      m.box(lit,u+span/2,a.y+rise/2+.874,z-side*.086,l,.047,.019,0,0,r)
    }
  }
  m.finish(scene,'Sha Tin · civic terraces and stair flights')
}

export function shaTin(scene:T.Object3D,art:Art) {
  const world=new T.Group()
  scene.add(world)
  const root=new T.Group()
  root.position.set(shtA3.x,0,shtA3.z)
  root.rotation.y=shaTinAxis.yaw
  world.add(root)
  pedestrianSpine(root,art)
  plaza(root,art)
  civic(root)
  skyline(root)
  const river=riverfront(root)
  const activity=shaTinLife(root,world,art)
  const route=shaTinPaths.flat()
  const shoppers=stream(world,art,'Sha Tin · shoppers',route,17,1)
  const commuters=stream(world,art,'Sha Tin · commuters',route,18,-1)
  const rest=[[143.16,31.106],[149.38,26.913],[155.6,22.72]].map(([x,z],i)=>({
    person:actor(root,art,(i+2)%4,1.73),x,z,
  }))
  return (p:Point,yaw:number,time=0,hour=13,rain=false,day=0)=>{
    world.visible=gap(p,shtA3)<=260
    if(!world.visible)return 0
    const late=hour<7||hour>22
    river(time,hour)
    for(const {person,x,z} of rest){
      if(late||rain)person.hide()
      else person(x,z,'right',0,false,.748,yaw-shaTinAxis.yaw,true,false)
    }
    return activity(time,yaw,hour,day,rain)+
      shoppers(time,late?3:rain?7:17,rain,yaw)+commuters(time,late?4:rain?9:18,rain,yaw,true)+
      (late||rain?0:rest.length)
  }
}
