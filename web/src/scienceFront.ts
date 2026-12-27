import * as T from 'three'
import {Module, repeated, seeded, type Art} from './art'

// Hong Chong Road faces -Z. Street order follows hung-hom-walk.json.
// The road bend is compressed here. Bay counts, floor heights and interiors
// are scenery estimates, with a common .22 m threshold at the pavement.
const sides=[-1,1],ivory='#d9d9ca',rail='#bac7bf',ink='#2c3a42',warm='!#ffdf9c'
const leaves=new T.IcosahedronGeometry(.5,0)

function planter(m:Module,x:number,y:number,z:number,w:number){
  m.box('#88887d',x,y+.25,z,w,.5,.84)
  m.box('#d1c9b2',x,y+.5,z,w+.074,.092,.91)
  m.box('#414e38',x,y+.562,z,w-.14,.083,.78)
  for(let j=0,n=Math.floor(w*3);j<n;j++){
    const h=.58+.28*Math.cos(j*4)
    m.add(leaves,['#4a643f','#6b8645','#99ae52'][j%3],x+w*((j+.5)/n-.5),y+.56+h*.29,
      z+.14*Math.sin(j*5),.74,h,.71,0,j*2,j*.41)
  }
}

function engine(m:Module,x:number,z:number,ladder:boolean){
  const red=ladder?'#d2392c':'#b72727'
  m.box('#272a30',x,.24,z+3.62,2.54,.03,7.18)
  m.box(red,x,1.598,z+3.8,2.31,1.92,7.08)
  m.box(red,x,1.91,z+1.19,2.38,2.23,2.19)
  m.box('#ebe2c9',x,2.934,z+1.2,2.424,.199,2.27)
  m.box('#223640',x,2.341,z+.077,2.22,.921,.107,-.094)
  m.box('#426173',x,2.562,z+.043,2.16,.319,.091,-.094)
  m.box('#182731',x,2.352,z+.008,.063,.909,.044,-.094)
  m.box('#302f30',x,1.367,z+.069,1.41,.62,.099)
  for(let i=0;i<4;i++)m.box('#807f78',x,1.153+i*.142,z+.011,1.315,.036,.041)
  m.box('#e2dbbf',x,.806,z+.111,2.391,.3,.319)
  m.box('#3a4143',x,.812,z-.068,.54,.144,.051)
  for(const side of sides){
    m.box('#18333d',x+side*1.196,2.352,z+1,.035,.89,1.658)
    m.box('#fada73',x+side*1.164,1.637,z+3.847,.096,.108,7.033)
    m.box('#35373b',x+side*1.215,2.41,z+.283,.445,.055,.065)
    m.box('#28363a',x+side*1.369,2.288,z+.271,.151,.338,.173)
    m.box(ink,x+side*.61,2.071,z-.045,.81,.041,.04,0,0,-.19)
    m.box('!#fae6b8',x+side*.954,1.157,z+.035,.309,.18,.177)
    m.box('#ffd364',x+side*1.014,1.666,z+.065,.302,.109,.123)
    m.box('#284b78',x+side*.842,3.16,z+.56,.401,.206,.431)
    m.box('!#679bcd',x+side*.842,3.209,z+.529,.425,.067,.422)
    for(const u of [1.43,5.794]){
      m.pipe('#202731',x+side*1.094,.731,z+u,1.028,.297,0,Math.PI/2)
      m.pipe('#777d7d',x+side*1.244,.731,z+u,.606,.035,0,Math.PI/2)
    }
    for(let i=0;i<3;i++){
      m.box('#929a98',x+side*1.167,1.824,z+3.113+i*1.67,.044,1.274,1.554)
    }
    if(ladder){
      m.box(ivory,x+side*.376,3.357,z+3.42,.083,.23,7.918)
      for(const k of [2.68,5.89])m.box('#707779',x+side*.376,2.88,z+k,.118,.783,.22)
    }
  }
  if(ladder)for(let i=0;i<20;i++)m.box(rail,x,3.372,z-.41+i*.393,.748,.067,.087)
}

// The crescent corner and stepped jade ribbons continue around the fire
// headquarters, over a deep appliance hall with partially folded doors.
function station(scene:T.Object3D,apron:T.Material){
  const m=new Module(),x0=12.48,red='#ac3430',jade='#26675d'
  m.box(apron,0,-.035,0,18.91,.51,21.97)
  m.box('#435058',0,2.533,4.67,18.25,4.678,10.512)
  m.box('#707977',-3,.227,-4.561,11.684,.014,8.223)
  engine(m,-6.784,-7.139,true)
  engine(m,-2.909,-6.284,false)
  for(let i=0;i<4;i++){
    const x=-8.73+i*3.873
    m.box(ivory,x,2.598,-4.374,.462,4.787,8.092)
    m.box('#57564f',x,.58,-8.459,.45,.72,.104)
    m.box('#464a46',x,3.829,-8.451,.218,.489,.151)
    m.box('!#cd5134',x,3.959,-8.538,.134,.127,.043)
    m.box('#2a5a41',x,3.718,-8.538,.134,.127,.043)
    m.box('#f5b948',x,.845,-8.524,.42,.103,.045)
    m.box('#eed28c',x,.229,-9.731,.067,.014,2.436)
    if(i===3)break
    const cx=x+1.936
    m.box('#ccd0bd',cx,4.568,-8.141,3.56,.478,.346)
    m.box('!#e5eccb',cx,4.557,-7.253,2.332,.076,.273)
    for(const side of sides){
      const u=cx+side*1.56
      m.box(red,u,2.294,-7.879,.284,4.129,.852)
      m.box('#591e25',u,2.296,-8.308,.046,4.102,.028)
      m.box(ink,u,2.561,-8.336,.267,.512,.032)
      if(i===2){
        m.box(red,cx+side*.731,2.307,-8.033,1.432,4.166,.175)
        for(let k=0;k<2;k++){
          const a=cx+side*(.375+k*.713)
          m.box('#e35545',a,2.279,-8.131,.072,4.127,.03)
          m.box('#293940',a,2.575,-8.155,.491,.565,.037)
          m.box('#f4c86a',a,1.311,-8.15,.648,.107,.048)
        }
      }
    }
  }
  m.box('#7b817d',-2.9,4.885,-8.27,12.32,.238,.742)
  m.box(ivory,-2.9,5.037,-8.39,12.42,.15,.754)
  m.box('#536561',5.19,2.558,-1.66,4.271,4.751,6.76)
  m.box('#365662',5.321,2.083,-5.11,4.168,3.327,.164)
  for(let j=0;j<4;j++)m.box(rail,3.4+j*1.27,2.297,-5.224,.082,4.132,.126)
  m.pipe(ivory,7.608,2.576,-6.37,.928,4.883)
  m.box('#a2bdb6',8.192,2.52,2.671,1.02,4.728,13.834)
  m.box('#d5d5c8',8.619,2.537,4.26,1.362,4.824,9.82)
  for(let i=0;i<5;i++){
    const z=-3.9+i*1.262
    m.box('#59777a',8.972,2.68,z,.14,3.166,1.198)
    m.box(rail,9.087,2.68,z-.632,.175,3.284,.084)
  }
  for(const y of [.948,3.523,4.331])m.box(ivory,9.079,y,-1.426,.181,.129,6.479)
  for(let j=0;j<7;j++)m.box('#6e7877',9.317,1.284+j*.246,4.432,.094,.143,4.057)
  planter(m,6.192,.22,-9.11,5.117)
  for(const x of [3.71,4.11,4.51]){
    m.pipe(red,x,.826,-6.126,.128,1.21)
    m.pipe(red,x,1.326,-6.203,.193,.327,Math.PI/2)
    m.pipe('#d5b77d',x,1.326,-6.399,.164,.069,Math.PI/2)
  }
  const levels=13,r=4.93,floor=2.56,top=4.94+levels*floor
  for(let i=0;i<levels;i++){
    const y=4.94+i*floor,glass=i%3===1?'#748a89':'#63787a'
    const edge=5.636-i*.793
    for(const [h,height,wide] of [[.676,1.352,1],[1.956,1.208,0]]){
      const shade=wide?ivory:glass
      m.box(shade,-2.562,y+h,.455,13.29,height,17.33+wide*.206)
      m.box(shade,6.519,y+h,2.85,4.88,height,12.54+wide*.154)
      m.pipe(shade,4.04,y+h,-3.28,r*1.909,height)
      for(let j=0;j<8;j++){
        const a=(j+.5)*Math.PI/16,rad=r+.107*wide
        m.box(wide&&4.04+r*Math.sin(a)>edge?jade:shade,4.04+rad*Math.sin(a),y+h,
          -3.28-rad*Math.cos(a),1.012,height,.165,0,-a)
      }
    }
    if(edge<4.08)m.box(jade,(edge+4.08)/2,y+.675,-8.354,4.08-edge+.046,1.34,.143)
    m.box(jade,9.015,y+.679,-.37,.17,1.358,5.91)
    m.box('#adb3b0',-2.562,y+1.34,-8.323,13.33,.081,.151)
    m.box('#e8e5d7',-.213,y+2.516,9.162,18.37,.091,.138)
    if(i%2===1)m.box('!#ccb790',-.28-i%4,y+1.921,-8.224,1.691,.947,.062)
  }
  for(let j=0;j<=8;j++){
    const a=j*Math.PI/16
    m.box('#aebdb8',4.04+5.026*Math.sin(a),(4.94+top)/2,-3.28-5.026*Math.cos(a),
      .062,top-4.94,.076,0,-a)
  }
  for(let j=0;j<16;j++)m.box('#c7ccc1',-9.064+j*.87,(4.94+top)/2,-8.261,.041,top-4.94,.086)
  for(const side of sides){
    const x=side>0?9.08:-9.185
    for(const z of [1.042,8.107])m.box(ivory,x,(4.94+top)/2,z,.502,top-4.92,2.81)
  }
  m.box('#89918f',-.283,top+.156,1.614,17.816,.32,14.998)
  m.box('#adb3ad',-2.616,top+1.215,4.564,8.91,2.128,4.924)
  for(let i=0;i<4;i++)m.box(ink,-2.616,top+.803+i*.257,2.061,7.772,.123,.134)
  m.finish(scene,'Science · fire station',x0,-491)
}

// A curtain wall block, with different glass bands wrapping all four sides.
// The aluminium blades extend past the glass and through the shadow joints.
function curtain(m:Module,x:number,z:number,w:number,d:number,base:number,n:number){
  const random=seeded(182+n),pitch=2.74,height=n*pitch
  const tint=['#6d92a4','#567788','#91a9ab','#557483','#75939c']
  m.box(ink,x,base+height/2,z,w-.091,height,d-.091)
  for(let j=0;j<n;j++){
    const y=base+j*pitch
    m.box(tint[j%5],x,y+1.219,z,w,2.367,d)
    m.box('#465d68',x,y+2.552,z,w+.036,.281,d+.036)
    m.box('#afc0bd',x,y+2.406,z,w+.064,.071,d+.064)
  }
  for(const side of sides){
    const count=Math.round(w/.89)
    for(let i=0;i<=count;i++){
      const xx=x-w*.5+w*i/count,zz=z+side*(d*.5+.078)
      const wide=[0,1,6,9].includes(i%11)
      m.box(wide?ivory:'#95a9ae',xx,base+height/2,zz,wide?.279:.072,height,.224)
      if(i===count)continue
      for(let j=0;j<n;j++){
        const k=random()
        if(k<.45)continue
        const colour=k>.929?'!#d9b675':k>.75?'#375062':'#a3b8bb'
        m.box(colour,xx+w/count/2,base+1.38+j*pitch,zz-.045*side,w/count-.082,1.926,.028)
      }
    }
    for(let i=0;i<=6;i++){
      m.box(i%3?rail:'#d6d9d4',x+side*(w*.5+.067),base+height/2,z+(i-3)*d/6,
        .213,height,i%3?.079:.369)
    }
  }
  m.box('#d6dad3',x,base+height+.129,z,w+.35,.268,d+.352)
}

function lobby(m:Module,glass:T.Material,wood:T.Material){
  // An open court between the two masses, looking into a glazed entrance.
  m.box('#485055',-4.477,3.084,4.924,11.374,5.842,8.452)
  m.box(wood,-4.397,3.268,.697,10.573,5.561,.141)
  m.box('#655041',-10.168,3.126,-3.302,.822,5.792,8.74)
  for(let j=0;j<8;j++){
    m.box('#bb9062',-9.685,2.945,-7.026+j*.938,.201,5.547,.122)
    if(j%2===1)m.box(warm,-9.587,2.448,-7.026+j*.938,.067,1.998,.091)
  }
  m.box('#8b6750',-4.473,.797,-.128,4.88,1.186,.876)
  m.box('#e4c483',-4.473,1.392,-.128,4.94,.102,.952)
  for(let j=0;j<25;j++){
    const x=-9.536+j*.423
    m.box('#6c4b40',x,3.074,.554,.078,5.512,.182)
    m.box(warm,x,5.49,.404,.199,.069,.168)
  }
  for(const side of sides){
    const x=-4.478+2.94*side
    m.box(ink,x,2.917,-3.41,.254,5.414,8.283)
    m.box('#ba9469',x,2.894,-7.657,.198,5.349,.134)
    m.box(warm,x,2.992,-7.746,.046,3.347,.073)
    m.box('#c3aa82',-4.478+.113*side,1.428,-3.188,.068,1.246,.091)
    planter(m,-4.478+4.388*side,.22,-8.826,2.473)
    for(const z of [-4.35,-7.49])m.pipe(rail,x,2.802,z,.425,5.188)
  }
  for(let j=0;j<10;j++){
    const x=-9.58+j*1.02
    m.panel(glass,x+.51,2.724,-3.051,1.018,4.983,0,Math.PI)
    m.box('#9eaeaa',x,2.724,-3.064,.067,5.012,.117)
    m.box('#d6bf92',x+.511,1.462,-3.071,.948,.053,.033)
    m.box('#4c5d64',x+.511,3.435,-3.095,1.012,.149,.158)
  }
  m.box('#2b383f',-4.478,5.396,-5.767,10.804,.327,5.831)
  m.box('#a6b2ae',-4.478,5.541,-5.842,10.973,.108,5.882)
  for(let j=0;j<14;j++){
    const x=-9.447+j*.764
    m.box('#b88553',x,5.19,-5.83,.099,.122,5.543)
    if(j%2===0)m.box(warm,x+.32,5.208,-5.79,.076,.048,5.52)
  }
  m.box(warm,-4.478,5.344,-8.698,10.097,.076,.067)
  m.box('#3d4646',-4.478,.236,-6.148,4.684,.039,6.155)
  for(const side of sides)m.box('#c6a67d',-4.478+2.26*side,.264,-6.148,.048,.024,6.142)
  for(let i=0;i<7;i++)m.box('#607074',-4.478,.267,-3.334-.927*i,4.642,.016,.036)
  for(let j=0;j<15;j++){
    const angle=j*2.4,r=.44+.081*j,h=.72+.42*Math.sin(j*1.4)
    const x=-4.478+Math.sin(angle)*r,z=-1.66+Math.cos(angle)*r*.54
    m.pipe('#ab8c5e',x,4.778-h*.5,z,.043,h+1.522)
    m.box(warm,x,4.068-h,z,.154,.369,.139)
  }
}

function hotel(scene:T.Object3D,paving:T.Material,glass:T.Material,wood:T.Material){
  const m=new Module()
  m.box(paving,0,-.035,0,21.34,.51,21.97)
  lobby(m,glass,wood)
  // Exposed planted terrace and a high soffit between the teaching block
  // and guest rooms. The skyline steps back behind the projecting podium.
  m.box('#42515c',5.589,3.146,1.761,10.051,5.886,14.841)
  m.box('#324353',5.678,3.142,-6.016,9.881,5.89,2.555)
  for(let i=0;i<17;i++){
    const x=1.057+.566*i
    m.box(i%4?rail:ivory,x,3.009,-7.529,i%4?.122:.33,5.629,.506)
    if(i%3===1)m.box('!#bc946c',x+.197,3,-7.361,.16,4.119,.041)
  }
  planter(m,5.761,.22,-8.413,9.41)
  m.box('#7a8c91',0,6.053,.827,21.043,.526,17.223)
  m.box('#bcc8bf',0,6.268,-7.837,21.096,.233,.192)
  m.box('#486977',-4.911,11.978,4.322,11.255,11.379,9.383)
  for(let i=0;i<9;i++)m.box(rail,-10.16+1.28*i,11.977,-.44,.088,11.371,.347)
  for(let j=0;j<2;j++)m.box(ivory,-5.022,9.902+j*3.547,-.46,10.757,.175,.43)
  for(let i=0;i<6;i++){
    m.panel(glass,-9.824+1.808*i,6.904,-7.681,1.808,1.118,0,Math.PI)
    m.box(rail,-10.658+1.808*i,6.904,-7.717,.063,1.205,.096)
  }
  m.box(rail,-5.16,7.491,-7.729,10.857,.072,.095)
  planter(m,-5.166,6.323,-6.818,10.189)
  for(const x of [-9.62,-.407])m.pipe('#acbdba',x,11.966,-2.211,.524,11.413)
  m.box('#475a63',-4.655,17.681,-.33,11.653,.683,14.662)
  for(let j=0;j<7;j++)m.box(warm,-9.607+j*1.413,17.318,-4.215,.104,.053,5.708)
  curtain(m,5.242,.911,10.358,16.718,6.307,6)
  curtain(m,-2.355,.453,15.944,14.391,17.995,2)
  m.box('#263842',-2.355,24.31,1.126,15.473,1.689,13.503)
  curtain(m,-2.355,.902,15.944,13.926,25.14,13)
  m.box('#5d6c72',-4.831,61.771,2.632,9.474,1.669,8.293)
  m.box('#d9dad0',-4.831,62.646,2.632,9.697,.124,8.466)
  m.finish(scene,'Science · hotel',-7.73,-491)
}

function university(scene:T.Object3D,paving:T.Material,glass:T.Material){
  const m=new Module()
  m.box(paving,1.443,-.035,0,9.596,.51,21.97)
  // Narrow end wall, deep blue-green teaching rooms and a recessed stair
  // screen facing the bridge. The old service road ends at x=-28.
  m.box('#505967',1.54,8.16,-.294,8.429,16.195,18.774)
  m.box('#425464',.845,17.941,2.78,7.748,35.827,13.284)
  for(let i=0;i<10;i++){
    const y=1.97+3.317*i
    m.box(i%2?'#779b9a':'#69918e',.83,y,2.738,7.836,2.769,13.497)
    m.box('#d2d9d4',.831,y+1.377,2.738,8.02,.211,13.643)
    for(let j=0;j<3;j++){
      m.box('#495865',-3.166,y,-1.611+4.387*j,.258,3.297,.236)
      if((i+2*j)%5===3)m.box('!#d0ac74',-3.124,y,.481+4.387*j,.041,2.328,2.851)
    }
  }
  m.box('#4c5c67',1.677,17.673,-1.271,6.737,35.348,8.447)
  for(let j=0;j<3;j++){
    const x=-.888+j*1.937
    m.box('#333e48',x,25.164,-5.511,.268,20.462,.143)
    m.box('#829093',x+.188,25.164,-5.612,.09,20.463,.281)
  }
  m.box('#707e84',1.673,35.555,-1.271,6.745,.468,8.469)
  m.box('#9aafb2',.841,35.916,1.715,8.337,.283,16.055)
  for(const s of sides){
    m.box('#4c5962',1.537+3.543*s,8.427,-9.731,1.262,15.498,.981)
    m.box('#9fadb0',1.537+2.932*s,8.299,-10.263,.218,15.744,.148)
    m.box(warm,1.537+2.954*s,3.391,-10.345,.115,4.818,.083)
  }
  // A return visible from the stair: dark slotted rain screen, vents
  // and double-height window behind pale concrete blades.
  for(let j=0;j<6;j++){
    const z=-9.135+j*.929
    m.box('#32414a',-2.69,2.401,z,.145,4.306,.866)
    m.box('#97a6a4',-2.837,2.401,z-.457,.257,4.374,.064)
    for(let k=0;k<3;k++)m.box('#465760',-2.717,6.198+k*3.656,z,.137,2.734,.799)
  }
  for(let j=0;j<5;j++){
    const y=4.586+j*2.767
    m.box('#738589',-2.846,y,-7.079,.358,.179,5.983)
    if(j===0)m.box(warm,-2.953,y-.114,-7.079,.065,.084,5.829)
  }
  for(let j=0;j<13;j++)m.box('#63777a',-2.757,1.161+j*.162,-5.446,.159,.077,1.716)
  m.box('#252e34',-3.062,1.316,-7.986,.297,2.357,.149)
  m.box('#e7e2c6',-3.117,2.276,-7.986,.051,.087,.17)
  // Three stacked glazed landings above the recessed lecture wing.
  for(let j=0;j<3;j++){
    const y=4.254+j*3.691
    m.box('#60767b',1.537,y+1.606,-9.707,5.785,3.21,.115)
    m.box('#c3c9bf',1.537,y,-9.989,5.782,.226,.763)
    for(let k=0;k<4;k++)m.box(rail,-1.232+k*1.847,y+1.642,-9.936,.082,3.461,.374)
    m.box(warm,1.559,y+2.623,-9.801,4.943,.093,.061)
    m.panel(glass,1.537,y+.636,-10.243,5.724,1.117,0,Math.PI)
    m.box(rail,1.537,y+1.181,-10.253,5.704,.063,.079)
  }
  m.box('#28404d',1.538,2.146,-9.783,5.713,3.787,.331)
  for(let j=0;j<5;j++)m.box('#b1b7ad',-1.19+j*1.36,2.283,-10.014,.066,3.756,.145)
  m.box('#ddd4b6',1.537,3.752,-10.375,5.821,.193,1.019)
  for(const s of sides){
    m.box('#caab6e',1.531+s*.185,1.556,-10.095,.053,.618,.109)
    m.box('#a8b4b7',1.531+s*1.514,1.597,-9.978,2.61,.067,.058)
  }
  planter(m,-1.507,.22,-10.289,2.507)
  m.finish(scene,'Science · university',-24.72,-491)
}

export function scienceFront(scene:T.Object3D,art:Art){
  const paving=new T.MeshLambertMaterial({map:repeated(art.paving,6,6),color:'#d9d9d5'})
  const apron=new T.MeshLambertMaterial({map:repeated(art.asphalt,5,5),color:'#cbcdc9'})
  const glass=new T.MeshLambertMaterial({color:'#91cbd5',transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide})
  station(scene,apron)
  hotel(scene,paving,glass,new T.MeshLambertMaterial({map:repeated(art.oak,3,2)}))
  university(scene,paving,glass)
}
