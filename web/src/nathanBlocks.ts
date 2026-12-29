import * as T from 'three'
import { type Art, Module, label, paint, print, seeded } from './art'
import { finish, frontGlass, gradient } from './facade'
import { mallEntrance } from './mongKokFrontNathan'
import { mokE1, ymtC } from './nathanLayout'

const cream='#e0cfb8', ink='#232431', silver='#babbb6', bronze='#a17c5c', stone='#8e8680'
const sides=[-1,1], pi=Math.PI, half=pi/2
const ball=new T.SphereGeometry(0.5,12,8)
const tones=['#f49477','#439c94','#e4ac50','#759aba','#b54e56','#9782ae']
const bright=()=>new T.MeshBasicMaterial()

// Separate electrical circuits for the upstairs shops. Each band turns on
// gradually, and remains lit through the busiest part of the evening.
export function illumination() {
  const lamp=bright(), neon=bright(), rows=Array.from({length:6},bright)
  const loads=rows.map(()=>0)
  const dark=new T.Color('#364454'), amber=new T.Color('#ffbc73'), white=new T.Color('#c6e5e8')
  const update=(hour:number,dusk:number)=>{
    lamp.color.setRGB(1,0.77,0.47).multiplyScalar(0.27+0.94*dusk)
    neon.color.setRGB(0.88,0.79,0.72).multiplyScalar(0.71+0.53*dusk)
    let lit=0
    rows.forEach((mat,i)=>{
      const start=16.83+i*0.47, end=22.25+(i%3)*0.52
      const v=T.MathUtils.smoothstep(hour,start,start+0.45)*(1-T.MathUtils.smoothstep(hour,end,end+0.48))
      mat.color.copy(dark).lerp(i%3?amber:white,v)
      if(v>=0.5) lit+=loads[i]
    })
    return lit
  }
  return {lamp,neon,update,window:(i:number)=>{ loads[i]++;return rows[i] }}
}
function materials(art:Art) {
  return {shells:[finish('#b18c79','#ffdfcc33',18,32),finish('#b6b2a3','#e7e5c242',41,8),
    finish('#a8b5a3','#fff7df49',21,16),finish('#c59f94','#fcf3d834',72,16)],
    dark:gradient('#191b29','#657181','#282737'), day:gradient('#779aa7','#435b68','#283546'),
    inside:new T.MeshLambertMaterial({map:art.shop}), glass:frontGlass(), rand:seeded(14172)}
}
type Kit=ReturnType<typeof materials>
type Light=ReturnType<typeof illumination>
type Street=(side:number,x:number)=>T.Group

// Verified building names only. Each name identifies the frontage, not a tenant
// occupying every bay or an offer to enter the building.
const names:[number,number,string,string][]=[
  [160,1,'帝國酒店','IMPERIAL HOTEL'],[153,-1,'重 慶 大 廈','CHUNGKING MANSIONS'],
  [104,-1,'美 麗 都 大 廈','MIRADOR MANSION'],[41,-1,'金 鑾 大 廈','MAJESTIC HOUSE'],
  [30,1,'九 龍 清 真 寺','KOWLOON MOSQUE'],[-31,-1,'美麗華廣場二期','Mira Place 2'],
  [-69,-1,'美麗華廣場一期','Mira Place 1'],[-114,1,'栢 麗 購 物 大 道',"Park Lane Shopper's Boulevard"],
  [-219,-1,'四 海 大 廈','FOURSEAS BUILDING'],
  [-244,-1,'恆 豐 中 心','PRUDENTIAL CENTRE'],[-263,1,'周 生 生','Chow Sang Sang'],
  [-285,-1,'立 信 大 廈','NATIONAL COURT'],
  [-313,-1,'華 豐 大 廈','NEW LUCKY HOUSE'],[-427,-1,'香 港 逸 東 酒 店','EATON HK'],
  [-503,1,'九 龍 政 府 合 署','KOWLOON GOVERNMENT OFFICES'],
  [-580,-1,'凱 都 酒 店','METRO WINNER HOTEL'],[-614,1,'展 望 大 廈','PROSPECT BUILDING'],
  [-645,1,'萬 榮 大 廈','MAN WING BUILDING'],[-733,-1,'旺 角 大 樓','MONGKOK BUILDING'],
  [-835,-1,'信 和 中 心','SINO CENTRE'],[-874,-1,'荷李活商業中心','HOLLYWOOD PLAZA'],
  [-930,1,'雅 蘭 中 心','GRAND PLAZA'],
]

function entrance(parent:T.Group,k:Kit,west:boolean) {
  const m=new Module(), steel=west?'#315672':'#a4403b'
  const roundel=print(paint(128,128,c=>{
    c.fillStyle='#bc1736';c.beginPath();c.arc(64,64,63,0,2*pi);c.fill()
    c.lineWidth=7;c.strokeStyle='#fffbec';c.lineCap='round'
    c.beginPath();c.moveTo(64,17);c.lineTo(64,111);c.stroke()
    for(const s of sides) {
      c.beginPath();c.moveTo(26,64+s*37)
      c.bezierCurveTo(26,64-s*12,102,64-s*12,102,64+s*37);c.stroke()
    }
  }))
  for(let j=0;j<5;j++) {
    m.box(silver,0,0.078*(j+1),-0.285*j,4.99,0.156*(j+1),0.291)
    m.box(cream,0,0.156*(j+1),0.112-0.285*j,4.98,0.03,0.064)
  }
  m.box('#39323c',0,0.4,-3.51,5.3,0.75,4.65)
  m.box('#161724',0,2.26,-5.7,5.36,4.45,0.18)
  for(let i=0;i<7;i++) {
    m.box(i%2?'#414047':'#585258',0,0.78+i*0.123,-4.39-i*0.157,4.85,0.088,0.172)
    m.box(i%2?ink:stone,0,3.839,-1.61-i*0.587,4.93,0.102,0.56)
  }
  for(const side of sides) {
    m.box(silver,side*2.637,0.61,-2.79,0.282,1.22,5.97)
    m.box(steel,side*2.647,2.169,-3.42,0.274,4.19,4.73)
    m.box('#983733',side*2.49,2.85,-3.59,0.043,0.63,4.45,-0.24)
    for(let i=0;i<9;i++) m.box('#b7b1ac',side*2.491,1.539,-1.59-i*0.47,0.041,1.33,0.452)
    m.box('!#ffdda4',0,3.78,-1.52+(side-1)*1.02,2.66,0.088,0.198)
    for(let j=0;j<5;j++) m.box('#d9ac48',side*1.27,0.011,0.643+j*0.087,1.89,0.024,0.049)
  }
  for(const x of [-2.38,0,2.38]) {
    m.pipe('#b7babb',x,1.273,-0.66,0.071,1.97,1.088)
    for(const s of sides) m.pipe(silver,x,s<0?0.57:1.186,-0.67-0.68*s,0.056,0.94)
    m.pipe(steel,x,1.727,-3.41,0.087,3.96,half)
  }
  m.box(steel,0,4.149,-3.24,5.63,0.704,5.42)
  m.box('#26313c',0,4.11,-0.488,5.5,0.499,0.119)
  m.panel(roundel,-1.83,4.1,-0.421,0.37,0.37)
  m.panel(print(label(west?'油麻地站　Yau Ma Tei Station':'旺角站　Mong Kok Station','','#fff8da','',872)),0,4.1,-0.41,3.109,0.417)
  const exitBadge=print(label(west?'C':'E1','','#fff6cb','#40587a',west?120:154))
  m.panel(exitBadge,2.25,4.09,-0.417,0.384,0.367)
  m.box(cream,1.94,4.969,-0.986,0.982,0.969,0.61)
  m.panel(roundel,1.94,4.96,-0.675,0.869,0.869)
  m.panel(roundel,2.438,4.96,-0.986,0.584,0.584,0,half)
  const lining=finish(west?'#6195a4':'#b46053','#ffe8d125',648,8)
  for(const s of sides) {
    const x=s*2.813
    m.box(lining,x,1.593,-3.396,0.092,2.891,4.689)
    for(let j=0;j<8;j++)m.box(silver,x+0.052*s,1.626,-1.105-j*0.652,0.034,2.832,0.036)
    m.box('#243142',x,3.461,-3.14,0.144,0.946,5.151)
    m.box('#e2dbb9',x,4.033,-3.223,0.152,0.067,5.252)
    m.box('#595d5e',x,0.194,-3.471,0.175,0.398,4.688)
    m.panel(roundel,x+0.078*s,3.473,-1.153,0.567,0.567,0,s*half)
    // The passing coach sees the long side, perpendicular to the entrance.
    // Give the exit number its own plate so it survives the pixel pass.
    m.panel(print(label(west?'油麻地站':'旺角站',west?'Yau Ma Tei Station':'Mong Kok Station','#fff4cf')),x+0.078*s,3.464,-3.121,2.83,0.841,0,s*half)
    m.panel(exitBadge,x+0.078*s,3.46,-5.12,0.845,0.689,0,s*half)
    for(let j=0;j<9;j++)m.box(ink,x+0.066*s,0.932+0.087*j,-4.99,0.087,0.047,0.921)
    m.box('#f3d27c',x+0.071*s,2.27,-1.55,0.036,0.48,0.32)
    m.box(ink,x+0.071*s,2.256,-2.08,0.044,0.607,0.388)
    m.box(steel,x+0.096*s,2.334,-2.08,0.04,0.249,0.223)
  }
  for(let j=0;j<11;j++)m.box('#6e7273',0,4.52,-0.732-j*0.499,5.68,0.052,0.053)
  m.box('#414c52',-0.574,4.71,-4.362,3.308,0.299,1.742)
  for(let j=0;j<12;j++)m.box(steel,-2.067+0.27*j,4.891,-4.362,0.119,0.063,1.543)
  m.panel(k.dark,0,2.62,-5.502,4.796,1.94)
  m.finish(parent,west?'Yau Ma Tei · C':'Mong Kok · E1',0.239,-2.614,-half).position.y=0.22
}

function mosque(m:Module,k:Kit,l:Light,w:number) {
  m.box('#e0dac9',0,5.65,-7.6,w,11.3,14)
  m.box('#789788',0,5.6,-0.54,w-0.94,2.81,0.3)
  m.box(cream,0,7.1,0.12,w,0.24,1.97)
  m.box('#43645f',0,3.7,0.35,w-0.64,0.72,0.28)
  m.box(k.day,0,1.56,-0.47,w-1.24,3.11,0.46)
  for(let j=-3;j<=3;j++) {
    const x=j*2.22
    m.box('#f3e8d0',x,3.44,0.184,0.361,6.87,0.67)
    m.box(cream,x,5.29,0.15,0.29,3.21,0.47)
    if (j<3) for(const s of sides) {
      m.box('#f3e8d0',x+1.11+s*0.64,5.95,0.04,0.36,1.876,0.45,0,0,0.85*s)
      m.box(cream,x+1.11+s*0.622,9.084,0.017,0.32,2.78,0.42)
    }
    m.box('#406159',x,9.42,-0.552,1.49,2.82,0.22)
  }
  for(const s of sides) {
    m.pipe('#e7dcc7',s*7.61,8.26,-0.43,1.31,16.39)
    for(const y of [4.053,9.19,13.39,15]) {
      m.pipe(cream,s*7.61,y,-0.43,1.75,0.201)
      m.pipe('#688379',s*7.61,y+0.161,-0.43,1.49,0.135)
    }
    m.add(ball,'#f6e9d0',s*7.61,16.94,-0.43,1.51,2.12,1.51)
    m.pipe(bronze,s*7.61,18.23,-0.43,0.093,1.33)
  }
  m.pipe('#dbcdb9',0,11.95,-6.7,8.1,1.62)
  m.add(ball,'#e8dfd2',0,12.63,-6.7,8.07,8.6,8.07)
  m.pipe(bronze,0,17.35,-6.7,0.104,1.51)
  m.box(l.lamp,0,3.201,0.53,9.23,0.058,0.279)
}

function pharmacy(parent:T.Group,x:number) {
  const m=new Module()
  const logo=print(paint(160,160,c=>{
    c.fillStyle='#f8e841';c.fillRect(0,0,160,160)
    c.lineWidth=7;c.strokeStyle='#131014';c.strokeRect(3,3,154,154)
    c.beginPath()
    for(const [u,v] of [[0,62],[118,34],[54,117],[62,131],[42,131],[27,94],[48,94],[53,103],[84,57],[0,98]]) c.lineTo(u,v)
    c.strokeStyle='white';c.lineWidth=16;c.lineJoin='round';c.stroke()
    c.fillStyle='#080607';c.fill()
    c.translate(95,123);c.rotate(-1.013);c.font='bold 15px sans-serif';c.fillText('matsukiyo',0,0)
  }))
  m.box('#242324',0,3.69,0.374,7.26,1.05,0.476)
  m.panel(logo,-2.784,3.69,0.642,1.59,1.59)
  m.panel(print(label('matsukiyo　松本清','','#fff1cf','',624)),0.681,3.699,0.631,5.06,0.902)
  m.finish(parent,'Grand Plaza · G15–19 · matsukiyo',x,0).position.y=0.22
}

// Shop glazing is backed by a recessed depth layer. Alternating cases, pulled
// shutters and narrow staircase entrances distinguish the bays at walking height.
function shop(m:Module,k:Kit,l:Light,x:number,w:number,tone:string,i:number,modern:boolean,portal:boolean) {
  const variant=Math.floor(k.rand()*6)
  if(portal){
    // Preserve the seeded merchandise sequence in neighbouring buildings.
    if(modern||variant>1)for(let j=0;j<4;j++)k.rand()
    return
  }
  const frame=modern?'#584f4d':tone
  m.box(ink,x,1.66,-2.54,w,3.33,0.56)
  m.panel(k.inside,x,1.56,-2.219,w,3.11)
  m.box('#887967',x,0.053,-1.1,w,0.101,2.31)
  m.box(frame,x-w/2+0.079,1.661,-1.039,0.171,3.32,2.46)
  m.box(l.neon,x,2.957,-0.967,w-0.462,0.059,0.397)
  if (!modern && variant===0) {
    for(let j=0;j<18;j++) m.box(j%3?silver:'#979496',x,0.134+j*0.173,0,w-0.197,0.162,0.109)
    m.box(stone,x,0.243,0.145,w-0.22,0.158,0.077)
  } else if (!modern && variant===1) {
    for(let j=0;j<10;j++) m.box(stone,x,0.127+j*0.158,-0.361-j*0.206,w-0.21,0.184,0.236)
    for(const s of sides) m.pipe(bronze,x+s*(w/2-0.19),1.74,-1.12,0.071,2.72,0.938)
    m.panel(print(label('↑　1/F','','#ffebc1','#2b3344',282)),x,2.701,0.099,1.026,0.389)
  } else {
    m.box(frame,x-w*0.118,0.487,-0.662,w*0.674,0.955,1.16)
    m.box(l.lamp,x-w*0.118,0.981,-0.562,w*0.68,0.071,0.97)
    for(let j=0;j<4;j++) {
      const u=x+w*(0.167*j-0.35), h=0.24+k.rand()*0.32
      const colour=tones[(i+j+variant)%6]
      if (variant===2 || variant===5) {
        for(let r=0;r<3;r++) {
          m.box(r%2?cream:colour,u,1.213+r*0.416,-0.423,w*0.106,0.303,0.271)
          m.box(silver,u,1.013+r*0.416,-0.421,w*0.168,0.055,0.461)
          m.box('#ebd6b9',u,1.231+r*0.416,-0.278,w*0.077,0.062,0.044)
        }
      } else if (variant===3) {
        m.box(silver,u,2.348,-0.409,0.037,0.581,0.033)
        m.box(colour,u,1.769,-0.401,w*0.132,0.847,0.179)
        for(const s of sides)m.box(colour,u+s*w*0.069,2.012,-0.401,0.166,0.396,0.161,0,0,s*0.451)
        m.box('#e9d6be',u,2.589,-0.421,w*0.167,0.081,0.092)
      } else {
        m.add(ball,j%2?cream:ink,u,1.282,-0.461,w*0.133,h+0.217,0.371)
        for(const s of sides)m.box('#f7bf63',u+0.058*s,1.297,-0.273,0.031,0.236,0.028,0,0,-s*0.473)
        m.box(cream,u,1.075,-0.206,w*0.106,0.093,0.036)
      }
    }
    m.panel(k.glass,x,1.576,0.015,w-0.179,3.03)
    for (const v of [0.206,0.45])m.box(silver,x+v*w,1.636,0.053,0.054,3.2,0.066)
    m.box(bronze,x+w*0.267,1.21,0.126,0.06,0.721,0.09)
  }
  m.box(frame,x,3.716,0.066,w,1.072,0.413)
  m.box(l.neon,x,3.228,0.295,w-0.23,0.042,0.076)
  if(!modern && variant%2) {
    for(let j=0;j<7;j++) m.box(j%2?frame:cream,x+((j-3)/7)*w,3.036,0.889,w/7,0.079,1.57,0.231)
    m.box(frame,x,2.733,1.63,w,0.243,0.076)
  }
}

function facade(m:Module,k:Kit,l:Light,x:number,w:number,id:number,mong:boolean,style:string,mall:boolean) {
  const modern=['Grand','Mira','Eaton','Prudential','Park','Office'].includes(style)
  const civic=style==='Office', park=style==='Park', hotel=style==='Prudential'
  const high=modern?10:4+Math.floor(k.rand()*6), floors=park?1:high
  const top=4.22+floors*3.04, tone=tones[id%6], tile=k.shells[id%4]
  const count=Math.max(1,Math.round(w/(modern?3.58:3.91))), step=w/count
  m.box(park?cream:tile,x,(top+4.22)/2,-4.78,w,top-4.22,9.52)
  m.box('#635f60',x,2.18,-6.01,w,4.3,6.39)
  m.box(civic?cream:stone,x,4.279,0.192,w+0.039,0.173,1.07)
  m.box(tone,x,top+0.086,-4.56,w+0.074,0.214,10.126)
  m.box('#898485',x+0.52,top+0.888,-5.4,w*0.568,1.61,4.88)
  m.pipe('#8d7873',x-0.92,top+1.279,-2.31,1.84,2.14)
  for(let i=0;i<count;i++) {
    const u=x+step*(i+0.5-count/2)
    const portal=mall&&(style==='Sino'?i>=2&&i<=4:i===1||i===2)
    shop(m,k,l,u,step,modern?ink:tones[(i+id)%6],i,modern,portal)
    for(let j=0;j<floors;j++) {
      const y=5.84+3.04*j
      const live=mong && j<4 && (i+2*j)%3!==0
      const pane=live?l.window((i+j+id)%6):(i+j)%2?k.day:k.dark
      const wide=step-(hotel?1.58:modern?0.14:0.481), height=hotel?1.57:modern?2.471:1.741
      m.panel(pane,u,y,0.039,wide,height)
      m.box(ink,u,y-height/2,0.051,wide,0.085,0.104)
      if(j<4) {
        for(let q=-1;q<=1;q++) m.box(silver,u+q*wide/4,y,0.068,0.054,height,0.097)
        m.box(modern?silver:ink,u,y+0.471,0.071,wide,0.074,0.104)
        if(!modern && k.rand()<0.61&&style!=='Sino') {
          const p=u+wide*0.268
          m.box('#a59d8e',p,y-0.774,0.243,0.861,0.554,0.572)
          for(let f=0;f<5;f++)m.box('#4c484a',p,y-0.941+0.076*f,0.541,0.669,0.049,0.033)
          m.box('#776967',p,y-1.093,0.293,0.981,0.081,0.745)
        }
        if (!modern && style!=='Sino'&&(i+id)%3===0) {
          m.box(tile,u,y-1.158,0.457,step-0.097,0.369,1.11)
          for(let q=0;q<3;q++)m.box('#8a807c',u,y-0.42-q*0.204,1.015,step-0.164,0.06,0.071)
          for(const s of sides)m.box(stone,u+s*(step/2-0.147),y-0.76,1.011,0.072,0.801,0.085)
        }
      }
    }
    if (modern) {
      m.box(civic?stone:silver,u-step/2,(top+4.23)/2,0.086,0.17,top-4.23,0.38)
      if(park || hotel) for(let j=0;j<=4;j++) {
        const a=j*pi/10
        m.box(park?cream:stone,u,4.41+2.13*Math.sin(a),0.44+2.13*Math.cos(a),step,0.71,0.147,-a)
        m.box(silver,u-step/2,4.41+2.13*Math.sin(a),0.52+2.13*Math.cos(a),0.061,0.711,0.129,-a)
      }
    } else {
      if(style==='Sino')m.box('#ced0ca',u-step/2,top/2+2.091,.199,.288,top-4.01,.429)
      else m.pipe('#766866',u-step/2,top/2+2.091,0.158,0.111,top-4.01)
      if (mong && style!=='Sino' && i===0) {
        const sign=print(label('↑ 2F　3F','','#fff1da',tone,375))
        m.box(ink,u,5.922,1.4,0.223,1.188,2.76)
        for (const s of sides)m.panel(sign,u+s*0.119,5.94,1.47,2.54,0.911,0,half*s)
      }
    }
  }
  for(const s of sides) {
    const u=x+s*(w/2-0.114)
    m.box(tile,u,2.03,-1.33,0.204,4.061,3.05)
    for(let j=0;j<4;j++)m.panel(k.dark,u+s*0.152,5.88+j*3,-2.31,2.74,1.51,0,s*half)
  }
  if (park) for(let i=0;i<w/3;i++)m.add(ball,i%2?'#42604e':'#638448',x-w/2+i*3,9.25+k.rand()*1.5,-4.14,6.5,5.2,6)
  if (hotel) {
    const u=x+w/2-1.7
    m.pipe('#444d5c',u,top/2,-0.589,2.91,top)
    for(let j=0;j<high;j++)m.pipe(j%3?l.lamp:ink,u,5.94+3.04*j,-0.585,2.93,1.391)
    for(let i=-2;i<=2;i++) m.box(stone,u+0.61*i,top/2,0.7-0.1*i*i,0.137,top,0.341)
    m.pipe(silver,u,top+0.61,-0.589,3.14,1.324)
  }
}

function landmark(m:Module,k:Kit,l:Light,w:number,style:string,name:string,en:string) {
  if(style==='Sino')return // Marble lintel handled by mallEntrance.
  const sign=print(label(name,en,'#fff4d4','',528))
  const size=Math.min(w-0.33,10.38)
  const height=style==='Mosque'?3.72:style==='Park'?3.68:style==='Grand'?5.28:4.011
  const depth=style==='Park'?2.56:style==='Grand'?1.48:0.692
  const accent=style==='Grand'?'#693345':style==='Mira'?'#653b65':style==='Mosque'?'#3d5750':ink
  m.box(accent,0,height,depth,size,1.098,0.187)
  m.panel(sign,0,height,depth+0.106,size-0.18,0.989)
  if (en==='Chow Sang Sang') {
    const brown='#442925', ivory='#ffeabd'
    const blade=print(paint(464,160,c=>{
      c.fillStyle=brown;c.fillRect(0,0,464,160)
      c.fillStyle=ivory;c.textAlign='center'
      c.font='bold 78px "Songti TC",serif';c.fillText('周 生 生',232,87)
      c.font='44px Georgia,serif';c.fillText(en,232,139)
    }))
    m.box(brown,1.51,5.761,1.513,0.279,1.35,3.811)
    for(const s of sides)m.panel(blade,1.51+s*0.146,5.761,1.52,3.785,1.331,0,s*half)
    m.box('#563b32',0,1.645,0.269,9.57,3.246,0.283)
    for(let j=-2;j<=2;j++){
      m.box('#e7c883',1.84*j,1.679,0.434,1.757,1.883,0.08)
      m.box('#541e23',1.84*j,1.679,0.491,1.656,1.796,0.08)
      for(let i=-1;i<=1;i++){
        const x=1.84*j+i*0.49
        m.add(ball,ivory,x,1.504,0.609,0.442,0.671,0.289)
        for(const s of sides)m.box(bronze,x+0.078*s,1.53,0.768,0.025,0.324,0.023,0,0,-s*0.52)
      }
      m.panel(k.glass,1.84*j,1.679,0.81,1.666,1.813)
    }
  }
  if(style==='Grand' || style==='Mira' || style==='Chungking') {
    const pano=print(paint(512,96,c=>{
      const violet=style==='Grand'
      const grad=c.createLinearGradient(0,0,512,90)
      grad.addColorStop(0,violet?'#52327a':'#146089')
      grad.addColorStop(0.55,violet?'#d26166':'#4eb2ad')
      grad.addColorStop(1,violet?'#eaba65':'#6390ad')
      c.fillStyle=grad;c.fillRect(0,0,512,96)
      for(let j=0;j<19;j++) {
        c.fillStyle=j%2?'#fffdd055':'#99553652'
        c.beginPath();c.ellipse(24+j*27,j%2?84:9,16,52,j*0.66,0,2*pi);c.fill()
      }
      c.fillStyle='#fff7d8';c.textAlign='center';c.font='bold 39px sans-serif';c.fillText(en,256,61,474)
    }))
    m.box(ink,0,8.63,0.46,w-0.24,4.86,0.94)
    m.panel(pano,0,8.63,0.953,w-0.72,4.47)
    m.box(l.neon,0,6.018,0.76,w-0.49,0.082,0.434)
    if(style==='Grand') {
      for(let j=-2;j<=2;j++)m.box('#c8a389',j*1.42-1.72,4.206,.671,.061,.181,1.413)
      m.box(ink,-1.72,4.136,.69,6.744,.11,1.43)
      for(let j=-5;j<=5;j++)m.box(l.lamp,j*.586-1.72,4.053,.649,.423,.031,1.207)
    }
  }
  if(style==='Office') {
    m.box('#59685d',0,2.841,0.589,8.18,0.712,0.39)
    m.panel(print(label('九龍中央郵政局','Kowloon Central Post Office','#f5f5e8','#006457',522)),0,2.84,0.798,6.55,0.651)
    for(const s of sides) {
      m.box('#34664d',s*4.784,0.82,0.587,0.711,1.641,0.68)
      m.box('#124236',s*4.784,1.23,0.94,0.536,0.164,0.09)
      m.box(cream,s*4.784,0.86,0.936,0.364,0.282,0.041)
    }
  }
  if(style==='Mosque') {
    mosque(m,k,l,w)
    for(const s of sides) m.box(cream,s*7.664,0.366,0.789,1.631,0.732,0.28)
  }
}

function styleAt(x:number,side:number) {
  if (side>0) {
    if (x < -912 && x > -948) return 'Grand'
    if (x < -490 && x > -515) return 'Office'
    if (x>-166 && x<18) return 'Park'
    if (x>18 && x<43) return 'Mosque'
  } else {
    if (x<-822 && x>-849) return 'Sino'
    if (x<-422 && x>-441) return 'Eaton'
    if (x<-229 && x>-261) return 'Prudential'
    if (x<-24 && x>-91) return 'Mira'
    if (x>141 && x<168) return 'Chungking'
  }
  return 'Tenement'
}

export function blocks(art:Art, openings:[number,number,string,string,number][], l:Light, street:Street) {
  const k=materials(art)
  const malls:ReturnType<typeof mallEntrance>[]=[]
  for(const side of sides) {
    const roads=openings.filter(r=>!r[4] || r[4]===side).map(([x,w])=>[x-w/2,x+w/2])
    // Keep existing hotels, Haiphong Mansion and the Jordan Road lift façade.
    if(side>0) roads.push([39.5,81.75],[-466,-445])
    else roads.push([-311.85,-304.5])
    const limits=side>0?[-912,-515,-491,-166,18]:[-849,-822,-441,-260,-90,141,168]
    const ends=[...new Set([-1000,...roads.flat(),...limits,184])].filter(v=>v>=-1000&&v<=184).sort((a,b)=>a-b)
    for(let i=1;i<ends.length;i++) {
      const a=ends[i-1], b=ends[i]
      if(b-a<2.46 || roads.some(([lo,hi])=>a>=lo && b<=hi))continue
      const count=Math.ceil((b-a)/33), span=(b-a)/count
      for(let j=0;j<count;j++) {
        const x=a+(j+0.5)*span, parent=street(side,x), m=new Module()
        const style=styleAt(x,side), width=span-0.113
        const sign=names.find(([p,s])=>side===s && p>=x-span/2 && p<x+span/2)
        const mall=!!sign&&(style==='Sino'||style==='Grand')
        if(style!=='Mosque') {
          // Skip a short unmarked alley in selected tenement rows.
          const alley=style==='Tenement' && width>16 && k.rand()<0.67
          const n=alley?2:1, w=(width-(alley?1.89:0))/n
          for(let r=0;r<n;r++) {
            facade(m,k,l,(w+1.89)*(r-(n-1)/2),w,Math.floor(k.rand()*60),x<-742,style,mall)
          }
          if (alley) {
            m.box('#46404a',0,6.78,-8.71,2.311,13.56,0.341)
            m.box('#826f67',0,-0.114,-4.35,2.29,0.227,8.77)
            m.box('#697557',0.363,0.511,-2.3,0.76,1.034,0.84)
            m.box('#426554',0.363,1.013,-2.3,0.84,0.064,0.932)
            for (let r=0;r<3;r++)m.pipe('#5a5654',-0.744+r*0.139,3.41,-1.67,0.117,6.74)
            m.box(l.lamp,-0.64,3.655,-1.466,0.529,0.176,0.28)
          }
        }
        if (sign) landmark(m,k,l,width,style,sign[2],sign[3])
        if(mall)malls.push(mallEntrance(m.root,style,width,l.neon))
        if (style==='Grand' && sign) pharmacy(parent,0.29*width)
        m.finish(parent,sign?.[3] ?? style).position.y=0.22
        // Keep the seeded sequence for the rest of Nathan Road. Only the
        // two east-side units replaced by Bank Centre are removed.
        if(side<0&&a===-946.5&&b===-910.5)parent.removeFromParent()
      }
    }
  }
  entrance(street(1,ymtC.x),k,true)
  entrance(street(1,mokE1.x),k,false)
  return (time:number,hour:number,rain:boolean)=>malls.forEach(update=>update(time,hour,rain))
}
