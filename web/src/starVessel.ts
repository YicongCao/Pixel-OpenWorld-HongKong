import * as T from 'three'
import { batch, Pieces } from './starVesselGeometry.ts'
import { starDeck, starRows, starSeatHeight, type FerrySide } from './starVesselLayout.ts'

// Day Star, based on the 2023 Pier 7 photographs. Hull offsets, level heights
// and clearances are game dimensions. The waterline is local Y=0.
const pi=Math.PI, signs=[-1,1] as const
const green=0x236a4e, jade=0x357e56, pine=0x18483e, nearBlack=0x18242a
const cream=0xeeeadd, ivory=0xfff8e9, pearl=0xc6c9bf, brass=0xd7a967
const steel=0x95a7a5, oak=0x9d5231, mahogany=0x5b2e27, red=0xbd4236
const deck=starDeck.upper, bottom=starDeck.lower, ceiling=deck+2.48
const porthole=new T.CylinderGeometry(.5,.5,1,16).rotateX(pi/2)
const star=new T.ShapeGeometry(new T.Shape(Array.from({length:10},(_,i)=>{
  const a=i*pi/5,r=i%2 ? .207 : .50
  return new T.Vector2(r*Math.sin(a),r*Math.cos(a))
})))
// Long straight middle and a soft chine tapering towards both stems.
const half=[[0,4.30],[7,4.30],[9.6,4.24],[11.8,4.08],[13.5,3.81],
  [14.9,3.39],[16,2.84],[16.92,2.21],[17.62,1.50],[18.03,.72],[18.15,.095]]
const stations=[...half.slice(1).reverse().map(([x,z])=>[-x,z]),...half]
const edge=[...stations,...stations.slice().reverse().map(([x,z])=>[x,-z])]
function wrap(m:Pieces,c:number,y:number,h:number,sx=1,sz=1,tx=sx,tz=sz){
  for(let i=0;i<edge.length;i++){
    const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length]
    m.quad(c,[x*sx,y,z*sz],[u*sx,y,v*sz],[u*tx,y+h,v*tz],[x*tx,y+h,z*tz])
  }
}
function flat(m:Pieces,c:number,y:number,sx:number,sz:number,top=true){
  for(let i=1;i<stations.length;i++){
    const [x,z]=stations[i-1],[u,v]=stations[i],s=top?sz:-sz
    m.quad(c,[x*sx,y,z*s],[u*sx,y,v*s],[u*sx,y,-v*s],[x*sx,y,-z*s])
  }
}
function hull(m:Pieces){
  wrap(m,0x292932,-2.4,1.90,.61,.47,.947,.91)
  flat(m,0x292932,-2.4,.61,.47,false)
  wrap(m,0x343237,-.50,.57,.947,.91,.971,.947)
  wrap(m,0x11443d,.07,.16,.971,.947,.978,.957)
  wrap(m,0x185543,.23,.55,.978,.957,1,.99)
  wrap(m,nearBlack,.78,.14,1,.994)
  wrap(m,0x706051,.84,.048,1,1)
}
function planking(m:Pieces,upper:boolean){
  const y=upper?deck:bottom, s=upper ? .953 : 1
  flat(m,upper?0x79452f:0x493834,y-.004,s,.997)
  // Alternating wood and seams. Stop short of the curved periphery.
  for(let i=-22;i<=22;i++){
    const z=i*.18, L=(Math.abs(i)<16?15.92:15.92-((Math.abs(i)-15)/7)**2*4.8)*s
    let start=-L
    for(let j=0;start<L;j++){
      const end=Math.min(L,start+(j?4.45:1.3+(i*i*37%20)*.14))
      const tones=upper?[0x8c573d,0x96583c,0x835139,0x975e42]:[0x574135,0x523930,0x604738,0x664a3c]
      if(end-start>.014){
        m.box(tones[(i*i+3*j+41)%4],(start+end)/2,y-.009,z,end-start-.012,.018,.173)
        if(upper&&i%3!==0&&end-start>2.5){
          // A few short streaks running with the grain catch low side light.
          m.box(j%3?0x754733:0x9d6744,start+.902,y-.001,z+.028,1.17,.003,.012)
          m.box(0x704731,start+1.88,y-.001,z-.044,.82,.003,.014)
        }
      }
      start=end
    }
  }
  for(const s of signs){
    for(const x of [-1.40,1.40])m.box(0xdcb558,x,y+.004,s*3.43,.055,.007,1.61)
    for(const z of [2.65,4.19])m.box(0xdcb558,0,y+.004,s*z,2.83,.007,.06)
    for(let k=-2;k<=2;k++)for(const d of signs)
      m.box(0xe8c176,k*.55,y+.004,s*3.42,.046,.008,1.57,d*.34)
    m.box(steel,0,y+.007,s*4.25,2.96,.012,.091)
  }
}

function namePlate(){
  const map=typeof document!=='undefined'?document.createElement('canvas'):null
  if(map){
    map.width=768
    map.height=96
    const c=map.getContext('2d')!
    c.textAlign='center'
    c.font='bold 72px "PingFang HK",sans-serif'
    c.fillStyle='#351d15'
    c.fillText('星  D A Y   S T A R  晨',386,77,734)
    c.fillStyle='#f9da91'
    c.fillText('星  D A Y   S T A R  晨',384,73,734)
  }
  const texture=map?new T.CanvasTexture(map):null
  if(texture){
    texture.colorSpace=T.SRGBColorSpace
    texture.magFilter=T.NearestFilter
  }
  return new T.MeshLambertMaterial({map:texture,alphaTest:.36,color:map?0xffffff:brass})
}
function names(group:T.Group,material:T.Material,side:FerrySide){
  const shape=new T.PlaneGeometry(2.94,.39)
  for(const end of signs){
    const name=new T.Mesh(shape,material)
    name.position.set(end*14.9,1.284,side*3.49)
    name.rotation.y=(side<0?pi:0)+end*side*.398
    name.name='晨星 · Day Star'
    group.add(name)
  }
}

function bridge(m:Pieces,glass:Pieces){
  // The two working wheelhouses are down on the lower deck. Bollards,
  // mooring lines and ventilators occupy the foredecks outside their doors.
  for(const end of signs){
    const x=end*14.05
    m.box(cream,x,2.095,0,3.23,2.38,2.94)
    for(const s of signs){
      m.box(0x35474c,x,2.51,s*1.481,2.86,1.21,.068)
      for(let i=-1;i<=1;i++)glass.box(0x1d3d47,x+i*.922,2.51,s*1.532,.84,1.041,.036)
      for(const j of [-1,1])m.box(cream,x+j*.46,2.5,s*1.567,.048,1.213,.096)
      m.ring(0xe3a476,x,1.48,s*1.577,.75)
      m.box(0x46656e,x,2.778,s*1.522,2.696,.058,.026)
      m.box(0x729294,x-.408,2.931,s*1.522,.799,.079,.027)
      m.box(0x273636,x,1.851,s*1.542,3.039,.062,.084)
      m.box(green,x,1.745,s*1.574,3.129,.161,.044)
      m.rod(0x434850,.213,end*16.59,.87,s*.937,end*16.59,1.61,s*.937)
      m.rod(nearBlack,.33,end*16.59,1.56,s*.937,end*16.59,1.66,s*.937)
      for(let i=0;i<4;i++)m.ring(0xb69467,end*16.59,1.165+i*.087,s*.937,.47,0,pi/2)
      m.rod(0x967253,.071,end*16.59,1.49,s*.937,end*17.26,1.75,s*1.742)
      m.box(cream,end*12.57,2.08,s*2.69,.22,2.35,.211)
      m.box(brass,end*12.57,1.2,s*2.69,.26,.22,.258)
    }
    for(let k=-1;k<=1;k++){
      m.box(0x284047,end*15.691,2.48,k*.88,.078,1.24,.86)
      glass.box(0x294957,end*15.739,2.48,k*.88,.036,1.107,.77)
      m.box(0x68828a,end*12.419,2.49,k*.862,.04,1.056,.732)
    }
  }
}
function lowerWall(m:Pieces,s:FerrySide){
  const z=s*4.156
  for(const d of signs){
    for(let i=1;i<half.length;i++){
      const [x,u]=half[i-1],[a,v]=half[i],l=Math.hypot(a-x,v-u),yaw=s*d*Math.atan2(u-v,a-x)
      const X=d*(x+a)/2,Z=s*(u+v)*.489
      if(x>=7){
        m.box(green,X,1.285,Z,l+.016,.77,.095,yaw)
        m.box(jade,X,1.684,Z,l+.014,.062,.129,yaw)
      }
      m.box(0x144b3d,X,3.372,Z,l+.012,.376,.108,yaw)
      m.box(jade,X,3.56,Z,l+.012,.111,.129,yaw)
    }
    m.box(green,d*3.0,1.536,z,2.928,1.326,.12)
    m.box(jade,d*3.0,2.219,z,2.934,.061,.14)
    m.box(green,d*8.38,1.926,s*4.143,2.733,.56,.126,d*s*.023)
    for(const x of [1.587,2.316,4.475,7,9.67,12.11,15.93]){
      const u=x>15?2.77:x>12?3.921:x>9?4.083:4.16
      m.box(green,d*x,2.405,s*u,.154,1.594,.143)
      m.box(pine,d*x,3.185,s*u,.209,.155,.181)
    }
    for(const x of [2.95,5.93]){
      m.ring(0x26282b,d*x,1.44,s*4.347,1.15)
      m.ring(0x3a393b,d*x,1.44,s*4.387,.874)
      m.rod(0xb69d79,.056,d*(x-.2),1.966,s*4.398,d*(x-.65),2.431,z)
      m.rod(0x796448,.042,d*(x+.18),1.98,s*4.386,d*(x-.65),2.431,z)
    }
    for(const h of [1.32,1.693,2.06])for(const j of [-1,1])
      m.rod(steel,.039,d*5.725,h-.176,z,d*(5.725+1.253*j),h,z)
    m.ring(brass,d*10.83,1.294,s*4.115,.344)
    m.add(nearBlack,porthole,d*10.83,1.294,s*4.121,.231,.231,.031)
    m.box(pine,d*14.91,1.284,s*3.383,3.10,.474,.145,s*d*.398)
    m.rod(steel,.071,d*12.16,1.748,s*3.865,d*16.65,1.748,s*2.147)
  }
}

function upperWall(m:Pieces,glass:Pieces,s:FerrySide){
  const z=s*4.081
  for(const d of signs){
    for(const x of [1.617,3.98,8.09]){
      m.box(ivory,d*x,4.82,z,.094,2.442,.114)
      m.box(steel,d*x,5.888,z,.158,.171,.147)
    }
    m.box(cream,d*4.8,3.741,z,6.514,.298,.133)
    m.box(ivory,d*4.8,5.92,z,6.514,.312,.146)
    for(const h of [4.06,4.299,4.541])m.rod(steel,.04,d*1.52,h,z,d*8.03,h,z)
    m.rod(oak,.071,d*1.52,4.593,z,d*8.03,4.593,z)
    // Glazed end saloons taper in plan. Angular fillets draw the quarter-
    // circle shoulder where the open verandah meets the white waist.
    for(let i=0;i<5;i++){
      const x=7.40+i*.17,h=.079+.954*(1-Math.sqrt(1-((i+1)/5)**2))
      m.box(cream,d*x,3.887+h*.5,z,.173,h,.12)
    }
    const span=[[8.18,4.081],[9.93,4.006],[11.9,3.85],[13.75,3.51],[15.35,2.912],[16.5,1.922],[17.08,.99],[17.264,0]]
    for(let i=1;i<span.length;i++){
      const [x,u]=span[i-1],[a,v]=span[i]
      const l=Math.hypot(a-x,v-u),yaw=s*d*Math.atan2(u-v,a-x)
      const X=d*(x+a)/2,Z=s*(u+v)/2
      m.box(cream,X,4.083,Z,l+.048,.99,.144,yaw)
      m.box(cream,X,5.899,Z,l+.046,.387,.149,yaw)
      m.box(cream,d*x,5.134,s*u,.225,1.173,.198,yaw)
      if(l>1.47)m.box(ivory,X,5.141,Z,.101,1.191,.142,yaw)
      glass.box(0x5c8692,X,5.133,Z,l-.071,1.137,.018,yaw)
      m.box(0x76503a,X-d*(u-v)*.067,4.593,Z-s*(a-x)*.067,l+.016,.055,.124,yaw)
    }
    // External lifebuoys, individual hanger clips and lanyards.
    for(let i=0;i<14;i++){
      const x=2.162+.966*i, k=span.findIndex(v=>v[0]>x)
      const [a,u]=span[Math.max(0,k-1)],[b,v]=span[Math.max(1,k)]
      const Z=x<a?4.081:u-(x-a)*(u-v)/(b-a)
      const yaw=x<a?0:s*d*Math.atan2(u-v,b-a)
      m.ring(0xdad8c6,d*x,4.13,s*(Z+.156),.893,yaw)
      for(const j of signs){
        const u=d*x+j*.344*Math.cos(yaw),v=s*(Z+.156)-j*.344*Math.sin(yaw)
        m.box(0x887d69,u,4.13,v,.071,.054,.177,yaw)
        m.box(0xfdf3d7,u,4.196,v,.063,.056,.181,yaw)
      }
      m.box(0xc1b9a9,d*x,4.561,s*(Z+.122),.109,.101,.164,yaw)
      m.rod(0xc4b595,.025,d*x,3.72,s*(Z+.174),d*(x+.386),3.589,s*(Z+.107))
    }
  }
}

function bench(upper:boolean){
  const base=new Pieces(),back=new Pieces()
  const trim=upper?mahogany:0x253739, wood=upper?0x8a4226:0x254940
  // One reversible bench. Dark strips in the facing boards leave the
  // original narrow frame and light-coloured star-punched seat inserts.
  for(const s of signs){
    const z=s*1.096
    for(const d of signs)base.box(upper?steel:trim,d*.171,.201,z,.044,.396,.049)
    base.box(trim,0,.354,z,.51,.059,.069)
    back.box(upper?steel:trim,-.218,.599,z,.041,.562,.057,0,0,.27)
  }
  base.box(trim,0,starSeatHeight-.054,0,.493,.087,2.695)
  if(upper)for(let i=-2;i<=2;i++){
    base.box(0xf1e7cf,0,.437,i*.528,.421,.046,.47)
    base.add(0x9b7155,star,0,.461,i*.528,.226,.226,1,-pi/2)
  }
  else for(let i=-2;i<=2;i++)base.box(wood,i*.097,.438,0,.084,.044,2.675)
  back.box(trim,-.267,.841,0,.079,.211,2.704,0,0,.108)
  back.box(wood,-.222,.838,0,.023,.164,2.687,0,0,.108)
  back.box(upper?0xb8673b:jade,-.277,.943,0,.094,.023,2.695)
  if(upper)for(const s of signs){
    back.box(0x7d4228,-.308,.844,s*.67,.009,.121,1.296,0,0,.108)
    back.box(brass,-.319,.855,s*1.176,.015,.027,.027)
    back.box(0xaa6135,-.318,.896,s*.479,.011,.009,.872)
  }
  return {base:base.geometry(),back:back.geometry()}
}

function seating(room:T.Group,upper:boolean,material:T.Material){
  const {base,back}=bench(upper),y=upper?deck:bottom
  const locations=starRows.flatMap(x=>signs.map(side=>
    new T.Matrix4().makeTranslation(x,y,side*2.355)))
  const name=upper?'Upper':'Lower'
  batch(base,material,room,name+' benches',locations)
  const mesh=batch(back,material,room,name+' reversible backs',locations)
  let previous=1
  return (direction:FerrySide)=>{
    if(direction===previous)return
    previous=direction
    const matrix=new T.Matrix4()
    locations.forEach((p,i)=>mesh.setMatrixAt(i,matrix.makeScale(direction,1,direction).copyPosition(p)))
    mesh.instanceMatrix.needsUpdate=true
    mesh.boundingSphere=null
  }
}
function fittings(m:Pieces,glass:Pieces,upper:boolean,s:FerrySide){
  const y=upper?deck:bottom
  for(const d of signs){
    if(upper){
      // Full-height saloon screen beside a real centre doorway.
      m.box(0xbca77e,d*8.276,y+.353,s*2.457,.137,.706,3.067)
      m.box(mahogany,d*8.276,y+.751,s*2.457,.19,.094,3.067)
      m.box(cream,d*8.276,y+2.186,s*2.457,.147,.319,3.067)
      for(const z of [1.011,2.568,3.923]){
        m.box(mahogany,d*8.276,y+1.372,s*z,.154,1.424,.121)
        m.box(oak,d*8.276,y+1.372,s*z,.179,1.399,.068)
      }
      glass.box(0x6796a2,d*8.276,y+1.366,s*2.457,.035,1.142,2.928)
      // Life jackets stowed against the screen in a narrow chrome cage.
      for(let i=0;i<6;i++){
        m.box(i%2?0xd75a2c:0xf38148,d*8.035,y+.305,s*(1.315+i*.291),.247,.585,.265)
        m.box(0xf3c099,d*7.898,y+.381,s*(1.315+i*.291),.022,.051,.203)
      }
      for(const z of [1.12,1.991,2.95])m.box(steel,d*7.855,y+.34,s*z,.047,.683,.049)
      for(const h of [.121,.484,.664])m.box(steel,d*7.855,y+h,s*2.045,.048,.045,1.893)
      m.box(mahogany,d*8.276,y+1.049,s*.948,.198,2.097,.071)
      m.box(brass,d*8.276,y+1.075,s*.899,.051,.412,.053)
      // Fixed forward bench following the curved bow.
      m.box(mahogany,d*14.71,y+.371,s*1.535,.513,.134,2.47)
      m.box(cream,d*14.71,y+.442,s*1.535,.416,.031,2.221)
      m.box(oak,d*14.998,y+.711,s*1.535,.092,.633,2.44)
      for(const z of [.65,2.57])m.box(steel,d*14.71,y+.166,s*z,.369,.344,.049)
    }else{
      m.box(cream,d*1.913,y+1.05,s*1.984,.625,2.257,1.967)
      m.box(0xa99872,d*1.579,y+1.146,s*2.378,.072,1.604,.901)
      m.box(pearl,d*1.533,y+1.152,s*2.378,.035,1.558,.841)
      m.box(nearBlack,d*1.507,y+1.554,s*2.374,.022,.539,.528)
      for(let i=-2;i<=2;i++)m.box(steel,d*1.487,y+1.55,s*(2.374+i*.113),.026,.56,.029)
      m.rod(brass,.049,d*1.486,y+1.008,s*2.36,d*1.486,y+1.008,s*2.685)
      m.ring(red,d*1.489,y+1.334,s*1.45,.795,pi/2)
      m.box(0xefe8c4,d*1.482,y+.644,s*1.454,.137,.064,.794)
      m.rod(pearl,.478,d*7.889,y+.2,s*3.612,d*7.889,y+1.235,s*3.612)
      m.rod(ivory,.521,d*7.889,y+1.233,s*3.612,d*7.889,y+1.546,s*3.612)
      m.add(nearBlack,porthole,d*7.889,y+1.536,s*3.612,.386,.386,.51)
      m.ring(pearl,d*7.889,y+1.536,s*3.86,.449)
    }
    // Entry handles and inset floor mat are visible at the boarding camera.
    m.rod(upper?brass:steel,.047,d*1.425,y+.665,s*4.045,d*1.425,y+1.731,s*4.045)
    for(const h of [.68,1.714])m.rod(steel,.04,d*1.419,y+h,s*4.045,d*1.627,y+h,s*4.083)
    if(!upper){
      m.box(green,d*2.229,y+.479,s*1.984,.021,.702,1.961)
      m.box(steel,d*2.242,y+.852,s*1.984,.042,.044,1.972)
      m.box(0x3d4945,d*2.234,y+1.535,s*1.806,.018,.693,.846)
      for(let i=0;i<6;i++)m.box(steel,d*2.248,y+1.275+i*.097,s*1.806,.028,.039,.789)
      m.box(red,d*2.28,y+1.386,s*2.673,.122,.508,.191)
      m.box(nearBlack,d*2.29,y+1.69,s*2.673,.098,.109,.11)
      m.box(cream,d*2.35,y+1.429,s*2.673,.035,.198,.168)
    }
    m.box(0x352f2d,d*3.531,y+.003,s*.796,4,.005,.041)
    for(let i=0;i<6;i++)m.box(0x725743,d*(1.935+i*.75),y+.007,s*.797,.203,.007,.024)
  }
}
function overhead(m:Pieces,lights:Pieces,y:number,upper:boolean){
  const end=upper?15:12
  for(const s of signs){
    for(const z of [1.14,2.34,3.32]){
      const x=z>3?end-1.842:end
      m.box(upper?oak:red,0,y-.038,s*z,x*2,.051,.046)
      m.box(pearl,0,y-.061,s*z,x*2,.032,.038)
    }
    for(let i=-4;i<=4;i++){
      const x=i*(upper?3.32:2.715)
      m.box(pearl,x,y-.052,s*1.73,1.87,.102,.21)
      lights.box(0xffefd2,x,y-.115,s*1.73,1.77,.044,.131)
    }
    for(let i=-3;i<=3;i++){
      m.box(pearl,(i+.5)*3.53,y-.059,s*1.841,.069,.119,3.704)
      m.box(0xada698,(i+.5)*3.53,y-.126,s*1.841,.103,.018,3.706)
    }
    if(upper){
      for(const z of [-3.947,3.947]){
        m.box(0x78523c,s*4.88,y-.214,z,6.022,.041,.059)
        for(let k=0;k<7;k++)m.box(brass,s*(2.13+.907*k),y-.192,z,.032,.103,.068)
        lights.box(0xffdb9e,s*4.88,y-.244,z,6.036,.024,.047)
      }
      for(let i=0;i<4;i++){
        const x=s*(9.447+i*1.59),w=6.74-i*.505
        m.box(pearl,x,y-.154,0,.126,.129,w+.085)
        lights.box(0xffefd1,x,y-.233,0,.091,.029,w)
      }
      m.box(mahogany,s*8.276,y-.175,0,.206,.346,2.065)
      m.box(0x514f43,s*8.276,y-.201,0,.229,.183,1.558)
      for(let i=0;i<3;i++)m.box(pearl,s*8.276,y-.147-.058*i,0,.24,.021,1.52)
    }
  }
}

// The silhouette remains double ended even in a long shot across the water.
// Omit the foredeck gear and benches and combine the window row with the skin.
function distanceHull(){
  const m=new Pieces(),windows=new Pieces()
  const ring=new T.RingGeometry(.235,.419,8)
  hull(m)
  flat(m,cream,ceiling+.07,.956,.974)
  wrap(m,ivory,ceiling-.18,.25,.956,.974)
  wrap(m,jade,.92,.88,.995,.979)
  wrap(m,green,3.17,.43,.999,.982)
  wrap(m,0xaaa998,3.60,.94,.953,.962)
  wrap(m,0x344953,1.8,1.37,.925,.91)
  wrap(m,0x527078,4.54,1.37,.927,.905)
  for(const [x,z] of edge){
    m.box(green,x*.99,2.48,z*.972,.151,1.397,.154)
    m.box(cream,x*.949,5.174,z*.953,.151,1.33,.153)
  }
  for(const s of signs){
    m.box(cream,0,4.792,4.11*s,3.15,2.35,.18)
    m.box(green,0,2.255,4.133*s,3.15,1.98,.18)
    for(const d of signs){
      for(let i=0;i<14;i++){
        const x=1.98+i*.965,u=Math.max(0,x-8)
        const z=4.236-.022*u*u
        m.add(cream,ring,x*d,4.139,z*s,1,1,1,0,(s===1?0:pi)+s*d*u*.061)
        m.box(cream,x*d,5.18,(z-.23)*s,i>=6 ? .119 : .079,1.311,.094)
      }
      for(const x of [3.01,5.94])m.add(nearBlack,ring,d*x,1.536,s*4.347,1.34,1.34,1,0,s>0?0:pi)
      for(const x of [2,5.8]){
        m.box(cream,d*x,6.49,s*2.869,2.87,.457,1.39)
        m.box(red,d*x,6.49,s*2.869,.52,.496,1.411)
      }
      windows.box(0xffd78b,8*d,5.618,3.936*s,10.4,.066,.04)
    }
    m.box(ivory,12.196*s,7.735,0,.128,3.186,.13)
    m.box(ivory,12.196*s,8.795,0,.073,.073,3.12)
    m.add(nearBlack,star,0,6.762,s*.752,.767,.767,1,0,s>0?0:pi)
  }
  m.add(cream,porthole,0,6.803,0,1.481,1.481,1.395,pi/2)
  m.add(nearBlack,porthole,0,7.417,0,1.53,1.53,.285,pi/2)
  ring.dispose()
  const group=new T.Group(),paint=new T.MeshLambertMaterial({vertexColors:true})
  const body=m.finish(group,'Distant hull',paint)
  body.castShadow=false
  const lamps=windows.finish(group,'Distant lights',new T.MeshBasicMaterial({vertexColors:true}))
  group.name='Harbour silhouette'
  return {group,lamps}
}

function canopy(m:Pieces,lights:Pieces){
  wrap(m,ivory,ceiling-.12,.19,.956,.974)
  flat(m,0xd4d3c5,ceiling+.07,.956,.974)
  flat(m,cream,ceiling-.12,.956,.974,false)
  overhead(m,lights,ceiling-.125,true)
  m.add(cream,porthole,0,6.803,0,1.481,1.481,1.395,pi/2)
  m.add(nearBlack,porthole,0,7.417,0,1.53,1.53,.285,pi/2)
  for(const d of signs){
    // The white funnel carries a black five-point star on all four faces.
    m.add(nearBlack,star,0,6.762,d*.752,.767,.767,1,0,d>0?0:pi)
    m.add(nearBlack,star,d*.752,6.762,0,.767,.767,1,0,d*pi/2)
    // Masts with yardarm, rigging, whip, and separated lamp bodies.
    const x=d*12.196
    m.rod(ivory,.126,x,6.142,0,x,9.346,0)
    m.rod(pearl,.07,x,8.795,-1.652,x,8.795,1.652)
    m.rod(steel,.03,x,8.785,0,d*9.31,6.275,0)
    m.rod(nearBlack,.023,x,8.795,0,x,10.67,0)
    m.rod(pine,.179,x,9.125,0,x,9.29,0)
    lights.box(0xffefce,x,9.371,0,.154,.157,.154)
    for(const s of signs){
      m.rod(steel,.027,x,8.779,s*1.604,d*9.85,6.16,s*3.303)
      m.rod(pearl,.039,x,8.782,0,x,6.18,s*1.82)
      m.rod(steel,.029,x,8.789,s*1.577,x,6.24,s*1.615)
      m.box(0x687980,d*8.02,6.381,s*1.32,2.378,.475,.997)
      m.box(0xd2d3cd,d*8.02,6.632,s*1.32,2.449,.088,1.064)
      for(let i=0;i<7;i++)m.box(0x344558,d*(7.086+i*.307),6.42,s*1.828,.215,.211,.028)
      // Deck-top flotation packs with broad red bands, corner cleats, straps.
      for(const x of [2.06,5.873]){
        m.box(steel,d*x,6.229,s*2.861,3.031,.153,1.469)
        m.box(cream,d*x,6.476,s*2.861,2.96,.344,1.39)
        m.box(ivory,d*x,6.697,s*2.861,2.848,.113,1.337)
        m.box(red,d*x,6.528,s*2.861,.521,.476,1.406)
        for(const v of signs)m.box(0x888c80,d*x+v*1.079,6.544,s*2.861,.071,.437,1.438)
      }
      const x0=d*15.767,z=s*.933
      m.rod(pearl,.153,x0,6.159,z,x0,6.545,z)
      lights.box((d*s>0)?0x62e993:0xff553a,x0,6.639,z,.178,.167,.178)
    }
  }
}

// The transverse seam of the real double-ended ferry stays put on reversal.
// Gate leaves retract into side pockets and never swing through the pier.
function gate(parent:T.Group,material:T.Material,side:FerrySide,upper:boolean){
  const pair=signs.map(d=>{
    const m=new Pieces(),body=upper?cream:green,trim=upper?pearl:pine
    const h=upper?2.21:2.275
    m.box(body,0,h/2,0,1.547,h,.067)
    for(const x of [-.735,0,.735])m.box(trim,x,h/2,0,.038,h,.095)
    for(const face of signs){
      const z=face*.055
      m.box(upper?steel:pine,-d*.593,1.138,z,.121,.559,.041)
      m.box(brass,-d*.593,1.138,z*1.721,.044,.433,.067)
      m.box(trim,0,.068,z,1.551,.136,.057)
      m.box(trim,0,h-.014,z,1.541,.06,.033)
      if(upper){
        m.box(0xdcceb5,0,1.865,z,1.37,.168,.033)
        m.box(0xb1a38e,0,1.818,z*1.332,1.359,.014,.021)
        for(let i=0;i<4;i++)m.box(steel,d*.72,.208+i*.55,z*1.3,.039,.063,.019)
      }
    }
    m.box(trim,0,.168,0,1.454,.029,.081)
    const door=m.finish(parent,'Gate '+side+' · '+d,material)
    door.position.set(d*.772,upper?deck:bottom,side*3.946)
    return door
  })
  return (active:boolean,open:number)=>{
    for(let i=0;i<2;i++)pair[i].position.x=signs[i]*(.772+(active?1.56*open:0))
  }
}

export type VesselFrame = {
  side?:FerrySide | 0
  boardingDeck?:'upper'|'lower'|'both'
  open?:number
  direction?:FerrySide
  night?:number
  near?:FerrySide
  view?:'outside'|'inside'|'lower'|'upper'|'far'
}

export function starVessel(){
  const root = new T.Group()
  root.name='Day Star · 晨星'
  const material=new T.MeshLambertMaterial({vertexColors:true}), lettering=namePlate()
  const far=distanceHull(),full=new T.Group()
  root.add(far.group,full)
  const inside=material.clone()
  const panes=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.32,
    specular:0xcfe3df,shininess:86,depthWrite:false,side:T.DoubleSide})
  panes.forceSinglePass=true
  const lit=new T.MeshBasicMaterial({vertexColors:true})
  const solid=new Pieces(), canopyParts=new Pieces(), lamps=new Pieces()
  hull(solid)
  solid.finish(full,'Displacement hull',material)
  const roof=new T.Group()
  roof.name='Deckhouse roof'
  full.add(roof)
  canopy(canopyParts,lamps)
  canopyParts.finish(roof,'Masts and flotation gear',material)
  lamps.finish(roof,'Upper lighting',lit)

  const levels=([false,true] as const).map(upper=>{
    const group=new T.Group(),room=new T.Group()
    group.name=upper?'Upper deck':'Lower deck'
    room.name=upper?'Upper saloon':'Lower saloon'
    full.add(group)
    group.add(room)
    const floor=new Pieces(),furniture=new Pieces(),windows=new Pieces()
    planking(floor,upper)
    if(!upper){
      bridge(furniture,windows)
    }else{
      const lights=new Pieces()
      flat(floor,cream,3.341,.995,.981,false)
      flat(floor,green,3.572,.995,.981,true)
      overhead(floor,lights,3.336,false)
      lights.finish(group,'Lower lighting',lit)
    }
    floor.finish(group,'Plank deck',inside)
    if(!upper){
      furniture.finish(room,'Wheelhouses',inside)
      windows.finish(room,'Wheelhouse windows',panes)
    }
    const reverse=seating(room,upper,inside)
    const sides=signs.map(side=>{
      const wall=new T.Group()
      wall.name='Side '+side
      group.add(wall)
      const bulkhead=new Pieces(),interior=new Pieces(),partition=new Pieces()
      fittings(interior,partition,upper,side)
      interior.finish(wall,'Interior fittings',inside)
      if(upper)partition.finish(wall,'Saloon glazing',panes)
      if(upper){
        const glass=new Pieces()
        upperWall(bulkhead,glass,side)
        glass.finish(wall,'Windows '+side,panes)
      }else{
        names(wall,lettering,side)
        lowerWall(bulkhead,side)
      }
      bulkhead.finish(wall,upper?'White verandah':'Green hull side',material)
      return {wall,side,doors:gate(wall,material,side,upper)}
    })
    return {group,sides,reverse,upper}
  })
  const clamp=(n:number)=>T.MathUtils.clamp(n,0,1)
  function update({view='outside',side=0,boardingDeck='upper',near=1,night=0,direction=1,open=0}:VesselFrame){
    full.visible=view!=='far'
    far.group.visible=!full.visible
    if(far.group.visible){
      far.lamps.visible=night>.2
      return
    }
    roof.visible=view!=='lower' && view!=='upper'
    const n=clamp(night)
    inside.color.setRGB(1+n*2.32,1+n*1.05,1+n*.32)
    inside.emissive.setRGB(n*.02,n*.009,n*.002)
    const glow=Math.sqrt(n)*(view==='inside' ? .09 : 1.42)
    panes.emissive.setRGB(glow,glow*.53,glow*.17)
    panes.opacity=view==='inside' ? .16 : .32+.21*n
    // Reflected light on white rails and cabin walls without lifting
    // the dark green waterline to the same brightness.
    material.color.setRGB(1+1.28*n,1+1.13*n,1+.69*n)
    material.emissive.setRGB(.012*n,.009*n,.005*n)
    lit.color.setScalar(.81+n*.85)
    for(const l of levels){
      l.group.visible=!l.upper || view!=='lower'
      const level=l.upper?'upper':'lower',cut=view===level
      const canBoard=boardingDeck==='both'||boardingDeck===level
      l.reverse(direction)
      for(const s of l.sides){
        s.wall.visible=!cut || s.side!==near
        s.doors(canBoard&&s.side===side,clamp(open))
      }
    }
  }
  update({})
  return {root,update}
}
