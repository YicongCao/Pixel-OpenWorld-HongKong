import { Module, seeded } from './art'
import { amber, beam, cream, half, ink, iron, jade, light, navy, pi, red, sides, v3, white, zinc } from './wanMarketKit'

// All toy shapes are original. Real shelf names come from the street survey,
// never from the lettering or silhouettes of the items in reference photos.
export const colors=['#c33e35','#edb238','#228289','#d65e76','#5568a3','#ef7b34','#85ac5b','#9a5195']
const rind=['#8aa830','#ef8b20','#eb4938','#edc435','#abcb49','#b8302f']
export function carton(m:Module,x:number,y:number,z:number,w=.47,h=.34,d=.37,color='#be8f57') {
  m.box(color,x,y+h*.5,z,w,h,d)
  m.box('#e1c98b',x,y+h*.5,z,w*.176,h+.008,d+.008)
  m.box('#e6d8ad',x+w*.278,y+h*.535,z+d/2+.01,w*.222,h*.426,.017)
  m.box('#725744',x-w*.267,y+h*.674,z+d/2+.01,w*.208,h*.066,.017)
}
export function crate(m:Module,x:number,y:number,z:number,color:string,w=.61,h=.31,d=.46){
  m.box(color,x,y+h*.5,z,w,h,d)
  m.box('#453337',x,y+h,z,w*.94,.012,d*.93)
  for(const f of [.09,.57,.94])m.box(color,x,y+h*f,z,w+.026,.044,d+.026)
  for(let i=-3;i<=3;i++)m.box('#423236',x+i*w/8,y+h*.671,z+d*.502,w/16,h*.127,.017)
}
export function car(m:Module,x:number,y:number,z:number,i:number,size=1) {
  const c=colors[i%8]
  const b=(s:string,u:number,h:number,v:number,w:number,t:number,d:number)=>
    m.box(s,x+u*size,y+h*size,z+v*size,w*size,t*size,d*size)
  b(c,0,.078,0,.37,.091,.167)
  b(navy,-.023,.151,0,.211,.065,.148)
  b(i%2?white:c,-.024,.19,0,.214,.023,.156)
  b(light,.173,.082,.062,.038,.031,.048)
  b(c,-.011,.155,.076,.021,.084,.012)
  for(const s of sides){
    b(ink,.112*s,.05,.071,.077,.077,.064)
    b(zinc,.112*s,.05,.107,.037,.037,.016)
  }
}
export function figures(m:Module,x:number,y:number,z:number,i:number) {
  const c=colors[(i+4)%8]
  switch(i%4){
    case 0: car(m,x,y,z,i);break
    case 1: {
      m.box(c,x,y+.13,z,.202,.132,.145)
      m.box(cream,x,y+.264,z,.246,.125,.16)
      m.box(navy,x,y+.266,z+.081,.201,.071,.014)
      m.box(c,x,y+.351,z,.05,.055,.05)
      for(const s of sides){
        m.box(iron,x+s*.054,y+.038,z,.082,.07,.135)
        m.box(c,x+s*.137,y+.15,z,.059,.15,.09)
        m.box(light,x+s*.054,y+.27,z+.091,.03,.036,.013)
      }
      break
    }
    case 2: {
      m.box(red,x,y+.051,z,.32,.092,.119)
      m.box(cream,x,y+.112,z,.36,.049,.14)
      m.box(iron,x,y+.263,z,.017,.326,.017)
      for(let j=0;j<6;j++)m.box(j<2?c:white,x-.063+j*.009,y+.157+j*.037,z,.119-j*.014,.037,.018)
      for(let j=0;j<3;j++)m.box(c,x+.058-j*.01,y+.167+j*.041,z,.106-j*.02,.041,.021)
      break
    }
    default: {
      // Two-deck streetcar with open front stair and a trolley pole.
      m.box(c,x,y+.141,z,.351,.245,.128)
      for(const h of [.094,.208]){
        m.box('#425c69',x,y+h,z+.064,.326,.057,.019)
        for(let j=-2;j<3;j++)m.box(cream,x+.064*j,y+h,z+.075,.014,.057,.012)
      }
      m.box(cream,x,y+.27,z,.372,.034,.147)
      m.box(iron,x-.092,y+.328,z,.161,.015,.015,0,0,-.6)
      break
    }
  }
}

const greens=['#819336','#a6c645','#acc75b','#578244','#25694c']
export function produce(m:Module,x:number,y:number,z:number,index:number,veg=false) {
  const color=rind[index%6]
  crate(m,x,y,z,[jade,navy,'#893636','#c7873c'][index%4],.65,.24,.49)
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const h=y+.266+.041*(1-Math.abs(i))+.026*(1-Math.abs(j))
    const u=x+i*.192+.024*(j%2),v=z+j*.15
    if(veg){
      m.box('#dfde8b',u,h,v,.118,.124,.096,-.34,0,.18*i)
      m.box(greens[(index+i+j+10)%5],u,h+.117,v-.023,.152,.153,.15,-.34,0,.18*i)
      m.box(greens[(index+i+j+11)%5],u,h+.154,v+.043,.098,.126,.097,-.21,0,.33*i)
    }else{
      m.box(color,u,h,v,.164,.131,.145,0,i+j*.65)
      m.box(index%2?'#f5bd73':'#cccb61',u-.011,h+.064,v,.071,.028,.075)
      m.box('#60804e',u+.021,h+.081,v,.027,.043,.044,0,0,.32)
    }
  }
}
export function hat(m:Module,x:number,y:number,z:number,i:number){
  const straw=['#e4be87','#ecd39c','#d2a380','#9a6e4f'][i%4]
  m.pipe(straw,x,y+.029,z,.45,.057)
  m.pipe(straw,x,y+.084,z,.274,.141)
  m.pipe('#f1dcb2',x,y+.162,z,.226,.038)
  m.pipe(colors[i%8],x,y+.078,z,.29,.042)
  m.box(colors[(i+2)%8],x+.059,y+.09,z+.124,.058,.058,.045)
}

export function umbrella(m:Module,x:number,y:number,z:number,i:number){
  const c=colors[(i+2)%8],h=.45+.055*(i%3)
  m.box(c,x,y+h*.5,z,.111,h,.123,0,i*.83)
  m.box(i%2?ink:cream,x,y+.101,z,.123,.075,.138)
  m.box(iron,x,y+h+.037,z,.087,.091,.099)
  m.box(zinc,x,y+h+.112,z,.023,.093,.025)
  m.box(zinc,x+.035,y+h+.152,z,.094,.019,.021)
  m.box(zinc,x+.082,y+h+.113,z,.016,.079,.021)
}

export function shirt(m:Module,x:number,y:number,z:number,i:number) {
  const c=colors[i%8],w=.31+.036*(i%2),h=i%3?.496:.569
  m.box(c,x,y-h*.52,z,w,h,.065)
  for(const s of sides){
    m.box(c,x+s*(w*.5+.052),y-.123,z,.142,.233,.069,0,0,s*.506)
    m.box('#cba570',x+s*.09,y+.068,z,.204,.015,.026,0,0,-s*.39)
  }
  m.box(iron,x,y+.126,z,.015,.095,.022)
  m.box(cream,x,y-.039,z+.035,.094,.071,.014)
  if(i%2)m.box(white,x,y-.245,z+.035,w,.069,.019)
  if(i%3)m.box(white,x+.081,y-.136,z+.037,.082,.094,.021)
}
export function bag(m:Module,x:number,y:number,z:number,i:number) {
  const c=colors[i%8]
  m.box(c,x,y+.157,z,.343,.31,.143)
  m.box(i%2?navy:'#634132',x,y+.217,z+.064,.33,.159,.056)
  m.box(amber,x,y+.173,z+.09,.048,.046,.026)
  for(const s of sides)m.box('#70412e',x+s*.092,y+.351,z,.019,.128,.028,0,0,s*.27)
  m.box('#70412e',x,y+.412,z,.155,.021,.032)
}

export function flower(m:Module,x:number,y:number,z:number,index:number) {
  const pick=seeded(261+index)
  m.pipe(index%2?jade:'#9a5e42',x,y+.125,z,.277,.25)
  m.pipe(index%2?'#3a8075':'#a26750',x,y+.247,z,.304,.059)
  for(let j=0;j<6;j++){
    const a=j*pi/3,x2=x+.119*Math.cos(a),z2=z+.113*Math.sin(a),h=y+.44+pick()*.231
    beam(m,v3(x,y+.199,z),v3(x2,h,z2),'#306941',.019)
    m.box('#6a964b',x2,h-.113,z2,.162,.063,.059,0,a,a)
    m.box(['#fec84a','#dc4937','#f5b6c2','#ae84b2'][index%4],x2,h,z2,.122,.123,.116,a,a)
    m.box('#ffecbd',x2,h+.021,z2+.048,.059,.048,.044)
  }
}
export function fish(m:Module,x:number,y:number,z:number,index:number) {
  const color=['#bd8075','#dcaa8b','#829da8','#877c84','#8297b0'][index%5]
  const r=index%6*.34
  const part=(c:string,u:number,v:number,w:number,d:number,h=.061,rot=0)=>
    m.box(c,x+u*Math.cos(r)+v*Math.sin(r),y+h*.5,z-u*Math.sin(r)+v*Math.cos(r),w,h,d,0,r+rot)
  part(color,0,0,.235,.148)
  part(color,.132,0,.082,.092)
  part('#d6cac5',-.008,.038,.197,.052,.07)
  part(ink,.116,.041,.033,.032,.081)
  for(const s of sides)part(color,-.171,.034*s,.142,.044,.043,.48*s)
}
export function bun(m:Module,x:number,y:number,z:number,index:number){
  m.pipe(index%3===0?'#bf7546':'#d29a52',x,y+.041,z,.167,.082)
  m.pipe(index%3===0?'#f4ca76':'#e2b265',x,y+.084,z,.125,.033)
  m.box('#f8daa5',x,y+.104,z,.077,.014,.024,0,index*.89)
}
export function scale(m:Module,x:number,y:number,z:number) {
  m.box('#84b2a1',x,y+.113,z,.339,.207,.296)
  m.pipe(iron,x,y+.199,z+.156,.261,.083,half)
  m.pipe(cream,x,y+.199,z+.205,.223,.018,half)
  m.box(red,x,y+.219,z+.223,.014,.117,.016,0,0,-.45)
  m.pipe(zinc,x,y+.294,z,.459,.076)
  m.pipe(iron,x,y+.333,z,.406,.028)
}
