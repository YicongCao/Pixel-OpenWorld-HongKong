import * as T from 'three'
import { Module, label, paint, print, repeated, seeded, type Art } from './art'
import { roundel } from './railModels'
import { stream } from './islandLife'
import { argylePaths } from './argyleLayout'
import type { Node } from './network'
import context from '../../data/blocks/tst-canton-demo/mong-kok-backdrop.json' with {type:'json'}

const pi=Math.PI,iron='#35343d',steel='#a9aab0',coal='#282a38',red='#c12833',stone='#bcaba2'
const gold='#bc956a',sides=[-1,1],glow='!#ffecd2'

// The player reaches the outer landing. Like E2, the covered descent is
// scenery up to the handoff to the station concourse.
function station(root:T.Object3D){
  const m=new Module(),logo=roundel()
  const sign=print(paint(512,104,c=>{
    c.fillStyle='#20334a';c.fillRect(0,0,512,104)
    c.fillStyle='#fffafa'
    c.font='600 60px "PingFang HK", sans-serif';c.fillText('旺角站',14,72)
    c.font='bold 37px Arial';c.fillText('Mong Kok Station',211,71,290)
  }))
  const marker=print(label('D₃','','#faf7e8','#1c3148',134))
  const h=3.61
  m.box(iron,0,h+.11,-3.25,3.448,.212,6.39)
  m.box(steel,0,h+.247,-3.26,3.452,.096,6.595)
  for(let j=0;j<12;j++) {
    m.box('#585861',0,h-.062,-.32-.51*j,3.1,.164,.494)
    m.box('#82807f',0,h+.301,-.32-.51*j,3.24,.06,.049)
    if(j%3===1)m.box(glow,0,h-.182,-.32-.51*j,1.49,.08,.11)
  }
  m.box('#131727',0,1.85,-6.42,3.4,3.42,.15)
  for(let k=0;k<8;k++){
    const u=k<4?k:7-k
    m.box('#988f8a',0,.247+.043*u,-.154-.312*k,3.24,.131+.086*u,.31)
    m.box('#cfad6c',0,.314+.086*u,-.037-.312*k,3.04,.014,.04)
  }
  for(const s of sides){
    m.box(red,s*1.605,1.929,-3.19,.184,3.514,6.38)
    m.box(steel,s*1.61,.856,-3.187,.203,1.32,6.426)
    m.box('#9d1f29',s*1.486,2.45,-3.28,.081,1.98,6.129)
    for(let i=0;i<12;i++)m.box('#951a2a',s*1.708,2.531,-.19-i*.52,.035,2.001,.034)
    m.panel(marker,s*1.361,2.11,.037,.385,.42)
    m.box('#e1d1bb',s*1.382,1.88,-.021,.451,.985,.094)
    for(const j of [0,1]){
      const x=s*(j===0?1.35:.034)
      for(const z of [-.24,-1.34,-2.68])m.pipe(steel,x,.834,z,.061,1.026)
      m.pipe(steel,x,1.321,-.79,.069,1.404,pi/2-.18)
      m.pipe(steel,x,1.302,-2.062,.069,1.493,pi/2+.176)
    }
  }
  m.box(red,0,h-.164,-.053,3.365,.85,.195)
  m.box(steel,0,h-.049,.052,3.292,.627,.057)
  m.box('!#20334a',0,h-.05,.09,3.216,.56,.056)
  m.panel(sign,.288,h-.05,.123,2.574,.53)
  m.panel(logo,-1.315,h-.05,.123,.395,.395)
  m.box('#676563',0,1.289,-4.2,2.999,1.84,.3)
  m.box('!#cf7542',0,1.32,-3.99,2.64,1.19,.131)
  for(let k=0;k<9;k++)m.box(['!#fed97c','!#eb5e4f','!#fabb57'][k%3],-.912+.221*k,1.372,-3.914,.184,.44+k%3*.137,.03,0,0,.3)
  m.finish(root,'MOK · D3',-987.36,-221.689,pi/2)
}

// The pair of returns behind the covered entrance. No tenant is inferred
// from a historical photograph. The shutters retract into the sign box.
function returns(scene:T.Object3D){
  const m=new Module(),face='#bcb2a1',dark='#4a4549',teal='#2d4959'
  const w=10.26,ds=7.19
  const plate=print(label('51','ARGYLE ST','#f1eddf','#34444a',261))
  const poster=print(paint(448,136,c=>{
    c.fillStyle='#842536';c.fillRect(0,0,448,136)
    for(let i=0;i<21;i++){
      c.fillStyle=['#e36b55','#da4844','#ecb277','#992435','#fae6b6'][i%5]
      c.fillRect(i*21,133-(i%5)*22,19,94)
    }
    c.fillStyle='#fee3aa'
    c.beginPath();c.arc(164,48,36,0,2*pi);c.fill()
    for(let i=0;i<4;i++){
      c.fillStyle=i%2?'#b13540':'#6c2639'
      c.fillRect(151+i*8,65-i*6,6,55)
    }
  }))
  m.box(dark,0,10.051,-4.04,w,19.67,6.082)
  m.box(iron,0,1.95,-.821,w,3.39,.39)
  for(let i=-4;i<=4;i++){
    const x=i*1.082
    m.box('#5e5350',x,.821,-.48,.935,1.19,.472)
    m.box(i%3===0?'!#e69c57':'!#e8ce9d',x,1.879,-.463,.892,1.335,.327)
    for(let k=-2;k<=2;k++)m.box(k%2?teal:stone,x+k*.141,1.785,-.269,.124,.576+.13*(i%2),.134)
    m.box(steel,x+.509,1.77,-.171,.055,3.145,.11)
    m.box('#7f6958',x,2.921,-.499,1.057,.46,.849)
    m.box(glow,x,2.721,-.18,.616,.077,.095)
  }
  for(let i=-2;i<=2;i++)m.box('#c3b8ad',i*2.445,1.798,-.249,.248,3.18,1.095)
  for(let floor=0;floor<5;floor++) {
    const y=5.675+3.182*floor
    m.box(face,0,y,-.578,w,3.198,1.037)
    m.box(stone,0,y+1.53,-3.369,w+.29,.182,ds+.414)
    for(let i=-2;i<=2;i++){
      const x=i*1.951
      m.box('#656267',x,y,.01,1.842,2.078,.142)
      for(const s of sides)m.box((i+floor+2)%5===1?'!#b59b71':teal,x+s*.437,y,.053,.805,1.96,.138)
      m.box(steel,x,y+.36,.151,1.735,.059,.095)
      if((floor+i)%3===0){
        m.box(steel,x,y-.832,.368,.874,.421,.676)
        for(let j=-2;j<=2;j++)m.box(dark,x,y-.832+j*.071,.724,.692,.037,.035)
      }
      m.box(dark,-w/2-.03,y,-3.69+i*1.368,.12,2.146,1.28)
      m.box(teal,-w/2-.087,y,-3.69+i*1.368,.134,1.988,1.16)
    }
    m.box('#aeaaa2',4.962,y,.375,.242,3.184,.867)
  }
  m.box('#694d49',0,3.892,-.021,w+.13,1.206,.913)
  m.panel(poster,0,3.941,.472,9.646,1.011)
  m.panel(plate,4.316,2.382,.133,.809,.532)
  m.box(iron,0,4.512,.371,w,.139,1.455)
  for(let i=-7;i<=7;i++)m.box(glow,i*.662,4.408,.891,.237,.051,.149)
  for(let i=0;i<3;i++)m.pipe('#826958',-4.861+i*.135,11.799,.248,.118,14.29)
  // Fold the commercial frontage round the narrow return by the staircase.
  m.box('#514748',5.156,1.924,-3.704,.249,3.417,6.718)
  for(let k=0;k<3;k++){
    const z=-1.295-k*2.13
    m.box(stone,5.32,1.825,z,.118,3.156,2.04)
    m.box(teal,5.389,1.78,z,.056,2.286,1.797)
    for(let i=0;i<5;i++){
      m.box(i%2?'#c58957':'#dba877',5.467,1.082+i*.315,z,.132,.259,1.488)
      m.box(glow,5.531,1.231+i*.315,z,.162,.045,1.528)
    }
    m.box(iron,5.516,3.291,z,.61,.153,2.079)
    m.box(glow,5.693,3.206,z,.094,.043,1.516)
    m.box('#92867a',5.31,6.163,z,.241,4.511,2.017)
    m.box(iron,5.489,6.282,z,.157,3.717,1.764)
    for(const sign of sides)m.box(teal,5.567,6.282,z+sign*.436,.122,3.59,.811)
  }
  m.box('#902f30',5.229,3.771,-3.644,.48,.882,6.93)
  m.panel(poster,5.483,3.787,-3.648,6.798,.767,0,pi/2)
  for(let i=0;i<3;i++){
    const x=5.861+.297*(i%2),z=-3.561+.189*(i%2)
    m.box('#ab7249',x,.428+.41*i,z,.598,.41,.594)
    m.box('#efd6a5',x,.633+.41*i,z,.124,.006,.598)
    m.box('#dac0a0',x+.303,.47+.41*i,z,.019,.137,.357)
  }
  const root=m.finish(scene,'Argyle · corner',-989.93,-223.738)
  const curtain=new Module()
  for(let i=0;i<23;i++){
    curtain.box('#969499',0,-.061-i*.113,0,9.634,.117,.113)
    curtain.box('#75757a',0,-.1-i*.113,.064,9.626,.023,.021)
  }
  curtain.box('#4f4b49',0,-2.673,0,9.676,.125,.193)
  const shutter=curtain.finish(root,'Argyle · shutter',0,.011)
  shutter.position.y=3.044
  return (hour:number)=>{
    const closed=1-T.MathUtils.smoothstep(hour,9.5,10)+T.MathUtils.smoothstep(hour,22.5,23)
    shutter.visible=closed>.001
    shutter.scale.y=Math.max(.001,closed)
  }
}

function plaza(scene:T.Object3D){
  const m=new Module(),w=9.66
  m.box('#4a4447',0,17.71,-4.087,w,35.24,5.89)
  m.box(coal,0,1.844,-1.724,w,3.39,.183)
  for(let i=-3;i<=3;i++){
    const u=i*1.291
    m.box('#555260',u,1.85,-1.279,.084,3.18,.929)
    if(Math.abs(i)>1){
      m.box('#667887',u-.037,1.46,-1.436,1.11,1.834,.095)
      for(let j=0;j<5;j++)m.box('#d7d3c6',u-.037,.965+.269*j,-1.367,1.054,.057,.057)
    }else{
      m.box('#79644e',u,.717,-.976,1.043,.976,.526)
      m.box(steel,u,1.162,-1.13,1.032,.093,.935)
      m.box(glow,u,3.07,-.808,.861,.044,.186)
    }
  }
  for(const s of sides){
    m.box('#cdc5bd',s*4.367,1.845,-.677,.81,3.43,1.54)
    m.box('#dcc9af',s*1.256,1.832,-.499,.411,3.18,1.054)
    m.box(iron,s*1.062,1.876,-.05,.076,3.16,.083)
    m.pipe(gold,s*.335,1.501,.013,.057,.846)
  }
  const sign=print(label('惠 豐 中 心','WAI FUNG PLAZA','#fff8d9','#665b4f',480))
  m.box('#635546',0,3.511,-.19,w,.831,.671)
  m.panel(sign,0,3.523,.166,4.29,.79)
  for(let i=0;i<10;i++){
    const y=3.968+i*3.077
    m.box('#262c38',0,y+1.487,-.595,w,3.079,1.152)
    for(let j=-4;j<=4;j++){
      const x=j*1.055
      m.box(['#415063','#293c52','#4c5561','#263546','#373747'][(j+6+i+i%2)%5],x,y+1.279,-.058,1.013,2.364,.138)
      m.box('#756861',x+.526,y+1.421,.035,.055,2.84,.114)
      if((j+4+i*5)%7===1)m.box('!#d3a969',x,y+1.928,.062,.75,.067,.085)
    }
    m.box(steel,0,y+2.731,.068,w,.086,.177)
    m.box('#8c7766',0,y+2.962,.114,w,.393,.298)
    for(const s of sides) {
      m.box('#444757',s*4.84,y+1.416,-3.391,.097,2.78,6.86)
      m.box('#9d8a75',s*4.83,y+2.966,-3.372,.209,.409,7.126)
    }
  }
  for(let i=-3;i<=3;i++){
    m.box(iron,i*1.06,3.986,.326,.172,.084,.57)
    m.box(glow,i*1.06,3.943,.577,.261,.07,.117,.32)
  }
  // A shallow office lobby, two brass call panels, a directory with
  // backlit floor strips and a wrinkled roller grille at the service door.
  for(const s of sides){
    m.box('#5e5050',s*2.597,1.624,-.104,1.304,2.674,.303)
    m.box('#d9cbb3',s*2.597,1.69,.068,1.095,2.369,.081)
    for(let i=0;i<10;i++){
      m.box(i%3===0?'#845241':'#595254',s*2.597,.688+i*.214,.141,.974,.175,.073)
      m.box(i%3===1?glow:'#c29761',s*2.76,.678+i*.214,.182,.44,.039,.017)
    }
    m.box(gold,s*1.281,1.617,.051,.193,.546,.034)
    m.box('!#fac856',s*1.281,1.715,.078,.087,.073,.021)
    m.box('#426065',s*3.611,1.651,-.121,.759,2.635,.119)
    for(let i=0;i<4;i++)m.box('#94b5ae',s*3.61,.985+i*.531,-.017,.686,.119,.073)
  }
  m.box('#4d4443',5.614,3.166,-5.469,1.762,6.268,1.539)
  for(let i=0;i<7;i++)m.box(steel,5.558,2.136+.195*i,-4.673,1.425,.065,.08)
  for(const s of sides){
    m.pipe('#975c45',5.206+s*.158,4.448,-4.429,.116,8.42)
    m.box('#655854',5.17+s*.155,4.466,-4.418,.481,.096,.233)
  }
  m.box('#41484b',5.393,.634,-2.949,.74,.805,.786)
  m.box('#557055',5.393,1.052,-2.949,.793,.081,.814)
  m.finish(scene,'Argyle · Wai Fung Plaza',-990.14,-211.868,pi)
}

// Recessed shopfronts between Nelson and the plaza. The merchandise and
// lit upper flats are compositions. They do not identify present tenants.
function arcade(scene:T.Object3D,art:Art){
  const rand=seeded(412)
  const clothes=['#eb8675','#80a4ac','#b9bdbe','#d6b47a','#7c8780','#504d68','#c35952']
  const walls=['#a08076','#93a19e','#b6a28e','#c9b79f']
  const tile=new T.MeshLambertMaterial({map:repeated(art.mosaic,2,3),color:'#cfc6bd'})
  const rack=print(paint(160,132,c=>{
    c.fillStyle='#473036';c.fillRect(0,0,160,132)
    for(let j=0;j<5;j++)for(let i=0;i<13;i++){
      c.fillStyle=clothes[Math.floor(rand()*7)]
      const x=12*i+4,y=25*j+12
      c.fillRect(x,y,10,12);c.fillRect(x+2,y-4,6,7)
      c.fillStyle='#ffedbe';c.fillRect(x+3,y+3,4,3)
      c.fillRect(x,y+12,12,1)
    }
  }))
  for(let j=0;j<4;j++){
    const m=new Module(),h=3.803+3.12*[6,10,7,8][j],w=6.383
    m.box(walls[j],0,h/2,-3.166,w,h,4.46)
    m.box(tile,0,h/2+1.868,-.551,w-.011,h-3.42,1.037)
    m.box(iron,0,1.861,-.997,w,3.15,.221)
    for(let i=-1;i<=1;i++){
      const x=2.05*i
      m.panel(rack,x,1.548,-.856,1.919,2.39)
      m.box('#bd8964',x,.437,-.17,1.922,.418,.814)
      m.box(stone,x,.643,-.177,1.96,.124,.892)
      if(i!==0){
        for(let a=-2;a<=2;a++) {
          const u=x+a*.33
          m.box(clothes[Math.floor(rand()*7)],u,.871,.081,.244,.316,.201)
          for(let b=0;b<3;b++)m.box(['#dec4a9','#ad735a','#e2cecb'][b],u,1.171+b*.309,-.481,.234,.27,.191)
          m.box('#fff4cb',u,.896,.186,.16,.075,.021)
        }
      }
      m.box('#624b49',x,2.757,-.271,2.04,.19,1.24)
      m.box(glow,x,2.682,.199,1.627,.084,.051)
      m.box('#a99378',x+.973,1.679,-.341,.124,2.897,1.062)
    }
    m.box(coal,0,3.166,-.112,w,.88,1.49)
    m.box(clothes[(j+1)%7],0,3.231,.65,w-.102,.679,.061)
    for(let i=-8;i<=8;i++){
      m.box(i%2?'#e8d2b1':clothes[j*2],i*.368,3.583,.626,.367,.092,1.256,.184)
      m.box(i%2?'#e8d2b1':clothes[j*2],i*.368,3.38,1.243,.367,.258,.041)
    }
    for(let k=0;k<(h-5)/3.12;k++){
      const y=5.026+3.12*k
      m.box(walls[j],0,y+1.393,.057,w,.284,.407)
      for(let i=-1;i<=1;i++){
        const x=1.996*i
        m.box('#504951',x,y,.086,1.78,2.011,.191)
        for(let a=-1;a<=1;a++){
          const glass=rand()<.169?'!#f0cb88':rand()<.6?'#474957':'#6a777d'
          m.box(glass,x+a*.55,y,.173,.491,1.781,.071)
        }
        m.box(steel,x,y+.46,.198,1.683,.068,.089)
        if(rand()<.54){
          m.box('#776e70',x,y-1.199,.275,1.018,.146,.686)
          m.box('#c7c1b3',x,y-.904,.311,.884,.493,.471)
          for(let a=-2;a<=2;a++)m.box(iron,x-.046,y-.904+a*.074,.56,.613,.032,.028)
        }
      }
    }
    for(let i=0;i<2;i++)m.pipe('#8f725f',-2.984+i*.129,h/2,.201,.081,h)
    m.box('#857c78',0,h+.148,-2.63,w,.341,5.89)
    m.pipe('#899999',1,h+1.019,-3.72,1.956,1.65)
    m.pipe(steel,1,h+1.881,-3.72,2.04,.106)
    m.finish(scene,'Argyle · shop '+j,-961.413-j*6.396,-211.826,pi)
  }
}

function kerbs(scene:T.Object3D,solid:T.Object3D,art:Art) {
  const m=new Module()
  const pavers=new T.MeshLambertMaterial({map:repeated(art.paving,8,1)})
  for(const z of [-213.717,-221.607]){
    m.box(pavers,-976.79,.189,z,40.681,.056,3.495)
    m.box('#d2994b',-976.32,.226,z,39.244,.014,.229)
    for(let j=0;j<9;j++){
      const x=-958.826-j*4.442,s=z<-217?1:-1
      m.box('#916f50',x,.235,z,.083,.008,.219)
      m.box('#756b61',x,.227,z+1.422*s,.704,.022,.354)
      for(let i=-2;i<=2;i++)m.box(iron,x+i*.102,.24,z+1.422*s,.057,.007,.21)
    }
  }
  for(let j=0;j<9;j++) {
    const x=-961.858-3.794*j,z=-220.095
    for(let i=-8;i<=8;i++)m.pipe('#767376',x+i*.197,.685,z,.037,.843)
    for(const s of sides)m.pipe(steel,x+1.661*s,.695,z,.084,.898)
    m.box(steel,x,1.087,z,3.409,.075,.084)
    m.box('#77777a',x,.331,z,3.354,.083,.064)
  }
  const name=print(label('西洋菜南街','Sai Yeung Choi St S','#212636','#ece6df'))
  for(const j of [0,1]){
    const a=new Module(),x=j?-984.44:-967.92,z=j?-220.21:-215.073
    a.pipe('#6d6e7a',0,3.889,0,.117,7.343)
    a.pipe('#615c61',0,.669,0,.22,.924)
    a.box(steel,0,7.361,.567,.163,.147,1.268,-.18)
    a.box(iron,0,7.436,1.479,.457,.161,.975)
    a.box(glow,0,7.345,1.477,.394,.07,.826)
    if(j===1){
      a.box(iron,0,3.576,.057,3.012,.779,.133)
      for(const s of sides)a.panel(name,0,3.573,.057+.073*s,2.961,.707,0,s>0?0:pi)
      a.pipe('#c84f27',1.352,.747,.037,.587,.944)
      a.pipe('#7c3e31',1.352,.854,.037,.611,.216)
      a.pipe('#ea692d',1.352,1.236,.037,.561,.107)
    }
    a.finish(solid,'Argyle · street light',x,z,j?0:pi)
  }
  m.finish(scene,'Argyle · footway')
}

// A distant belt of existing plots frames the axes beyond the walkable
// area. Group by world cell so the opposite end is not submitted per frame.
function skyline(scene:T.Object3D) {
  const cells=new Map<string,Module>(),rand=seeded(221)
  const tones=['#91827f','#a19a91','#71767f','#89858a','#a68f84','#857b79','#839193']
  for(const [, ,a,b,c,d] of context.ring){
    const x=(a+b)/2,z=(c+d)/2,w=b-a-.18,f=d-c-.18
    // The north walk owns these plots in full depth. Keep the seeded
    // choice of roof and lit windows stable for the rest of the old ring.
    const h=7+Math.floor(4+rand()*8)*3.07,wall=tones[Math.floor(rand()*tones.length)]
    if(a< -975&&c< -270&&d> -373){
      for(let y=4;y<h-1;y+=3.075)rand()
      continue
    }
    const key=Math.floor(x/40)+','+Math.floor(z/40)
    if(!cells.has(key))cells.set(key,new Module())
    const m=cells.get(key)!
    m.box(wall,x,h/2,z,w,h,f)
    m.box(iron,x,h,z,w+.136,.448,f+.136)
    m.box('#756d68',x,h+1.27,z,.39*w,2.28,.44*f)
    const north=x<-1000,s=north?1:-1
    for(let y=4;y<h-1;y+=3.075) {
      const glass=rand()<.19?'!#ad8868':'#484a57'
      m.box(glass,x+s*(w/2+.038),y,z,.17,1.964,f*.873)
      m.box(glass,x,y,z+f/2+.03,w*.904,1.97,.191)
    }
    for(let i=1;i<4;i++){
      m.box(wall,x+s*(w/2+.081),h/2,z+f*(i/4-.5),.188,h,.344)
      m.box(wall,x+w*(i/4-.5),h/2,z+f/2+.085,.309,h,.217)
    }
  }
  for(const [key,m] of cells)m.finish(scene,'Argyle · skyline '+key)
  const m=new Module()
  m.box('#6e6a6a',-940,-.547,-276,292,.956,193)
  for(const [x,z,w,d] of [[-998.8,-232.48,6.97,68.96],[-921,-296.427,86,5.93]]){
    m.box('#454550',x,.209,z,w,.05,d)
    for(const s of sides){
      const sx=w>d?0:s*(w/2-.312),sz=w>d?s*(d/2-.35):0
      m.box('#d7a842',x+sx,.238,z+sz,sx?.09:w,.012,sz?.081:d)
    }
  }
  m.finish(scene,'Argyle · service streets')
}
export function argyle(scene:T.Object3D,art:Art){
  const root=new T.Group(),solid=new T.Group()
  scene.add(root)
  root.name='Sai Yeung Choi Street South'
  root.add(solid)
  const shutter=returns(solid)
  station(solid);plaza(solid);arcade(solid,art)
  kerbs(root,solid,art)
  skyline(solid)
  const walkers=argylePaths.map((path,i)=>stream(root,art,'Argyle pedestrian '+i,path,6,i?1:-1))
  const forms=solid.children.map(obj=>{
    const box=new T.Box3().setFromObject(obj).expandByScalar(.23)
    return {obj,box,centre:box.getCenter(new T.Vector3()),half:box.getSize(new T.Vector3()).multiplyScalar(.5)}
  })
  const point=new T.Vector3(),dir=new T.Vector3(),ray=new T.Ray(),hit=new T.Vector3()
  return (p:Node,yaw:number,time:number,hour:number,rain:boolean,day:number)=>{
    root.visible=p.x> -1086&&p.x< -821&&p.z> -362&&p.z< -165
    if(!root.visible)return 0
    const u=Math.sin(yaw),v=Math.cos(yaw)
    point.set(p.x,(p.y??.22)+1.24,p.z)
    ray.set(point,dir.set(u,.488,v).normalize())
    for(const {obj,box,centre,half} of forms){
      const back=obj.name.includes('skyline')
      obj.visible=box.distanceToPoint(point)<(back?93:49)
      if(!obj.visible||back&&!(p.x< -972&&p.z< -266))continue
      const x=centre.x-p.x,z=centre.z-p.z
      const side=Math.abs(x*v-z*u)-Math.abs(v)*half.x-Math.abs(u)*half.z
      const front=x*u+z*v
      if((obj.name.includes('shop')||obj.name.endsWith('Plaza'))&&front>1&&front<36&&side<Math.max(2.7,10.7-front*.27)){
        obj.visible=false;continue
      }
      if(ray.intersectBox(box,hit)&&hit.distanceToSquared(point)<39*39)obj.visible=false
    }
    shutter(hour)
    const rush=hour>=16&&hour<20,open=hour>9&&hour<22
    const count=open?(rush||day>=5?6:4):2
    let visible=0
    for(const [i,run] of walkers.entries())visible+=run(time+i*5,count,rain,yaw,!i,i?0:5.3,p)
    return visible
  }
}
