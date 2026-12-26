import * as T from 'three'
import { Module, paint, print } from './art'
import { type Pose } from './road'
import { axis, beam, board, cream, face, glass, half, ink, iron, jade, light,
  pi, sides, strip, v3, white, zinc, type MarketKit } from './wanMarketKit'
import { queenAxis, toyAxis } from './wanMarketLayout'
import { carriageway } from './wanMarketStreet'
import { tree } from './wanMarketLee'
import { conditioner, streetUnit, tenement } from './wanMarketHouses'
import { flower } from './wanMarketGoods'

const brown='#765646',copper='#a08159',tan='#d6cbb5',pearl='#dad6c9',stone='#a9a297'
const round=new T.TorusGeometry(.5,.066,5,14,pi)
const wheel=new T.TorusGeometry(.5,.035,5,16)
const slope='#384940'
const kerb=(u:number,v:number)=>axis(carriageway(u,v),0,0,v>0?pi:0)

function postOffice(k:MarketKit){
  const p=kerb(-38.24,8.373),m=new Module()
  const green='#367767',w=10.467,y=2.19
  m.box(stone,0,1.052,-1.113,w,2.117,2.714)
  for(let j=0;j<5;j++){
    m.box('#696759',0,.426*j+.432,.263,w,.023,.064)
    for(let q=-4;q<=4;q++)m.box('#837b72',1.118*q+(j%2)*.519,.426*j+.239,.258,.021,.416,.031)
  }
  m.box('#423536',0,y+.107,-.009,w,.324,.636)
  m.box('#eee5d7',0,y+2.116,-1.453,w,3.747,3.321)
  m.box(white,0,y+3.929,-.025,w+.243,.164,.756)
  for(const x of [.18,3.338]){
    m.box(white,x,y+2.113,.266,1.741,2.049,.092)
    for(const s of sides){
      m.box(green,x+s*.331,y+2.139,.367,.638,1.577,.091)
      for(let j=0;j<9;j++)m.box('#2d6256',x+s*.332,y+1.568+.132*j,.422,.508,.062,.042,.16)
    }
    m.box(green,x,y+1.281,.441,1.632,.156,.474)
    for(let q=-2;q<=2;q++)m.box('#d9d5c8',x+q*.31,y+3.034,.331,.236,.329,.117,0,0,-q*.051)
  }
  m.box('#f5ebdb',-3.007,y+2.364,.309,4.304,4.018,.313)
  m.pipe('#f5ebdb',-3.007,y+4.264,.309,2.034,.312,half)
  m.add(round,brown,-3.007,y+4.293,.454,2.051,2.051,.62)
  for(const s of sides)beam(m,v3(-3.006+s*.952,y+4.414,.442),v3(-3.006+s*2.19,y+3.96,.44),brown,.104)
  for(const s of sides){
    m.box(green,-3.007+s*.392,y+1.594,.537,.761,2.692,.197)
    for(let j=0;j<5;j++)m.box('#6f735d',-3.007+s*.396,y+.562+.512*j,.641,.496,.361,.051)
    m.box(cream,-3.007+s*.396,y+2.619,.673,.442,.351,.016)
    m.panel(face(s<0?'郵':'政','','#f8edc7',ink,132),-3.007+s*.396,y+2.619,.682,.352,.311)
    for(let j=0;j<6;j++)m.box('#7c6450',-3.007+s*1.158,y+.57+.406*j,.519,.294,.294,.098,0,0,.785)
  }
  board(m,face('識「碳」館','Know Carbon House',brown,cream,523),-3.007,y+3.379,.583,2.353,.614)
  m.box(slope,0,y+4.483,-1.786,w+.453,.151,4.217,.259)
  for(let j=0;j<49;j++)m.box('#556855',-5.204+j*.217,y+4.552,-1.781,.076,.081,4.137,.259)
  m.box('#c1bdad',-2.916,y+.144,1.393,3.36,.269,1.764)
  for(let j=0;j<12;j++)m.box(stone,-1.125+.334*j,y+.192-.169*j,1.361,.352,.183,1.592)
  for(const s of sides){
    const z=1.376+.751*s
    beam(m,v3(-1.362,3.369,z),v3(2.799,1.226,z),green,.078)
    m.box(green,-2.926,3.428,z,3.308,.072,.072)
    for(let j=0;j<12;j++)m.box(green,-1.125+.334*j,2.945-.169*j,z,.044,.943,.044)
  }
  k.place(m,'Old Wan Chai Post Office · granite base',p,'wall',33)
  const shrubs=new Module()
  for(let j=0;j<9;j++)flower(shrubs,-4.713+j*.353,.211,2.561,j%3)
  k.place(shrubs,'old post office garden',p,'low',22)
}

// Red render, long steel windows and the black floor joints of the
// neighbouring Shui Cheung Building frame the lower roof of the post office.
function postReturn(k:MarketKit){
  const p=kerb(-29.026,8.468)
  const faceWall=new Module(),detail=new Module()
  const w=8.948
  faceWall.box('#b86851',0,18.661,-2.764,w,29.431,5.517)
  for(let row=0;row<10;row++){
    const y=4.797+row*2.868
    faceWall.box('#623937',0,y-.713,-2.768,w+.071,.11,5.638)
    faceWall.box('#bc604b',0,y+.421,.036,w,.582,.287)
    faceWall.box('#364650',0,y+1.291,.023,w-.416,1.219,.21)
    faceWall.box('#bdaf98',0,y+.711,.154,w-.137,.087,.22)
    for(let j=-6;j<=6;j++){
      const x=.628*j
      faceWall.box('#b5aca3',x+.296,y+1.292,.175,.063,1.254,.103)
      faceWall.box('#b5aca3',x,y+1.537,.172,.632,.056,.086)
      if((j+row)%3===0)faceWall.box('#827260',x,y+1.352,.14,.522,.97,.053)
    }
    if(row>4)continue
    for(let j=0;j<5;j++)if((j+row)%4){
      const u=-3.068+j*1.454
      conditioner(detail,u,y+.312,.254,j+row)
      detail.box('#665943',u,y+.088,.452,.883,.038,.415)
      detail.box('#594537',u-.431,y+.311,.26,.031,.451,.032)
    }
  }
  streetUnit(k,p,w,101,'瑞祥大廈')
  k.place(faceWall,'223–229A · Shui Cheung Building',p,'wall',48)
  k.place(detail,'223–229A · bracket air conditioners',p,'wall',24).userData.trim=true
  // Offset the rear row so that the gap at the stair reads as a narrow
  // garden, with a skyline visible from across the road.
  for(const [i,u] of [-51.52,-38.51,-25.07].entries())office(k,kerb(u,18.84),14.216,i+80)
  const wall=new Module()
  wall.box('#8b8071',0,1.074,-4.316,19.62,2.148,.372)
  wall.box('#cbc8b6',0,2.174,-4.33,19.749,.251,.672)
  for(let i=0;i<27;i++){
    wall.box('#889e5d',-8.517+i*.647,2.527,-4.397,.78,.436,.819,.08,.7)
    wall.box('#597346',-8.572+i*.647,2.331,-4.211,.819,.514,.541,.08,-.18)
  }
  k.place(wall,'old post office · garden wall',kerb(-38.24,8.373),'wall',37)
  tree(k,kerb(-43.798,8.279),97)
  tree(k,kerb(-30.186,6.587),98)
}

function hopewell(k:MarketKit){
  const p=kerb(-96.567,7.995)
  const tower=new Module(),base=new Module(),radius=10.231
  tower.pipe('#956c54',0,25,-radius-3.14,radius*2,41.99)
  for(let row=0;row<14;row++){
    const y=6.946+row*2.785
    tower.pipe('#4c5f68',0,y,-radius-3.14,radius*2+.311,1.949)
    tower.pipe('#a18369',0,y+1.224,-radius-3.14,radius*2+.524,.411)
  }
  for(let i=0;i<36;i++){
    const a=i*pi/18
    tower.box('#9a7552',radius*Math.sin(a),25.076,radius*Math.cos(a)-radius-3.14,
      .244,39.063,.574,0,a)
  }
  tower.pipe('#989a93',0,46.274,-radius-3.14,radius*2+1.246,.935)
  base.box('#bfafa0',0,4.81,-2.519,25.119,1.825,5.982)
  base.box('#4d4843',0,2.313,-2.409,25.07,4.054,.349)
  base.box('#bdad96',-6.462,2.076,-.478,6.593,3.896,1.31)
  for(let j=-5;j<=5;j++){
    base.box('#686769',j*2.311,2.246,-.141,.151,4.102,.161)
    base.box('#ad9271',j*2.311,3.691,-.146,2.265,.287,.214)
    base.box(light,j*2.311,3.432,-.114,1.872,.082,.106)
    base.box(glass,j*2.311,2.236,-.16,2.034,2.807,.047)
  }
  const sign=print(paint(620,249,c=>{
    c.fillStyle='#c4bdb1';c.fillRect(0,0,620,249)
    c.fillStyle='#bd776d';c.font='900 111px sans-serif';c.fillText('HH',16,121)
    c.fillStyle='#241b1b';c.font='bold 54px "PingFang HK",sans-serif';c.fillText('合   和',221,69)
    c.font='bold 51px sans-serif';c.fillText('HOPEWELL',221,129)
    c.font='34px "PingFang HK",sans-serif';c.fillText('皇后大道東 183 號',29,193)
    c.font='22px sans-serif';c.fillText('183 QUEEN’S ROAD EAST',31,226)
  }))
  board(base,sign,-6.376,2.076,.204,5.416,2.174,0,tan)
  k.place(tower,'Hopewell Centre · circular tower',p,'wall',69)
  k.place(base,'Hopewell Centre · Queen’s Road East lobby',p,'wall',56)
}

function indigo(k:MarketKit){
  const p=axis(toyAxis,80.292,4.401,pi)
  const m=new Module(),sign=new Module()
  for(const s of sides){
    const x=5.767*s
    m.box('#bcb9af',x,2.677,-1.833,4.066,5.025,3.863)
    for(let j=0;j<7;j++)m.box('#756f69',x,.649+j*.644,.113,4.135,.017,.021)
    for(let j=-1;j<=1;j++)m.box('#756f69',x+1.108*j,2.617,.114,.019,4.967,.022)
    m.box(iron,x,3.611,.167,3.93,.806,.124)
    for(let j=0;j<6;j++)m.box(zinc,x,3.277+j*.125,.252,3.948,.025,.029)
  }
  m.box(ink,0,2.557,-4.588,7.992,4.782,.561)
  m.box('#b09873',0,4.423,-2.014,7.923,.837,4.371)
  m.box('#56504b',0,.207,-2.022,7.806,.072,4.453)
  for(let j=-2;j<=2;j++){
    m.box('!#f6cb7c',0,3.987,-2.38+j*.822,7.798,.093,.682)
    m.box('#dbdacf',j*1.672,.249,-2.071,.064,.018,4.223)
  }
  for(let j=0;j<11;j++){
    m.box('#445965',0,6.136+j*2.981,-1.142,15.661,2.866,2.244)
    m.box(zinc,0,4.74+j*2.981,.037,15.773,.233,.487)
    for(let r=0;r<12;r++)m.box('#acb4b4',(r-5.5)*1.265,6.183+j*2.981,.222,.072,2.872,.237)
    for(let q=0;q<4;q++){
      const x=(q-1.5)*3.79
      beam(m,v3(x-1.671,4.801+j*2.981,.415),v3(x+1.649,7.572+j*2.981,.415),copper,.124,.235)
    }
  }
  const word=print(paint(451,186,c=>{
    c.fillStyle='#c4c1b9';c.fillRect(0,0,451,186)
    c.fillStyle='#302520';c.font='bold 72px sans-serif';c.fillText('hotel',139,73)
    c.font='bold 77px sans-serif';c.fillText('INDIGO',139,141,294)
    c.beginPath();c.moveTo(104,22);c.bezierCurveTo(92,78,136,103,89,147)
    c.bezierCurveTo(-15,163,7,71,104,22);c.fill()
  }))
  board(sign,word,5.748,2.316,.209,2.994,1.216,0,stone)
  k.place(m,'246 · porte cochère',p,'wall',48)
  k.place(sign,'Hotel Indigo · wall mark',p,'wall',35)
}

function office(k:MarketKit,p:Pose,width:number,id:number,mark?:[string,string]){
  const m=new Module()
  const bayCount=Math.max(2,Math.round(width/3.65)),bay=width/bayCount
  const blue=id%2===0,color=blue?'#345263':'#655651',trim=blue?'#829da2':'#bda486'
  m.box(color,0,11.44,-1.53,width,22.69,2.997)
  for(let row=0;row<6;row++){
    const y=6.057+row*2.84
    m.box(trim,0,y,.066,width,.425,.209)
    m.box(blue?'#24404c':'#4c4143',0,y+.36,.052,width,.294,.337)
    for(let i=0;i<bayCount;i++){
      const x=(i-(bayCount-1)*.5)*bay
      m.box('#a2a198',x,y+1.444,.165,.073,2.638,.08)
      m.box(trim,x-bay*.5,y+1.444,.203,.143,2.686,.18)
      if((row+i+id)%5===0)m.box('#636a67',x+bay*.25,y+1.845,.128,bay*.435,1.627,.094)
    }
  }
  for(let i=0;i<bayCount;i++){
    const x=(i-(bayCount-1)*.5)*bay
    m.box(pearl,x-bay*.5,2.458,.163,.445,4.831,.438)
    m.box('#615b54',x,2.214,.017,bay-.379,3.982,.141)
    m.box(glass,x,2.229,.161,bay-.411,3.916,.07)
    for(const s of sides)m.box(zinc,x+s*.924,2.141,.236,.059,3.896,.058)
    m.box(zinc,x,2.142,.248,.065,3.982,.076)
    m.box(light,x,3.729,.31,bay-.756,.078,.137)
    if(i%2===0){
      m.box(stone,x,1.061,.133,bay-.397,1.566,.236)
      m.box('#b7a17f',x,1.847,.188,bay-.467,.076,.267)
    }
  }
  m.box(trim,0,4.878,.121,width+.06,1.311,.551)
  m.box(iron,0,4.11,.549,width+.039,.148,1.742)
  m.box(glass,0,4.16,.86,width,.078,1.106)
  if(mark)board(m,face(...mark,blue?'#233648':brown,cream,675),0,4.864,.424,Math.min(width-.642,6.726),.94,0,trim)
  k.place(m,'Queen’s Road East · '+id,p,'wall',53)
}

function bicycle(k:MarketKit,p:Pose){
  const m=new Module()
  for(const s of sides){
    m.add(wheel,ink,s*.433,.587,0,.678,.678,.673)
    m.pipe(zinc,s*.433,.587,0,.114,.128,half)
    for(let i=0;i<5;i++)m.box(iron,s*.433,.587,0,.598,.008,.012,0,0,i*pi/5)
  }
  for(const [a,b,h,t] of [[-.435,-.231,.593,1.021],[-.436,0,.59,.612],[-.21,0,1.17,.618],
    [0,.36,.618,1.084],[.433,.347,.59,1.198],[-.241,.34,1.044,1.044]])
    beam(m,v3(a,h,0),v3(b,t,0),'#234639',.035)
  m.box(ink,-.241,1.191,0,.229,.06,.142)
  m.box(iron,.364,1.209,0,.04,.046,.476)
  m.box('#bb8a52',-.503,1.23,.015,.468,.415,.362)
  m.box('#d6be84',-.502,1.245,.015,.077,.454,.401)
  k.place(m,'delivery bicycle',p,'low',19)
}

export function queenQuarter(k:MarketKit){
  postOffice(k)
  postReturn(k)
  hopewell(k)
  indigo(k)
  office(k,kerb(-20.89,-7.98),10.811,4,['大新金融中心','Dah Sing Financial Centre'])
  office(k,kerb(-62.71,8.16),17.195,7,['胡忠大廈','Wu Chung House'])
  office(k,kerb(-48.313,8.08),11.393,9)
  office(k,kerb(-79.13,8.173),14.773,11)
  for(const [i,[u,v,w]] of [[-89,-8.46,8.738],[-80.33,-8.289,6.072],[-72.76,-8.347,7.241],
    [-65.361,-8.068,7.348],[-58.16,-8.063,6.648],[-51.16,-7.947,6.727],[-44.27,-7.929,6.675],
    [-39.777,-7.896,2.189],[-33.15,-8.643,5.767],[-19.54,8.042,10.413],[-9.954,8.327,8.543],
    [14.343,8.017,9.616],[23.82,8.138,8.753],[34.671,7.984,12.546],
    [33.432,-8.025,13.948],[46.318,-8.061,11.66]].entries()){
    const p=kerb(u,v)
    if(i===3||i===4)office(k,p,w,i)
    else{
      tenement(k,p,w,132+i,6+i%4,4.04,i===8?'#b6b3ab':'')
      streetUnit(k,p,w,132+i)
    }
  }
  for(const [i,u] of [-91,-82.1,-70.3,-59.12,-43.46,-32.23,-22.41,-9.22,20.44,32.85].entries()){
    const m=new Module()
    const s=i%2?1:-1
    const p=kerb(u,s*4.221)
    m.pipe(iron,0,2.44,0,.105,4.565)
    m.pipe(zinc,0,.69,0,.178,.885)
    m.box(zinc,0,4.618,.467,.094,.082,1.018)
    m.box(iron,0,4.529,.956,.572,.139,.459)
    m.box(light,0,4.449,.951,.439,.065,.318)
    k.place(m,'kerb light '+i,p,'low',31)
    if(i%3===0)tree(k,kerb(u+3.63,-s*6.986),124+i)
  }
  for(const u of [-77.22,-52.45,-25.96])bicycle(k,kerb(u,6.491))
  const pots=new Module()
  for(let j=0;j<6;j++)flower(pots,(j-2.5)*.362,.242,0,j)
  k.place(pots,'bronze planters',kerb(-59.4,6.808),'low',22)
  const p=kerb(-39.891,6.154)
  const rail=new Module()
  for(let j=0;j<5;j++){
    rail.pipe(jade,j*2.117,.731,0,.066,1.032)
    for(const h of [.529,.872,1.224])rail.box(zinc,j*2.117+1.057,h,0,2.112,.041,.049)
  }
  k.place(rail,'old post office · railing',p,'low',34)
  for(let j=0;j<3;j++) {
    const z=-43.78-j*4.82
    const lane=[{x:1207.27,z:z-4.41},{x:1241.861,z:z-2.601}]
    strip(k.surface,lane,-2.52,2.52,.142,k.paving,'Wan Chai Road east footpath')
  }
  // Return walls on Wan Chai Road and in King Sing Street give depth
  // beyond the walk limits without claiming additional playable entrances.
  for(let i=0;i<4;i++){
    const r={x:1191.9+i*9.783,z:-59.677+i*2.251,yaw:-.182}
    tenement(k,r,10.176,84+i,8)
    streetUnit(k,r,10.176,24+i)
  }
  const lane=axis(queenAxis,14.082,25.11)
  streetUnit(k,lane,10.891,55)
  tenement(k,lane,10.891,86,8)
}
