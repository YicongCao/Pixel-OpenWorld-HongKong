import * as T from 'three'
import {Module,print,label,repeated,seeded,type Art} from './art'
import {roundel} from './railModels'
import {mkkB,preB2} from './princeLayout'
const steel='#4e5d66',black='#28323b',chalk='#e4dfcf',sand='#bca38c',warm='!#ffdfaf'
const pi=Math.PI,sides=[-1,1],colours=['#b54a43','#347671','#d99442','#54839b','#9e5964','#568572']
const outer=['#c4aba1','#c5b68c','#98b1ae','#bbb9ae','#d3c99f','#bb9a86']

// B is flush with the bus deck. B2 opens on a short flight, facing south
// on Sai Yeung Choi Street. Only model the publicly visible thresholds.
function entrances(scene:T.Group){
  const m=new Module(),logo=roundel()
  m.box('#636576',0,4.37,-6.88,29,9,6)
  m.box('#b4bfc0',0,.027,-2.7,17.7,.057,3.89)
  for(let i=-7;i<=7;i++){
    m.box(i%3?'#cea279':'#46505c',i*.918,1.51,-3.75,.876,2.874,.15)
    for(let j=0;j<5;j++)m.box(j%3===0?warm:chalk,i*.918,.496+.418*j,-3.589,.729,.142,.19)
    m.box(i%2?warm:'!#c9f3fb',i*.918,2.73,-3.6,.828,.312,.229)
  }
  for(let k=-9;k<=9;k++)m.box('#6e5749',k*.692,3.241,-2.65,.282,.139,3.5)
  for(const s of sides){
    m.box('#f5f0d9',s*6.17,1.81,-1.93,1.81,3.63,2.16)
    for(let i=0;i<5;i++)m.box('#bea98e',s*6.17,.648*i+.44,-.825,1.8,.034,.053)
    m.box('#506b35',s*5.592,1.45,-.774,.62,2.8,.114)
    m.panel(print(label('B','','#faf9ea','#52753b',128)),s*5.592,2.524,-.707,.557,.57)
    m.pipe('#deceba',s*3.798,1.88,-1.04,.39,3.76)
    m.pipe(steel,s*3.798,.121,-1.04,.43,.24)
    m.box('!#fffbdc',s*2.26,3.136,-2.69,.238,.091,2.89)
    m.box(steel,s*2.98,1.965,-2.21,.088,1.9,.116)
    m.box('#173d49',s*2.98,2.353,-2.181,1.271,.617,.094)
    m.box(warm,s*2.98,2.38,-2.12,1.09,.261,.036)
  }
  m.box('#c8b8a5',0,3.81,-2.26,16.2,.419,4.18)
  m.box('#f9f4e4',0,3.176,-.693,11.64,.754,.328)
  m.panel(logo,-2.52,3.167,-.513,.593,.593)
  m.panel(print(label('旺角東站  Mong Kok East Station','','#242433','#f4efdd',1100)),.467,3.171,-.518,5.232,.584)
  m.box('#8d9994',0,5.35,-.83,18.49,2.73,.42)
  for(let i=-8;i<=8;i++){
    m.box('#627683',i*1.024,5.32,-.58,.97,2.28,.21)
    m.box('#47606a',i*1.024,5.765,-.451,.98,.961,.059)
    m.box(sand,i*1.024,4.98,-.45,.997,.041,.049)
  }
  m.box(chalk,0,4.094,-.49,18.74,.376,.924)
  m.box('#d0a056',0,4.039,-.006,18.82,.102,.069)
  m.finish(scene,'Prince · MKK entrance',mkkB.x,mkkB.z).position.y=mkkB.y
  const soffit=new Module()
  for(const s of sides){
    soffit.pipe('#e7dfd2',s*4.72,1.988,2.67,.36,3.85)
    soffit.box('#f6ecda',s*4.72,.1,2.67,.56,.2,.56)
    soffit.box('#dcdcca',s*4.72,3.77,2.83,.39,.421,6.347)
  }
  soffit.box(chalk,0,3.96,2.73,16,.31,6.24)
  for(let i=-3;i<=3;i++)soffit.box('!#ffffe4',i*1.86,3.77,2.67,.179,.045,5.28)
  soffit.finish(scene,'Prince · canopy',mkkB.x,mkkB.z).position.y=mkkB.y

  const p=new Module()
  p.box('#322439',0,1.99,-3.11,3.66,3.8,3.29)
  for(let i=0;i<6;i++){
    p.box(i%2?'#bbb9b9':'#c9c3c2',0,.07+.141*i,-.63-.239*i,3.109,.144,.258)
    p.box('#5a5770',0,.144+.141*i,-.562-.239*i,3.082,.01,.038)
  }
  p.box('#171628',0,1.889,-1.663,2.73,2.14,.229)
  for(const s of sides){
    p.box('#7e637d',s*1.631,2,-2.855,.29,3.911,4.34)
    p.box('#909395',s*1.589,.594,-.79,.217,1.153,1.32)
    p.box(steel,s*1.433,1.195,-.901,.067,.063,1.952,.479)
    p.box('#bab3a8',s*1.804,2.035,-1.119,.162,3.719,1.91)
  }
  p.box('#897987',0,3.65,-2.42,3.93,.29,4.395)
  p.box('#24253e',0,3.27,-.46,3.914,.461,.528)
  p.box(warm,0,2.965,-1.16,2.391,.076,.107)
  p.panel(logo,-1.625,3.296,-.179,.295,.297)
  p.panel(print(label('太子站  Prince Edward Station','','#fff8ef','#32374d',1040)),0,3.305,-.179,2.722,.301)
  p.panel(print(label('B2','','#fff8ef','#2e4662',169)),1.628,3.29,-.181,.399,.332)
  p.box('#cacbc4',1.141,4.314,-.84,1.122,1.122,.324)
  p.panel(logo,1.141,4.314,-.656,1.024,1.024)
  p.finish(scene,'Prince · PRE steps',preB2.x,preB2.z,pi/2).position.y=preB2.y
}

export function princeFront(scene:T.Group,art:Art){
  entrances(scene)
  const rand=seeded(5405)
  const mosaic=new T.MeshLambertMaterial({map:repeated(art.mosaic,3.7,6.22),color:'#cabcaf'})
  function block(x:number,z:number,yaw:number,w:number,n:number,k:number,plinth=0,depth=9.2){
    const m=new Module(),h=n*2.692,skin=outer[k%6],ac=colours[(k+3)%6],business=k%4===1
    const high=h+plinth,base=4.05+plinth
    m.box(k%5?skin:mosaic,0,base+h/2,-depth/2,w,h,depth)
    m.box(steel,0,base/2,-depth*.68,w,base,depth*.654)
    // Rear-facing service cores alongside the interchange have narrower bays
    // than the tenements. Leave room for a pedestrian recess at ground level.
    if(plinth>0)for(let j=0;j<5;j++){
      const q=(j-2)*w/5
      m.box(j%2?'#597b80':'#485e6f',q,plinth*.49,-.81,w/5-.085,plinth*.911,.21)
      m.box('#a89a85',q+w/10,plinth*.49,-.532,.168,plinth*.988,.936)
      m.box('#93b3ac',q,plinth*.755,-.661,w/5-.229,.37,.079)
      m.box(warm,q,plinth*.952,-.579,w/5-.558,.064,.084)
      for(let c=0;c<3;c++)m.box('#515963',q,plinth*.332+c*.16,-.679,w/5-.121,.041,.094)
    }
    m.box(black,0,base/2,-1.637,w-.018,base,.342)
    m.box('#9c9082',0,base+.268,.016,w+.124,.496,.239)
    const bays=Math.max(2,Math.round(w/(business?2.295:3.045)))
    for(let i=0;i<Math.min(n,9);i++){
      const y=base+1.615+i*2.692
      if(business)m.box('#3f5961',0,y,-.015,w,2.36,.219)
      for(let j=0;j<bays;j++){
        const a=(j+.5-bays/2)*w/bays,b=w/bays-(business?.096:.34)
        m.box(rand()<.12?'!#ba925c':rand()<.56?'#536d78':'#405660',a,y,.141,b,business?2.04:1.69,.168)
        m.box(business?'#97aaa8':skin,a,y+.005,.253,.066,1.7,.061)
        if(business)continue
        m.box(rand()<.64?'#7c979a':'#b6a38f',a,y+.42,.245,b-.12,.217,.043)
        m.box('#d7ceb3',a,y-.881,.23,b+.166,.148,.4)
        if(rand()<.44){
          m.box('#b1ab98',a-.327,y-.868,.49,.86,.515,.477)
          m.box(steel,a-.448,y-.853,.739,.461,.386,.023)
          m.box('#87908e',a-.448,y-.853,.752,.325,.222,.023)
        }
      }
      if(i%3===1&&!business){
        m.box('#917464',0,y-1.049,.446,w,.159,.878)
        m.box('#546266',0,y-.47,.9,w,.053,.051)
        for(let j=-w/2+.1;j<w/2;j+=.445)m.box('#697674',j,y-.734,.9,.039,.538,.059)
      }
    }
    for(const s of sides){
      m.box('#91928c',s*(w/2-.175),base/2,.039,.354,base,.438)
      m.box('#b7b29e',s*(w/2-.171),base+h*.5,.189,.072,h,.163)
      m.box(steel,s*w*.342,high+4.325,-depth/2,1.56,1.641,1.689)
    }
    if(plinth<.3){
      const slots=Math.max(2,Math.floor(w/3.9))
      const width=(w-.59)/slots
      for(let j=0;j<slots;j++){
        const x=(j+.5-slots/2)*width
        const open=(k*7+j)%5!==2
        m.box(open?'#856849':'#565865',x,1.726,-1.095,width-.116,3.172,.12)
        m.box('#7d726a',x-width/2,1.94,-.5,.155,3.91,1.095)
        m.box(black,x,3.566,.062,width-.052,.715,.498)
        if(open){
          m.box('!#edc88f',x,3.006,-.42,width-.292,.071,.14)
          for(let i=0;i<3;i++){
            const y=.674+.676*i
            m.box('#c0a075',x,y,-.705,width-.314,.087,.662)
            for(let c=0;c<6;c++)m.box(colours[(i+j+c+k)%6],x+(c-2.5)*(width-.65)/6,y+.232,-.666,
              (width-.876)/6,.17+rand()*.327,.384)
          }
          m.box(ac,x,3.603,.339,width-.07,.558,.094)
          if((k+j)%3===1){
            for(const s of sides){
              m.box('#7d5644',x+s*(width/2-.364),1.596,.015,.163,2.725,.217)
              m.box('#ddd0a9',x+s*.173,1.49,.161,.045,.591,.084)
            }
            m.box('#665343',x,1.071,.161,width-.512,.053,.074)
          }
          if(k%4===1){
            m.box('#c7b093',x,.482,.23,width-.453,.51,.263)
            for(let c=0;c<9;c++)m.box(c%3===1?'#597548':'#78934a',x+(c-4)*(width-.706)/9,
              .815+rand()*.092,.265,.412,.23+rand()*.347,.361)
          }
          m.box(warm,x,3.819,.407,width-.11,.039,.051)
          if(j===0){
            m.box(ac,x,3.214,.614,width,.079,1.283,.276)
            m.box(ac,x,2.986,1.235,width,.214,.073)
            for(let c=0;c<6;c++)m.box(chalk,x+(c-2.5)*width/6,3.258,.625,width/12,.022,1.259,.276)
          }
        }else{
          m.box('#888c88',x,1.538,-.08,width-.09,2.94,.149)
          for(let i=0;i<19;i++)m.box('#666970',x,.338+i*.143,.012,width-.132,.032,.05)
        }
      }
    }else{
      for(let i=0;i<4;i++)m.box(i%2?'#728282':chalk,0,plinth+1.044+i*.768,.007,w,.747,.127)
    }
    m.finish(scene,'Prince · facade',x,z,yaw)
  }
  function row(a:number,b:number,fixed:number,yaw:number,start:number,n:number,plinth=0){
    const count=Math.ceil((b-a)/14),width=(b-a)/count
    for(let i=0;i<count;i++){
      const p=a+(i+.5)*width,y=n+(i*3+start)%4
      block(Math.abs(Math.sin(yaw))>.1?fixed:p,Math.abs(Math.sin(yaw))>.1?p:fixed,yaw,width-.149,y,start+i,plinth)
    }
  }
  // Argyle Street's south pavement and its three side streets.
  row(-995,-980.62,-275.95,0,4,7)
  for(const [i,[a,b]] of [[-290.84,-275.96],[-318.97,-297.14],[-338,-324.3],[-386,-358.6]].entries()){
    row(a,b,-994.61,-pi/2,i*3,6)
  }
  row(-385,-359,-1010,pi/2,5,8)
  row(-1034,-1008,-361,0,6,8)
  row(-994,-970,-359.6,0,2,7)
  row(-336,-301,-1010,pi/2,4,6)
  row(-289,-273,-1010,pi/2,2,8)
  row(-997,-977,-264.97,pi,1,6)
  row(-1114,-1034,-356.7,0,3,9,6.02)
  row(-1079,-1012,-327.33,pi,4,6)
  row(-1138,-1108,-333.7,0,5,8,4.92)
  row(-1162,-1146,-326.18,0,4,13)
  row(-1207,-1162,-329.7,0,4,9,4.92)
  row(-1162,-1148,-299.33,0,1,6)
  row(-318.18,-294,-1136.24,-pi/2,3,7)
  row(-318.38,-303.94,-1147.93,pi/2,4,8)
  row(-1227.11,-1147,-282.7,pi,3,6)
  // The Fa Yuen street bazaar runs south from Prince Edward Road West.
  row(-1232,-1196,-270.3,0,1,7)
  row(-1232,-1196,-260.54,pi,3,7)
  for(const [i,[a,b]] of [[-283.59,-270.63],[-259.93,-236.51],[-232.59,-212.95]].entries())
    row(a,b,-1228.59,-pi/2,i*3,7)
  row(-291,-192,-1246.51,pi/2,3,6)
  row(-1232.19,-1204,-201.94,pi,2,9)
  row(-1219,-1198,-214.79,0,3,5)
  // Queuing frontage on the west of the school site, not a shop row.
  const wall=new Module()
  wall.box('#866f64',-1193,.684,-297.15,58.6,1.168,.417)
  wall.box('#b2a38d',-1193,1.35,-297.15,58.69,.168,.527)
  wall.box('#aa9876',-1192,.346,-299.28,57,1.12,3.76)
  for(let i=0;i<22;i++){
    const x=-1164.15-i*2.779
    wall.box('#4c7659',x,1.375,-298.51,2.92,.876,1.343)
    wall.box('#466454',x,2.049,-297.21,.062,1.654,.06)
    wall.box('#466454',x,2.734,-297.21,2.834,.063,.061)
  }
  wall.finish(scene,'Prince · fence')
  for(const [i,x] of [-1176,-1202,-1228].entries())block(x,-301.57,0,23.67,4,i+9)
  const names=[
    [-1071.22,-356.68,13.91,0,'旺角政府合署','Mong Kok Government Offices'],
    [-1123.86,-333.39,9.36,0,'新世紀廣場','MOKO'],
    [-1228.59,-278.85,3.56,-pi/2,'嘉爵大廈','Kar Tseuk Building'],
    [-1228.59,-221.15,3.56,-pi/2,'別樹一居','Bijou Court'],
  ] as const
  for(const [x,z,y,yaw,n,e] of names){
    const sign=new Module()
    sign.box('#413c3e',0,y,.296,4.869,1.125,.278)
    sign.panel(print(label(n,e,'#fcf3d2','#304751',540)),0,y,.45,4.764,.982)
    sign.finish(scene,'Prince · building plate',x,z,yaw)
  }
}
