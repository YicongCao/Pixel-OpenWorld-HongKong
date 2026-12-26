import * as T from 'three'
import { Module, paint, print } from './art'
import { gap, type Pose } from './road'
import { axis, beam, board, cream, face, glass, half, ink, iron, jade, light, navy, pi, red,
  sides, strip, v3, white, zinc, type MarketKit } from './wanMarketKit'
import { along, blueAxis, kingSing, on, queenAxis, stoneLane, wanRoad } from './wanMarketLayout'
import { conditioner, streetUnit, tenement } from './wanMarketHouses'
import { colors, flower } from './wanMarketGoods'

const blue='#157ec8',cool='#1463a0',turquoise='#3e91bf',limestone='#e0dbd0',warm='#e8e5d3'
const black='#253444',wood='#56372b'
const ring=new T.TorusGeometry(.5,.036,4,9)
const slate='#315e59'
function vertical(text:string){
  return print(paint(82,412,c=>{
    c.fillStyle='#f7f4e8';c.fillRect(0,0,82,412)
    c.fillStyle='#211d22';c.textAlign='center';c.textBaseline='middle'
    c.font='bold 62px "Kaiti TC","STKaiti","PingFang HK",serif'
    for(const [i,t] of [...text].entries())c.fillText(t,41,10+392*(i+.5)/text.length,68)
  }))
}

function casement(m:Module,x:number,y:number,z:number,w:number,h:number,tint:string,n=3) {
  m.box('#123248',x,y,z,w+.09,h+.094,.077)
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)*.5)*w/n
    m.box(j%2?'#435b64':'#2a4454',u,y,z+.054,w/n-.053,h-.063,.026)
    if(j%2===0)m.box('#b2a293',u,y+h*.193,z+.071,w/n-.072,h*.323,.017)
  }
  for(let j=0;j<=n;j++)m.box(tint,x+(j/n-.5)*w,y,z+.091,.041,h+.086,.078)
  for(const t of [-.49,.13,.32,.5])m.box(tint,x,y+h*t,z+.096,w+.079,.044,.078)
  m.box(warm,x,y-h*.5-.044,z+.115,w+.173,.074,.298)
}

function balcony(m:Module,x:number,y:number,w:number,bay:number,storey:number){
  const line=bay===3?black:cool
  const depth=.906
  m.box(warm,x,y+.024,depth*.438,w+.015,.133,depth+.158)
  m.box('#c4c7bd',x,y+.129,depth*.958,w+.014,.071,.099)
  for(const s of sides){
    const u=x+(w/2-.044)*s
    m.box(line,u,y+.584,.906,.071,.941,.068)
    m.box(warm,u,y-.139,.356,.176,.293,.689)
    m.box(warm,u,y-.29,.218,.141,.253,.498)
    m.box(warm,u,y-.407,.111,.149,.177,.291)
    if(bay===0&&s<0||bay===3&&s>0){
      m.box(line,u,y+.894,.467,.044,.048,.889)
      for(let j=1;j<5;j++)m.box(line,u,y+.532,j*.17,.024,.78,.025)
    }
    for(const j of [0,1,2])m.box(line,x+s*(w*.37-.134*j),y+.544,.908,.024,.773,.032)
  }
  m.box(black,x,y+.987,.909,w,.064,.071)
  m.box(line,x,y+.833,.909,w,.04,.046)
  m.add(ring,line,x,y+.511,.916,.453,.454,.402)
  for(const s of sides){
    beam(m,v3(x+s*.757,y+.152,.913),v3(x+s*.191,y+.614,.912),line,.029)
    beam(m,v3(x+s*.777,y+.236,.911),v3(x+s*.224,y+.183,.911),line,.029)
  }
  if((bay+storey)%2===1){
    const rod=1.04+.09*(storey%2)
    m.box('#88969a',x,y+1.329,rod,w-.061,.018,.023)
    for(const sign of sides)m.box(black,x+sign*(w*.452),y+1.266,.645,.024,.025,.927,.12)
    for(let j=0;j<4;j++){
      const u=x-.949+.486*j,d=.388+.103*((j+bay)%4)
      const c=[colors[(j+bay*2+storey)%8],'#c0c7be',navy,'#e0b3b5'][(j+storey)%4]
      m.box(c,u,y+1.329-d*.5,rod+.031,.344,d,.042,0,0,.029*(j-1))
      for(const s of sides)m.box('#c49f6d',u+s*.086,y+1.341,rod+.064,.038,.065,.043)
    }
  }
}

function storyHouse(k:MarketKit){
  const p=axis(blueAxis,-.173,-2.58)
  const width=2.841,span=4*width
  const m=new Module(),rails=new Module(),front=new Module()
  for(let i=0;i<4;i++){
    const x=width*(i+.5),tint=i<3?blue:limestone,trim=i<3?turquoise:'#4a665c'
    m.box(tint,x,6.266,-2.832,width,12.132,5.621)
    m.box(tint,x,1.988,.01,width-.014,3.523,.075)
    for(let j=0;j<3;j++){
      const y=3.517+2.802*j
      balcony(rails,x,y,width,i,j)
      casement(m,x-.492,y+1.284,.061,.867,2.191,trim,2)
      casement(m,x+.679,y+1.417,.061,.769,1.573,trim,2)
      if((i*3+j)%4===2)m.box('#ebdcc4',x+.677,y+1.431,.205,.757,1.477,.039,0,.19)
      if(i===1&&j===0){
        m.box('#875135',x,y+.317,.623,.691,.281,.363)
        m.box('#479256',x,y+.563,.642,.583,.372,.288)
      }
      if(i===2&&j===1)conditioner(m,x+.711,y+.377,.306,i)
    }
    m.box(warm,x,11.96,.419,width+.021,.155,1.178)
    m.box(tint,x,12.172,.273,width+.006,.317,.997)
    m.box(warm,x,12.378,.271,width+.023,.074,1.114)
    m.box('#bdbbad',x,12.38,-2.79,width-.006,.172,5.732)
    for(const s of sides){
      m.box(tint,x+s*(width*.5-.136),1.817,.091,.267,3.126,.236)
      m.box(warm,x+s*(width*.5-.136),3.262,.192,.349,.093,.289)
    }
    const woodDoor=i===1?wood:i===0?'#623228':i===2?'#154d41':'#285048'
    front.box(woodDoor,x,1.691,.142,1.961,2.893,.156)
    for(const s of sides){
      front.box(i===0?'#804732':'#304449',x+.448*s,1.599,.216,.778,2.591,.082)
      if(i>0){
        front.box(i===1?'#a6764f':'#436470',x+.448*s,1.913,.281,.666,1.423,.06)
        for(let j=0;j<5;j++)front.box(woodDoor,x+.448*s,1.211+j*.339,.323,.687,.038,.066)
        front.box(woodDoor,x+.448*s,1.889,.331,.044,1.409,.059)
      }
    }
    front.box('#cbc4a5',x,.273,.243,2.118,.121,.532)
    if(i!==2)board(front,face(['72','72A','74','74A'][i],'','#f6efdd','#473433',182),x+.993,2.291,.26,.33,.186)
  }
  const t=width*1.5
  board(front,face('香港故事館','Hong Kong House of Stories','#613027','#f1dcaa',479),t,2.919,.327,2.437,.526)
  for(const s of sides)front.box(light,t+s*.873,2.606,.437,.147,.141,.125)
  front.box('#643d2e',t-.772,.858,.534,.524,1.074,.092,-.137)
  front.box(cream,t-.772,.957,.587,.438,.739,.029,-.137)
  for(let j=0;j<3;j++)front.box(colors[j+2],t-.769,.798+j*.144,.663,.356,.048,.021)
  for(const u of [width*2+.322,width*3-.391]){
    flower(front,u,.237,.507,3)
    flower(front,u+.271,.224,.562,1)
  }
  front.pipe(iron,span-.128,6.122,.326,.085,11.839)
  front.box(cool,span-.168,2.641,.227,.191,.093,.151)
  k.place(m,'Blue House · four bays',p,'wall',49)
  k.place(rails,'Blue House · iron balconies',p,'wall',33)
  k.place(front,'Blue House · ground floor',p,'wall',32)

  const corner=axis(p,0,-2.774,-half)
  const side=new Module()
  side.box(blue,0,6.196,-.048,5.579,12.089,.103)
  for(const y of [3.49,6.301,9.123,11.953]){
    side.box(warm,0,y,.059,5.592,.127,.173)
    if(y<11)casement(side,.011,y+1.419,.081,y<4?4.463:1.243,y<4?1.453:1.67,turquoise,y<4?9:3)
  }
  side.box('#412f2a',0,1.574,.173,3.31,2.725,.143)
  for(let j=0;j<14;j++)side.box(iron,(j-6.5)*.219,1.615,.272,.051,2.502,.048)
  for(let j=0;j<22;j++){
    const x=(j-10.5)*.226
    side.box(j%2?slate:'#42725c',x,3.166,.531,.234,.088,.927,.327)
    side.box('#c2a678',x,3.003,.968,.161,.106,.098)
  }
  board(side,face('院醫陀華','','#ab907b','#392a27',352),0,2.692,.312,2.056,.486)
  board(side,vertical('林鎮顯醫館'),2.036,1.556,.348,.589,2.057)
  board(side,vertical('林鎮顯健身院'),2.605,1.532,.321,.399,2.189)
  board(side,face('KING SING ST','景星街',white,ink),2.287,2.915,.286,1.028,.316)
  k.place(side,'King Sing Street · clinic frontage',corner,'wall',35)
  const end=axis(p,span+3.872,0)
  tenement(k,end,7.734,104,9,4.04,'#d3b31d')
  streetUnit(k,end,7.734,26)
  const backdrop=axis(p,span+1.339,-6.71)
  tenement(k,backdrop,7.131,88,7,4.04,'#daae2b')
  streetUnit(k,backdrop,7.131,42)
  tenement(k,axis(p,span+12.64,-1.21),10.29,83,8,4.04,'#85a39c')
  streetUnit(k,axis(p,span+12.64,-1.21),10.29,83)
}

function streamline(k:MarketKit) {
  // Modelled as a continuous quarter circle with two straight returns.
  // The restaurant/shop signage on current leases is intentionally omitted.
  const origin=axis(queenAxis,14.59,-11.63),r=4.336
  const glassTone=['#597179','#696e69','#616470','#45565a']
  function band(p:Pose,w:number,bay:number,curve:boolean){
    const m=new Module(),f=curve?.075:.02
    m.box('#263942',0,1.941,-.88,w+.066,3.816,.446)
    m.box('#a59f90',0,3.429,-.219,w+.085,.463,2.816)
    m.box('#dad5c9',0,3.548,.469,w+.163,.284,1.921)
    m.box('#57585d',0,3.738,1.411,w+.254,.118,.117)
    m.box('#e7e3d8',0,3.381,.673,w+.133,.089,1.62)
    m.box('#433f44',0,7.017,-1.263,w+.072,6.69,2.086)
    m.box(warm,0,4.031,-.068,w+.071,.514,.753)
    for(let j=0;j<3;j++){
      const y=4.977+1.645*j
      m.box(glassTone[(j+bay)%4],0,y,-.147,w+f,1.43,.153)
      const n=curve?1:Math.max(2,Math.floor(w/.796))
      for(let i=0;i<=n;i++)m.box(j%2?'#a8a8a1':'#c1b9a4',w*(i/n-.5),y,-.041,.036,1.476,.064)
      m.box(warm,0,y+.749,.144,w+.196,.222,.96)
      m.box('#aaa395',0,y+.634,.284,w+.199,.064,.744)
      if(!curve||bay%3===0)m.box(warm,-w*.5,y,.056,curve?.19:.207,1.56,.248)
    }
    m.box(warm,0,9.345,-.106,w+.223,.898,.915)
    m.box(cream,0,9.83,.042,w+.161,.128,.917)
    m.box(glass,0,10.374,.128,w+.043,1.016,.082)
    m.box(zinc,0,10.923,.141,w+.062,.038,.07)
    for(let j=0;j<Math.ceil(w/.761);j++){
      const x=-w*.5+.237+.741*j
      m.box(j%2?'#5c7e43':'#65885b',x,10.449,-.299,.829,.974,.757)
      m.box('#809351',x,11.124+(j%2)*.207,-.453,.638,.682,.597)
    }
    if(!curve||bay%3===1){
      m.pipe('#46474a',-.161,1.843,.413,.463,3.343)
      m.pipe('#737676',-.161,3.242,.413,.632,.216)
    }
    m.box(white,0,1.836,-.64,.052,2.882,.071)
    m.box(light,0,3.204,.358,.207,.067,.198)
    k.place(m,'old market · Streamline Moderne '+bay,p,'wall',54)
  }
  for(let i=0;i<8;i++){
    const t=-half+(i+.5)*pi/16
    band(axis(origin,r*Math.sin(t),r*Math.cos(t),t),2*r*Math.tan(pi/32),i,true)
  }
  for(let j=0;j<4;j++){
    band(axis(origin,-r,-1.66-j*3.32,-half),3.32,10+j,false)
    band(axis(origin,1.43+j*2.86,r),2.86,18+j,false)
  }
  const tower=axis(origin,4.526,-.516)
  tenement(k,tower,12.71,101,11,10.26,'#bec5c3')
  tenement(k,axis(origin,.17,-7.366,-half),12.932,106,9,10.21,'#ccc7ba')
}

function opposite(k:MarketKit){
  for(const [i,[x,z,yaw,w,tint]] of ([
    [1258.41,-43.54,.24,7.67,'#d78665'],[1264.51,-43.07,-.173,5.58,'#bf7055'],
    [1258.72,-29.44,pi+.119,11.451,'#afae9a'],[1270.63,-27.43,pi-.311,10.79,'#969f8c'],
  ] as const).entries()){
    const p={x,z,yaw}
    tenement(k,p,w,i+116,6,4.04,tint)
    streetUnit(k,p,w,i+67)
  }
  const back=on(blueAxis,-3.07,-9.88)
  tenement(k,{...back,yaw:-.034},9.67,92,8,4.04,'#c9a595')
  const lane=axis(along(stoneLane[3],kingSing),.36,-1.591)
  const m=new Module()
  for(let j=0;j<3;j++){
    m.box(iron,j*2.338,1.828,0,.062,3.194,.082)
    m.box('#60635b',j*2.338,.489,0,.115,.519,.133)
    if(j===1){
      m.pipe(red,j*2.338,2.825,.01,.704,.083,half)
      m.box(white,j*2.338,2.825,.069,.511,.106,.04)
    }else{
      m.box(jade,j*2.338,3.268,.169,.74,.109,.621)
      m.box(light,j*2.338,3.196,.177,.554,.067,.518)
    }
  }
  k.place(m,'Stone Nullah street lamps',lane,'low',23)
}

export function blueQuarter(k:MarketKit){
  storyHouse(k)
  opposite(k)
  streamline(k)
  // At the mouth the Wan Chai Road pavement follows the pedestrian corner,
  // leaving the carriageway uninterrupted right up to Queen’s Road East.
  const line=[on(queenAxis,1.778,-7.736),on(queenAxis,7.671,-7.736)]
  strip(k.surface,line,-.63,4.18,.224,k.asphalt,'Wan Chai Road junction')
  const road=wanRoad,pose=along(road[road.length-2],road[road.length-1])
  const offset=gap(pose,road[road.length-1])
  const m=new Module()
  for(const s of sides){
    m.box('#e2af37',offset-12.81,.174,-4.639+s*2.523,24.97,.019,.072)
    for(let j=0;j<9;j++){
      m.box('#596366',.226+j*3.011,.64,-1.42,.063,.933,.076)
      for(const h of [.46,.84,1.109])m.box(zinc,1.42+j*3.011,h,-1.421,2.927,.037,.051)
    }
  }
  k.place(m,'Wan Chai Road railings',pose,'low',37)
}
