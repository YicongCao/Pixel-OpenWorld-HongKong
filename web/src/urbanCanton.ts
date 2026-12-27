import * as T from 'three'
import { Module, type Art, label, paint, print, seeded } from './art'
import { type Fixtures, eaves, cooling, combined } from './urbanFronts'
import { ground, junction } from './walk'
import { market } from './haiphongLayout'

const half=Math.PI/2, metal='#354045', ivory='#ddd2b6', brass='#ad8552'
const leaf=new T.IcosahedronGeometry(.5)
const both=[-1,1]

// The side returns turn through a real right angle. They terminate before
// the first vehicle lane on Haiphong Road and behind the posts on Peking Road.
function folded(m:Module,k:Fixtures,width:number,green:boolean){
  const n=Math.floor(width/2.7)
  const wall=green?'#a7ada2':'#bf957a',trim=green?'#275652':'#69353a'
  m.box(wall,0,7.47,-.37,width,14.94,.72)
  for(let i=0;i<n;i++){
    const w=width/n,x=(i+.5-n/2)*w
    m.box(trim,x,1.34,.018,w-.18,2.68,.17)
    if(i===1){
      m.panel(k.rooms[1],x,1.42,.113,w-.34,2.46)
      for(const s of both)m.box(brass,x+s*.1,1.19,.194,.042,1.09,.072)
      m.box(metal,x,1.37,.139,.053,2.67,.079)
    }else{
      for(let j=0;j<16;j++)m.box(j%3?'#68726b':'#79827b',x,.146+j*.163,.147,w-.3,.143,.095)
      m.box(metal,x,.071,.176,w-.27,.092,.152)
    }
    for(let j=0;j<4;j++){
      const y=4.57+3.04*j
      m.panel(k.rooms[(i+j+(green?1:0))%3],x,y,.03,w-.37,1.93)
      for(const s of both)m.box(iron(s),x+s*w*.31,y,.108,.052,2.02,.144)
      m.box(ivory,x,y-1.04,.12,w-.29,.17,.421)
      if((i+j)%2===0)cooling(m,k,x+.22,y-.57,.034)
    }
    m.pipe('#79614f',x-w/2+.067,7.26,.163,.135,14.52)
    for(let j=0;j<12;j++)m.box(metal,x-w/2+.067,.72+j*1.18,.163,.169,.057,.196)
  }
  m.box(metal,0,2.96,.032,width,.64,.32)
  eaves(m,k,0,3.33,.07,width,trim)
}
const iron=(side:number)=>side>0?'#67665f':'#454742'
function planter(m:Module,x:number,y:number,z:number,w:number,seed:number){
  const rand=seeded(seed)
  m.box('#886044',x,y+.17,z,w,.34,.39)
  m.box('#c99366',x,y+.32,z,w+.02,.07,.47)
  for(let i=0;i<w*12;i++){
    const green=['#214740','#3f6c4c','#677e36','#849b47'][i%4]
    m.add(leaf,green,x+(rand()-.5)*w,y+.42+rand()*.24,z+(rand()-.35)*.41,.25,.42,.31,rand(),rand(),rand())
    if(i%3===1)m.add(leaf,i%2?'#e88455':'#ebba52',x+(rand()-.5)*w,y+.62,z+.14,.12,.14,.13)
  }
}

function peking(root:T.Group,k:Fixtures){
  const m=new Module()
  m.panel(k.tiles,0,.017,-3.83,9.66,7.65,-half)
  // A recessed working entrance, open in front of the service roller shutter.
  m.box('#785441',0,1.78,-7.51,9.69,3.56,.22)
  for(const s of both){
    m.box('#8f7360',s*4.69,2,-3.68,.28,4.01,7.37)
    for(let j=0;j<7;j++)m.box(ivory,s*4.513,.31+j*.461,-3.58,.076,.054,7.33)
    m.box('#275857',s*3.46,1.47,-7.33,1.91,2.94,.19)
    m.panel(k.rooms[s>0?0:1],s*3.46,1.87,-7.212,1.72,1.94)
    for(let j=-2;j<=2;j++)m.box(metal,s*3.46+j*.28,1.88,-7.14,.041,1.96,.07)
    m.box('#504949',s*2.28,1.65,-7.26,.21,3.3,.26)
    for(let i=0;i<5;i++)m.box('#e9ac47',s*2.28,.21+.34*i,-7.109,.202,.155,.041,0,0,s*.38)
    m.box(k.lamp,s*2.78,3.35,-4.61,1.56,.079,.18)
    m.box('#526262',s*4.23,1.73,-.22,.58,3.46,.51)
    m.panel(k.board,s*4.23,1.58,.053,.494,.882)
    m.box('#548474',s*4.23,3.18,.112,.41,.28,.19)
    m.box(k.lamp,s*4.23,3.108,.181,.31,.056,.21)
  }
  for(let i=0;i<16;i++)m.box(i%2?'#6a787c':'#7c8b8c',0,.102+i*.186,-7.276,4.38,.168,.14)
  m.box('#193d3e',0,3.43,-7.18,4.5,.8,.26)
  m.box('#325153',0,3.51,-5.017,3.77,.849,.341)
  m.panel(k.delivery,0,3.533,-4.82,2.83,.787)
  for(const s of both){
    m.box('#cdb57b',s*1.77,3.53,-4.823,.071,.813,.041)
    m.box(k.lamp,s*1.54,3.536,-4.811,.069,.59,.046)
  }
  m.panel(k.delivery,0,3.43,-7.038,2.17,.675)
  m.box('#665250',0,3.862,-6.37,9.69,.41,2.33)
  for(const s of both){
    m.box('#374f51',s*3.547,3.75,-2.94,2.55,.44,5.78)
    for(let i=0;i<7;i++)m.box(ivory,s*3.547,3.977,-.35-.801*i,2.77,.059,.081)
    m.box(k.lamp,s*3.574,3.49,-.14,2.53,.074,.14)
    m.box('#cbac87',s*4.693,7.58,-3.46,.31,8.11,6.82)
    for(let i=0;i<3;i++){
      const y=5.17+2.92*i
      m.box('#364b51',s*4.49,y,-3.82,.125,1.76,5.77)
      for(let j=0;j<5;j++)m.box(ivory,s*4.41,y,-1.63-.99*j,.15,1.81,.067)
      m.box(ivory,s*4.37,y-.97,-3.82,.49,.15,6.27)
    }
  }
  for(let i=0;i<6;i++)m.box(i%2?'#989b8d':'#787868',-.68,.026,-1.48-i*.52,3.16,.012,.101)
  m.panel(k.wet,0,.041,-4.8,4.67,5.99,-half)
  m.panel(k.wet,0,.024,-1.7,9.74,5.93,-half)
  m.finish(root,'Urban · Peking loading court',142.44,-24)
  const upper=new Module()
  upper.box('#b3a48c',0,10.74,-2.03,11.98,13.21,4)
  for(let j=0;j<4;j++){
    const y=5.66+j*3.08
    for(let i=-2;i<=2;i++){
      upper.panel(k.rooms[(j+i+2)%3],i*2.3,y,.011,2.07,2.14)
      upper.box('#9e9178',i*2.3,y-1.12,.28,2.33,.21,.669)
      upper.box(metal,i*2.3,y-.28,.59,2.33,.084,.082)
      for(let j=-4;j<=4;j++)upper.box(metal,i*2.3+j*.24,y-.657,.59,.037,.7,.053)
      if((j+i)%3===0)cooling(upper,k,i*2.3,y-.39,.61)
      else if(j===0)planter(upper,i*2.3,y-.97,.37,1.57,44+i)
    }
  }
  upper.finish(root,'Urban · Peking balcony',142.44,-30.08)
  // Continue the high garden behind the granite return; the foreground
  // shrubs are kept low so that its gate and lower arcade stay readable.
  const terrace=new Module()
  terrace.box('#b29776',0,1.56,-2.54,11.04,3.12,5.21)
  terrace.panel(k.tiles,0,3.113,3.26,10.04,13.97,-half)
  for(let i=-2;i<=2;i++){
    const x=i*2.41
    terrace.box('#c89468',x,5.96,-1.34,2.431,7.31,2.6)
    terrace.panel(k.rooms[i%2===0?0:2],x,5.84,.04,1.97,3.45)
    for(let j=-2;j<=2;j++)terrace.box('#7a6958',x+j*.384,5.84,.136,.083,3.48,.15)
    terrace.box(ivory,x,7.76,.14,2.44,.2,.56)
    for(const y of [8.12,8.94,9.63])terrace.box('#deb493',x,y,.099,2.45,.16,.52)
    for(let j=0;j<4;j++)terrace.box('#795a41',x+(j-1.5)*.38,8.49,.07,.199,.49,.13)
    terrace.box('#b17e57',x+1.14,5.67,.08,.19,5.82,.61)
    terrace.box(brass,x,3.83,.71,2.45,.137,1.5)
    terrace.box(k.lamp,x,3.758,1.31,2.08,.048,.098)
    planter(terrace,x,3.89,1.18,2.4,91+i)
  }
  for(let j=0;j<4;j++){
    const z=2.19+j*2.81
    terrace.box('#9b7b55',-1.13,3.25,z,6.44,.281,2.49)
    for(let i=-2;i<=2;i++)planter(terrace,-1.13+i*1.21,3.38,z,1.19,32+j*6+i)
    terrace.box('#917755',-4.42,3.65,z,.17,.97,.21)
    terrace.box(k.lamp,-4.42,4.21,z,.23,.26,.29)
    terrace.box(metal,-4.42,4.36,z,.34,.055,.34)
  }
  for(let j=0;j<3;j++)planter(terrace,-2.84+j*2.35,3.12,1.29,2.29,15+j)
  for(let i=0;i<24;i++)terrace.add(leaf,i%2?'#466634':'#748945',-4.31,3.8+i%3*.104,
     1.24+i*.44,1.12,.84,.92,0,i*.67)
  terrace.finish(root,'Urban · garden landing',151.31,-23.98)
  const east=new Module()
  folded(east,k,7.9,true)
  east.finish(root,'Urban · Peking return',136.95,-20.06,half)
  const lip=new Module()
  for(const s of both){
    const x=141+s*3.76,z=s>0?-12.02:-15.49
    lip.pipe('#474a49',x,2.21,z,.111,4.42)
    lip.box(metal,x,4.08,z,.48,.75,.48)
    lip.box(k.lamp,x,4.08,z,.495,.535,.501)
    lip.box('#6d5b40',x,4.53,z,.61,.125,.61)
    lip.box(metal,x,.19,z,.32,.38,.32)
    lip.panel(k.wet,x-s*.12,.015,z,2,5.1,-half)
  }
  for(const s of both)gutter(lip,141+s*3.237,-15.74,15.18)
  lip.finish(root,'Urban · Peking lamps')
}

function gutter(m:Module,x:number,z:number,length:number){
  m.box('#847d71',x,.008,z,.372,.012,length)
  m.box(metal,x,.017,z,.262,.009,length)
  for(let j=0;j<length/.14;j++)m.box('#737a73',x,.024,z-length*.5+j*.14,.247,.009,.046)
  for(const s of both)m.box('#b29c80',x+s*.143,.021,z,.024,.016,length)
}
function haiphong(root:T.Group,k:Fixtures,art:Art){
  for(const s of both){
    const m=new Module()
    folded(m,k,5.63,s<0)
    const x=junction+3.062*s
    m.finish(root,'Urban · Haiphong return',x,-20.995,-s*half)
  }
  // Repeat the verified building names, not an assumed tenant. Hand-drawn
  // projecting blades use different mounting depths and lamp colours.
  const back=new Module()
  for(const s of both){
    const x=junction+s*(s<0?1.939:2.29),z=s<0?-11.32:-14.42
    const colour=s<0?'#83314a':'#254655'
    const plate=print(paint(92,366,c=>{
      c.fillStyle=colour;c.fillRect(0,0,92,366)
      c.fillStyle=s<0?'#ffe2a8':'#dcf4ee'
      c.font='bold 65px "PingFang HK",sans-serif';c.textAlign='center'
      Array.from(s<0?'帝國大廈':'新港中心').forEach((word,i)=>c.fillText(word,46,79+80*i))
    }))
    back.box(colour,x,5.39,z,1.087,3.916,.39)
    back.panel(plate,x,5.39,z+.202,.946,3.754)
    for(const a of both){
      back.box(k.lamp,x+a*.503,5.39,z+.205,.04,3.92,.059)
      const y=5.39+a*1.91
      back.box(brass,x,y,z+.204,1.138,.068,.055)
      back.box(metal,x+s*.841,y,z,.761,.135,.163)
      back.box(metal,x+s*.837,y-a*.177,z,.794,.055,.075,0,0,-.41*s*a)
    }
    gutter(back,junction+s*2.13,-12.79,12.34)
    back.panel(k.wet,x-s*.29,.034,z,3.58,4.7,-half)
    for(let j=0;j<5;j++){
      const u=junction+s*2.746,v=-7.76-j*2.22
      back.box(metal,u,2.88,v,.205,.132,1.67)
      back.box(k.lamp,u-s*.065,2.829,v,.18,.12,1.54)
    }
  }
  for(let j=0;j<6;j++){
    const z=-9.5-j*1.38
    back.box('#988673',junction,.011,z,2.92,.016,.059)
    back.box('#bba58b',junction-.042,.01,z+.074,2.99,.014,.059)
  }
  // The far edge is a park, not a wall closing the turn onto the street.
  const map=art.items.clone()
  map.repeat.set(657/1330,569/1182);map.offset.set(41/1330,1-618/1182)
  const foliage=new T.MeshLambertMaterial({map,alphaTest:.52,side:T.DoubleSide})
  for(let i=0;i<3;i++){
    const x=17.7+i*2.49
    back.pipe('#6b5741',x,2.57,-26.1-i*1.54,.22,5.14)
    for(const a of [-.74,.32])back.panel(foliage,x,5.22+i*.32,-26.1-i*1.54,5.6,5.1,-.29,a)
  }
  for(let i=0;i<4;i++)planter(back,19.3+i*1.33,.04,-25.4,1.31,23+i)
  back.finish(root,'Urban · Kowloon Park returns')
  const grove=new Module()
  for(let i=0;i<8;i++){
    const x=i*2.32
    grove.box('#795b4a',x,1.12,-6.41,2.32,2.24,2.21)
    grove.box('#b9a284',x,2.28,-6.16,2.34,.25,2.83)
    grove.box('#455643',x,2.78,-5.46,2.32,.12,.121)
    for(let j=-2;j<=2;j++)grove.box('#444a43',x+j*.456,2.59,-5.46,.067,.59,.073)
    for(let j=0;j<4;j++)grove.add(leaf,['#588047','#779546','#527340','#869845'][j],
      x-.88+j*.58,2.74+j*.113,-6.73,2.22,1.41,1.58)
    if(i%2===0){
      grove.pipe('#574639',x,4.37,-7.1,.29,4.5)
      grove.panel(foliage,x,6.39,-7,6.62,5.56,-.28,-.41)
    }
  }
  grove.box('#375951',4.88,1.39,-5.19,5.33,1.12,.22)
  grove.panel(print(label('九 龍 公 園','KOWLOON PARK','#efe7c2','',420)),4.88,1.41,-5.063,4.63,.987)
  grove.finish(root,'Urban · Kowloon Park upper edge',market.x,market.z,market.yaw)
}

// Add tactile detail exactly on the private side of the existing entrance
// planes. The original names and displays remain visible.
function ordinary(root:T.Group,k:Fixtures,centre:number,wide:boolean){
  const m=new Module()
  const entrances=wide?[118.35,124.18]:[-31.22,-24.22]
  for(const [i,x] of entrances.entries()){
    const c=x-centre,edge=c-(wide?1.18:.936)
    m.box('#4b4542',edge,1.311,.105,.326,.96,.135)
    m.panel(k.board,edge,1.31,.179,.305,.86)
    m.box('#ad8354',edge,1.831,.096,.37,.097,.19)
    for(const s of both)m.box('#8f7962',c+s*.87,.022,.182,.114,.041,.41)
    m.box('#674534',c,.018,.184,1.61,.031,.419)
    m.box(wide?'#444448':'#867566',c,3.641,.817,2.34,.19,1.71)
    m.box(k.lamp,c,3.522,1.56,2.27,.054,.143)
    if(!wide){
      const plate=i?label('海威商業中心','V.I.P. COMMERCIAL CENTRE','#ffdd91','',366):
        label('中 港 中 心','CHINA HONG KONG CENTRE','#ffe8bf','',366)
      m.box(i?'#653737':'#254246',c,3.329,1.697,2.41,.773,.117)
      m.panel(print(plate),c,3.348,1.769,2.18,.679)
    }
    for(const s of both){
      m.box('#615650',c+s*1.032,3.917,.84,.053,.059,1.66,.317)
      m.box('#ac9984',c+s*1.032,3.748,.83,.039,.05,1.78)
    }
    if(i===0){
      m.box(metal,edge,3.02,.77,.12,.89,1.64)
      for(const d of both)m.panel(k.lift,edge+d*.067,3.01,.852,1.35,.537,0,half*d)
    }
    m.panel(k.wet,c,.019,.693,2.41,3.3,-half)
  }
  if(wide){
    for(const [i,x] of [119.7,125.95].entries()){
      m.box(i?'#774735':'#586161',x-centre,3.05,.29,4.38,.49,.46)
      for(let j=0;j<8;j++)m.box(k.lamp,x-centre+(j-3.5)*.541,2.804,.42,.35,.04,.21)
      for(let j=0;j<6;j++)m.box(metal,x-centre-2.12,4.36+j*.43,.348,.11,.212,.44)
    }
    for(let j=0;j<2;j++)cooling(m,k,121.36-centre,5.24+j*.76,.28)
    for(const [x,w] of [[119.58,4.81],[125.86,6.21]]){
      m.box('#755641',x-centre,3.53,1.11,w,.13,.97)
      for(let j=0;j<11;j++)m.box(j%2?'#775548':'#966a4c',x-centre+w*(j-5)/11,3.618,1.13,w/11-.017,.084,1.117,.14)
      m.box(k.lamp,x-centre,3.427,1.621,w-.11,.051,.071)
    }
    m.box('#3e5b54',125.95-centre,3.201,1.735,6.06,.709,.221)
    for(const x of [123.03,128.87])m.box(brass,x-centre,3.195,1.879,.063,.675,.085)
    m.panel(print(label('松鳳商業大廈','CHUNG FUNG COMMERCIAL BUILDING','#ffe1ad','',512)),125.95-centre,3.186,1.857,3.91,.636)
    for(const x of [117.28,122.37,129.46])m.pipe('#94765b',x-centre,5.17,.237,.138,3.18)
  }
  m.finish(root,'Urban · directory and lift canopy',centre,-6)
}
function garage(root:T.Group,k:Fixtures){
  const m=new Module()
  for(const s of both){
    m.box(metal,s*1.76,1.31,.064,.41,2.62,.142)
    for(let i=0;i<6;i++)m.box('#d9ad47',s*1.76,.126+i*.403,.149,.364,.199,.055,0,0,s*.29)
    m.box('#6c4541',s*1.64,2.94,.149,.56,.55,.23)
    m.box('!#ec7051',s*1.64,3.028,.276,.29,.186,.034)
  }
  m.box('#41535a',0,4.12,.122,4.17,.911,.41)
  m.panel(k.delivery,0,4.113,.339,2.49,.823)
  for(let i=-4;i<=4;i++)m.box(i%2?'#292c38':'#ffc04d',i*.434,3.556,.136,.434,.181,.274)
  m.box('#1f272c',0,3.12,-2.51,4.196,.154,.33)
  m.box(k.lamp,0,3.043,-2.391,3.411,.075,.105)
  m.finish(root,'Urban · ramp head',90.85,-6)
}

export function cantonReturns(top:T.Group,k:Fixtures,art:Art){
  const parts=[
    {x:141,name:'Peking',make:(r:T.Group)=>peking(r,k)},
    {x:26,name:'Haiphong',make:(r:T.Group)=>haiphong(r,k,art)},
    {x:124,name:'Chung Fung',make:(r:T.Group)=>ordinary(r,k,124,true)},
    {x:-27,name:'Commercial',make:(r:T.Group)=>ordinary(r,k,-27,false)},
    {x:91,name:'Silvercord',make:(r:T.Group)=>garage(r,k)},
  ].map(({x,name,make})=>{
    const root=new T.Group()
    root.name='Canton · '+name+' · details'
    make(root)
    if(root.children.length>1)combined(root)
    root.position.y=ground
    top.add(root)
    return {x,root}
  })
  return (p:{x:number,z:number},eye:T.Vector3,aboard:boolean)=>{
    const show=p.z>=-24&&eye.z>=-3
    for(const {root,x} of parts)root.visible=show&&Math.abs(p.x-x)<(aboard?94:39)&&p.z<17.5
  }
}
