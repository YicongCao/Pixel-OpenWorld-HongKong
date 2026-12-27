import * as T from 'three'
import { Module, print, paint, label, repeated, seeded, type Art } from './art'
import { nathanCentre, nathanSlope } from './nathanLayout'
import { local } from './road'

const pi=Math.PI,sides=[-1,1],stone='#b5aea0',silver='#8e9ba2',steel='#546070',iron='#35313a'
const cream='#f3e6cc',amber='!#fce2a4',gold='#d4a75c',black='#252437'
const sign=(a:string,b:string,ink:string,fill:string,width=468)=>print(label(a,b,ink,fill,width))

function place(scene:T.Object3D,m:Module,x:number,side:number,name:string,offset=11.69,far=286){
  const yaw=-Math.atan(nathanSlope(x))
  const group=m.finish(scene,'A21 · Nathan · '+name,x,nathanCentre(x)+side*offset,yaw+(side>0?pi:0))
  group.userData.far=far
  return group
}

function jewels(m:Module,x:number,w:number,shop:boolean){
  m.box('#67554a',x,1.987,-.516,w,3.521,.498)
  const n=Math.floor(w/2)
  for(let i=0;i<n;i++){
    const u=x-w*.5+(i+.5)*w/n
    m.box('#dfba7e',u,1.966,-.188,w/n-.09,2.952,.228)
    m.box('#55423c',u,1.923,.016,w/n-.189,2.759,.267)
    m.box('#a98564',u,1.478,.136,w/n-.206,1.877,.157)
    m.box(amber,u,2.719,.134,w/n-.199,.113,.142)
    for(const s of sides){
      const d=u+s*w/n*.207
      m.box('#c8b08a',d,1.257,.377,w/n*.402,.532,.589)
      m.box(shop?cream:'#4b3330',d,1.787,.432,.402,.57,.34,.123)
      for(const t of sides)m.box('!#fdd16a',d+.09*t,1.817,.624,.035,.349,.044,0,0,-.361*t)
      m.box('!#fff5bc',d,1.638,.622,.071,.094,.071,0,0,.67)
    }
    m.box(black,u,1.021,.353,w/n-.094,.782,.709)
    m.box(gold,u,1.372,.374,w/n-.08,.075,.717)
  }
  m.box(shop?'#403436':'#734343',x,3.304,.161,w+.038,.986,1.351)
  if(shop)m.panel(sign('周生生','CHOW SANG SANG','#fff5dd','#403436'),x,3.303,.851,Math.min(w-.17,4.315),.953)
}

function shop(m:Module,x:number,w:number,tint:string,n:number,map:T.Material){
  m.box('#34323a',x,1.891,-.542,w,3.567,.529)
  m.panel(map,x,1.756,-.254,w-.089,2.911)
  m.box(tint,x,3.486,.084,w,.886,1.138)
  m.box(amber,x,3.001,.415,w-.62,.073,.195)
  for(const t of sides){
    m.box('#594847',x+t*(w*.5-.079),1.826,.079,.127,3.22,.492)
    m.box(silver,x+t*w*.123,1.85,.409,.057,2.692,.064)
  }
  m.box(iron,x,.528,-.04,w-.175,.755,.767)
  for(let j=0;j<8;j++){
    const u=x+(.103*j-.363)*w
    m.box([stone,'#aba89b','#99724c',gold][(n+j)%4],u,1.063,.127,w*.09,.572,.321)
    m.box('#ddd3a8',u,1.261,.302,w*.067,.128,.057)
    m.box(j%3===0?'!#ffebb1':silver,u,3.443,.669,w*.055,.291,.057)
  }
}

function poster(i:number) {
  return print(paint(152,284,c=>{
    const paper=['#a64e44','#206c78','#d6a55d','#823c57','#48608b','#327364'][i]
    c.fillStyle=paper;c.fillRect(0,0,152,284)
    c.fillStyle='#e5c593'
    const disk=(x:number,y:number,r:number)=>{c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
    if(i===0||i===5){
      disk(92,119,63)
      c.fillStyle='#963527';c.fillRect(42,126,66,78)
      c.fillStyle='#e8b278';c.fillRect(50,130,51,73)
      for(let j=0;j<4;j++){c.fillStyle=j%2?'#644539':'#bc673b';disk(49+16*j,123-j%2*7,12)}
      c.fillStyle='#fbebc2';c.fillRect(54,149,44,22)
    }else if(i===1||i===3){
      c.fillStyle='#ffc568';disk(69,142,52)
      c.fillStyle=paper;disk(69,142,42)
      c.fillStyle='#e4ede2'
      for(let j=0;j<6;j++)disk(40+j*12,97-11*Math.sin(j*.6),j===3?16:7)
      c.fillStyle='#fff4c7';disk(77,89,8)
    }else{
      c.fillStyle='#f4d3ad';c.fillRect(28,66,103,137)
      for(let j=0;j<4;j++){
        c.fillStyle=['#bf6b4c','#a03d3a','#664644','#cf8657'][j]
        c.fillRect(23+j*27,95+j*8,25,91)
        c.fillStyle=paper;c.fillRect(28+j*27,85+j*8,16,14)
      }
    }
    c.fillStyle='#f1e4cf'
    c.font='bold 28px sans-serif'
    c.fillText(['甜  點','珠  寶','秋  色','金  飾','新  品','果  茶'][i],20,46,120)
    c.fillRect(21,228,109,4);c.fillRect(21,238,58,2)
    for(let j=0;j<5;j++)c.fillRect(22+j*13,253,8,8)
  }))
}

// Octagonal towers of the two linked centres. Chamfered returns are panels
// in their own orientation, not billboard silhouettes from Nathan Road.
function offices(m:Module,w:number,d:number,h:number,y:number){
  const map=paint(192,288,c=>{
    const rand=seeded(146)
    for(let j=0;j<18;j++)for(let i=0;i<12;i++){
      const x=i*16,z=j*16
      c.fillStyle='#263244';c.fillRect(x,z,16,16)
      c.fillStyle=j>10+2.213*Math.sin(i*.548)?'#424758':'#6197bb';c.fillRect(x+1,z+1,14,14)
      c.fillStyle=j>13?'#393c48':rand()<.327?'#b4c8d2':'#94b5c2'
      c.fillRect(x+1,z+8,14,5);c.fillRect(x+3,z+3,1,10)
      if(rand()<.145){c.fillStyle='#f1d2a1';c.fillRect(x+2,z+10,13,1)}
    }
  })
  const mat=new T.MeshLambertMaterial({map}),cut=3.19,mid=y+h*.5
  m.box(iron,0,mid,-d*.5,w-cut*2,h,d-.1)
  m.box(iron,0,mid,-d*.5,w-.1,h,d-cut*2)
  for(const s of sides){
    m.box(mat,0,mid,-d*.5+s*d*.5,w-cut*2,h-.412,.151)
    m.box(mat,s*w*.5,mid,-d*.5,.154,h-.412,d-cut*2)
    for(const t of sides){
      const a=s*(w*.5-cut*.5),b=-d*.5+t*(d*.5-cut*.5)
      m.box(mat,a,mid,b,.15,h-.411,cut*1.423,0,-s*t*pi*.25)
      m.box(black,a,y+h,b,.188,.815,cut*1.434,0,-s*t*pi*.25)
    }
    for(let i=0;i<18;i++){
      const z=y+(i+.49)*h/18
      m.box('#2d3b4f',0,z,-d*.5+s*(d*.5+.109),w-cut*2,.127,.124)
      m.box('#2d3b4f',s*(w*.5+.109),z,-d*.5,.127,.114,d-cut*2)
    }
    m.box(black,0,y+h,-d*.5+s*d*.5,w-cut*2,.815,.192)
    m.box(black,s*w*.5,y+h,-d*.5,.178,.815,d-cut*2)
  }
  m.box('#636975',0,y+h-.08,-d*.5,w-cut*1.2,.369,d-cut*1.2)
  m.box(iron,0,y+h+.81,-d*.5,w*.36,2.322,d*.59)
}

function atm(m:Module,x:number){
  m.box('#9ca9af',x,1.879,-.124,4.21,3.67,.694)
  m.box('#1d3c67',x,1.982,.235,3.791,3.03,.352)
  m.panel(sign('渣打銀行','STANDARD CHARTERED','#eff3ee','#163967'),x+.25,3.255,.696,2.723,.778)
  for(const s of sides){
    m.box(s<0?'!#46aa6a':'!#57aadb',x-1.386,3.228+s*.143,.66,.472,.144,.061,0,0,s*.44)
    const u=x+s*.829
    m.box('#9cabb4',u,1.553,.435,1.464,2.284,.562)
    m.box('#1a4a6b',u,1.804,.731,1.237,1.057,.223)
    m.box('!#bee6e3',u,1.892,.868,.886,.54,.103)
    m.box('#313541',u,1.296,.896,.851,.09,.191)
    m.box('#617984',u,1.134,.822,.96,.104,.489)
  }
}

function argyleCentre(scene:T.Object3D,art:Art){
  const materials=[art.shop,art.accessories,art.oak].map(map=>new T.MeshLambertMaterial({map,emissive:'#583c20'}))
  const posters=Array.from({length:6},(_,i)=>poster(i))
  for(const j of [0,1]){
    const m=new Module(),w=19.256,d=15.514
    m.box('#999290',0,9.561,-d*.5-.851,w,11.994,d)
    m.box('#756c67',0,1.877,-d*.5-3.047,w,3.734,d-4.39)
    offices(m,w-.503,d,32.623+4.267*j,15.301)
    m.box('#4a484f',0,10.011,-.777,w,11.4,1.044)
    for(let k=-2;k<=2;k++){
      const x=k*3.59
      m.box('#aaaea9',x,8.986,-.11,3.588,9.834,.478)
      m.panel(posters[(k+j*2+6)%6],x,9.001,.156,3.384,9.536)
      m.box(silver,x-1.761,9.276,.259,.115,10.053,.224)
      m.box(iron,x,13.959,.479,.107,.107,.95)
      m.box('#f1e0c8',x,13.816,.942,.496,.123,.278)
    }
    m.box('#a93e32',0,4.131,.042,w,.477,1.374)
    m.box('#dbd9c7',0,4.423,.144,w,.176,1.305)
    m.box(amber,0,3.817,.679,w-.307,.102,.127)
    if(j===0){
      shop(m,-7.12,4.887,'#a32c37',0,materials[0])
      m.box('#686069',-9.721,8.095,-7.461,.103,9.576,11.199)
      m.panel(posters[3],-9.785,8.102,-7.471,10.98,9.352,0,-pi/2)
      for(let i=0;i<5;i++){
        m.box(iron,-9.872,13.341,-12.328+i*2.413,.484,.096,.132)
        m.box(amber,-10.015,13.234,-12.328+i*2.413,.241,.127,.511)
      }
      shop(m,2.426,4.735,'#bb703b',1,materials[2])
      atm(m,6.773)
      m.box('#806155',-2.257,2.038,-5.216,4.721,3.642,.328)
      m.box('#bea994',-2.257,.093,-2.231,4.628,.256,6.035)
      m.panel(materials[0],-2.257,1.643,-5.029,4.59,2.841)
      for(let k=0;k<9;k++){
        const z=-1.671-k*.354
        m.box('#6c686a',-2.245,.248+k*.153,z,1.214,.204,.365)
        m.box('#e5c567',-2.245,.35+k*.153,z+.16,1.226,.027,.062)
      }
      for(const s of sides){
        m.box('#453535',-2.25+2.413*s,1.801,-2.77,.276,3.602,4.756)
        m.panel(materials[1],-2.25+2.261*s,1.622,-2.717,4.422,2.731,0,-s*pi/2)
        m.box(amber,-2.25+1.991*s,2.734,-2.651,.335,.087,4.834)
        m.box('#3e4149',-2.25+.692*s,1.562,-3.091,.169,.157,3.481,.397)
        m.box('#a3967d',-2.25+.692*s,1.248,-3.091,.137,.541,3.471,.397)
      }
      for(const s of sides){
        m.box('#a48763',-2.235+s*1.539,.878,.096,.786,1.294,.92)
        for(let j=0;j<5;j++)m.box(j%2?'#ae5742':'#fbc169',-2.511+j*.152+s*1.547,1.658,.209,.117,.211,.181)
        m.box(amber,-2.256+s*1.397,2.521,.281,.746,.194,.427)
      }
      m.box('#383641',-2.154,3.651,.197,5.143,1.564,1.21)
      m.panel(sign('旺 角 中 心','ARGYLE CENTRE','#f6dbae','#383641'),-2.154,3.648,.831,5.022,1.495)
      for(let k=0;k<4;k++){
        m.box(k%2?cream:'#d7a74b',-3.61+k*.847,.238,.315,.548,.061,.584)
        m.pipe('!#fff2dd',-3.612+k*.872,2.784,.15,.372,.093)
      }
      for(const s of sides)m.box(gold,-2.272+s*2.041,1.733,.164,.199,2.855,.339)
    }else{
      shop(m,-7.136,4.875,'#67384c',2,materials[1])
      shop(m,-2.428,4.361,'#245359',1,materials[0])
      jewels(m,4.714,9.391,true)
      m.box('#ae392b',6.622,7.029,.327,5.525,5.174,.786)
      for(let i=0;i<5;i++)m.box('#db9568',4.448+i*1.106,7.071,.767,.048,5.024,.159)
      for(let i=0;i<3;i++)m.box('#df9a65',6.631,5.362+i*1.656,.763,5.462,.054,.14)
      m.panel(sign('新 之 城','NEW TOWN MALL','#ffe0a0','#a8332a'),6.622,7.036,.902,4.921,2.222)
      m.box(iron,6.588,11.845,.665,6.108,4.395,.417)
      m.panel(posters[1],6.593,11.91,.889,5.949,4.191)
      for(let k=0;k<3;k++){
        m.box('#4b3b35',9.622,2.249,-3.142-k*3.737,.535,4.469,3.681)
        m.panel(posters[(k+3)%6],9.718,9.021,-3.142-k*3.737,3.613,9.091,0,pi*.5)
      }
      m.panel(sign('周生生','CHOW SANG SANG','#fff6dc','#42312d'),9.936,3.292,-3.447,4.11,1.046,0,pi*.5)
    }
    place(scene,m,j?-1015.42:-1034.72,-1,j?'New Town Mall':'Argyle Centre')
  }
}

function arcade(scene:T.Object3D,art:Art){
  const texture=new T.MeshLambertMaterial({map:art.shop,emissive:'#39271e'})
  const facade=paint(144,224,c=>{
    const rand=seeded(174)
    for(let i=0;i<6;i++)for(let j=0;j<14;j++){
      const x=i*24,y=j*16
      c.fillStyle='#98969b';c.fillRect(x,y,24,16)
      c.fillStyle=rand()<.15?'#af9b85':'#394c5c';c.fillRect(x+1,y+2,22,11)
      c.fillStyle='#849399';c.fillRect(x+2,y+4,20,3)
      c.fillStyle='#b7b4a8';c.fillRect(x+9,y+2,1,12);c.fillRect(x+17,y+2,1,12)
      if(rand()<.287){c.fillStyle='#ccc0ad';c.fillRect(x+1,y+10,9,5);c.fillStyle='#72737d';c.fillRect(x+1,y+11,8,3)}
    }
  })
  const pane=new T.MeshLambertMaterial({map:facade})
  const colors=['#cab1a6','#bbada0','#e3c08a','#b9bbb5','#a1aba7','#dda88f']
  const trim=['#994538','#214a55','#c28a4c','#7d3650']
  for(const [start,end,side] of [[-1136,-1082,-1],[-1072,-1053,-1],[-1151,-1143,1],
    [-1135,-1082,1],[-1071,-1053,1],[-1044,-1006,1]]){
    const n=Math.ceil((end-start)/10.188),w=(end-start)/n
    for(let i=0;i<n;i++){
      const m=new Module(),x=start+(i+.5)*w,h=19.46+Math.abs(Math.round(x))%16
      const col=colors[(i+Math.abs(start))%colors.length]
      m.box(col,0,3.609,-4.741,w,7.461,8)
      m.box(pane,0,h*.5+5.818,-4.557,w-.416,h,8.19)
      m.box(col,0,h+5.907,-4.45,w-.074,.468,8.585)
      m.box('#817e79',0,h+6.435,-4.383,w*.447,.765,3.502)
      for(const s of sides)m.box(col,s*(w*.5-.232),h*.5+5.739,-.295,.368,h+.599,.897)
      for(let j=0;j<8;j++){
        const y=6.042+j*h/8
        m.box(col,0,y,-.259,w,.189,.505)
        m.box('#696269',0,y-.146,-.257,w,.098,.494)
        if(j%3===i%3){
          m.box(silver,w*.304,y+.571,-.073,.892,.548,.681)
          m.box(steel,w*.304,y+.57,.273,.612,.351,.063)
        }
      }
      if(side===1&&x>-1037&&x< -1028)jewels(m,0,w-.159,true)
      else for(const s of sides)shop(m,s*w*.244,w*.484,trim[(i+s+4)%4],i,texture)
      m.box(iron,0,4.083,-.059,w,.256,1.154)
      m.box('#2c4458',0,4.95,-.363,w-.668,1.465,.256)
      for(let j=-2;j<=2;j++)m.box(silver,j*w*.199,4.933,-.225,.104,1.479,.178)
      for(const t of sides){
        if(i>0&&i<n-1)continue
        m.box(pane,w*.497*t,h*.5+5.783,-4.627,.135,h-.241,7.215)
        m.box(steel,w*.5*t,2.54,-4.669,.167,4.721,6.868)
        for(const k of sides)m.box(silver,w*.504*t,2.651,-4.669+k*1.451,.168,4.649,.12)
      }
      if(i%2===1){
        m.box('#e4c68a',w*.263,7.088,.412,.822,4.382,.989)
        const arrow=sign('↗','2F','#fffbe8',trim[(i+1)%4],150)
        m.panel(arrow,w*.264,7.126,.924,.711,1.203)
        for(const k of sides)m.box(iron,w*.265,7.059+k*1.797,.385,.855,.082,1.011)
      }
      if(x> -1135&&x< -1128&&side>0){
        m.panel(sign('金 輪 大 廈','GOLDEN WHEEL BUILDING','#d7bd89','#2c4053'),0,4.941,.027,w-.837,1.396)
      }
      place(scene,m,x,side,'upper floors',x< -1140?15.28:x< -1104?13.023:11.792,212)
    }
  }
}

function pioneerLobby(scene:T.Object3D,art:Art){
  const m=new Module(),w=36.53
  const posters=[poster(4),poster(2),poster(0)]
  const watch=new T.MeshLambertMaterial({map:art.shop,emissive:'#44311c'})
  m.box('#63505b',0,5.631,-6.417,w,11.492,10.89)
  for(let i=-3;i<=3;i++){
    const x=i*5.126
    if(i<0)jewels(m,x,5.056,false)
    else shop(m,x,5.095,'#852c31',i+4,watch)
    m.box('#902d31',x,3.286,.163,5.056,.155,1.492,.342)
    m.box('#837476',x,7.273,-.383,5.139,6.606,.829)
    m.panel(posters[(i+3)%3],x,7.361,.092,4.842,6.127)
    m.box(gold,x-2.548,7.304,.077,.098,6.477,.139)
  }
  for(const s of sides){
    for(let i=0;i<3;i++){
      m.box(iron,s*18.31,2.183,-2.871-3.42*i,.253,3.833,3.377)
      m.panel(posters[i],s*18.495,7.553,-2.871-3.42*i,3.269,6.444,0,s*pi*.5)
    }
  }
  m.box('#782a37',0,5.516,.332,13.772,2.092,1.105)
  m.panel(sign('始 創 中 心','PIONEER CENTRE','#f4dbb6','#782a37'),0,5.54,.925,13.411,1.868)
  m.panel(sign('時 間 廊','CITY CHAIN','#ffffff','#192033'),-5.141,3.476,.735,4.944,.867)
  place(scene,m,-1161.112,-1,'Pioneer Centre · lobby',12.604,271)
}

export function northernNathan(scene:T.Object3D,art:Art){
  pioneerLobby(scene,art);arcade(scene,art);argyleCentre(scene,art)
  const m=new Module()
  const mat=new T.MeshLambertMaterial({map:repeated(art.paving,5,11),color:'#b89e89'})
  // The road starts to rotate into Nathan's true tangent at the north end.
  // Leave both sides of Bute and Mong Kok roads and the east end of Fife St.
  for(const [x,w,side] of [[-1139,5.574,0],[-1077,8.185,0],[-1049,5.157,-1]]){
    for(const s of sides){
      if(side&&side!==s)continue
      const z=nathanCentre(x)+s*20
      m.box('#4c4d56',x,.072,z,w,.088,19.906)
      for(const k of sides)m.box('#d5b853',x+k*(w/2-.266),.124,z,.119,.013,19.774)
    }
  }
  for(const [a,b,side] of [[-1184,-1142,-1],[-1136,-1082,-1],[-1072,-1052,-1],[-1046,-1005,-1],
    [-1154,-1142,1],[-1136,-1082,1],[-1072,-1052,1],[-1046,-1005,1]]){
    const x=(a+b)*.5,p={x,z:nathanCentre(x),yaw:-Math.atan(nathanSlope(x))}
    const q=local(p,0,side*16.053)
    m.panel(mat,q.x,.208,q.z,b-a,12,-pi/2,p.yaw)
  }
  for(const [x,z,w,d] of [[-1055.21,-221.47,5.814,5.112],[-1042.36,-221.12,6.272,7.213],
    [-1056.71,-231.786,8.542,9.02],[-1038.915,-231.858,7.693,10.125]]){
    const back=new Module(),h=18.31+Math.abs(x)%7
    back.box('#bda491',0,h/2,0,w,h,d)
    for(let i=0;i<8;i++){
      back.box('#3a4b5d',0,1.269+i*h/8,0,w+.112,h*.062,d+.125)
      back.box('#b2a499',0,2.093+i*h/8,0,w+.28,.179,d+.334)
    }
    back.box('#909195',0,h+.342,0,w*.617,1.264,d*.737)
    back.finish(scene,'A21 · Fife Street',x,z,.026).userData.far=157
  }
  m.finish(scene,'A21 · Nathan · pavement closeouts').userData.far=165
}
