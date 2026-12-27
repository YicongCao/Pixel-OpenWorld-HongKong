import * as T from 'three'
import { label,Module,paint,print,seeded,type Art } from './art'
import { finish,frontGlass,windowKit } from './facade'
import { wanRailSlope,wanAtOffset } from './wanTramLayout'
import { wooCheong } from './wanChaiLayout'

const sides=[-1,1],pi=Math.PI,pearl='#e9e0ce',shadow='#9b8e78',gold='#e1b673',ink='#29252c'
const iron='#4b4a48',jade='#51736a',lit='!#ffe5b1',silver='#bdb7a8',teal='#334955'
const leaf=new T.IcosahedronGeometry(.5,0)
function pawn(scene:T.Group,amber:T.Material){
  const m=new Module(),detail=new Module()
  const plaster=finish('#e4dcca','#fcedc523',650)
  const red='#a32e37',width=13.18,bay=(width-.45)/4
  const name=print(label('押 大 昌 和','','#2c2426','',448))
  const emblem=print(paint(128,225,c=>{
    c.fillStyle='#96232f'
    c.beginPath()
    c.moveTo(56,0)
    for(const [x,y] of [[72,0],[72,11],[118,21],[101,58],[80,73],[107,134],[109,165],
      [98,194],[74,209],[70,221],[58,221],[54,209],[30,194],[19,165],[21,134],[48,73],[27,58],[10,21],[56,11]])c.lineTo(x,y)
    c.fill()
  }))
  m.box(plaster,0,5.362,-5.12,width,10.738,6.596)
  m.box('#d5c7b0',0,.171,-3.742,width+.17,.113,8.148)
  for(const y of [3.967,7.279,10.571]){
    m.box(plaster,0,y,-4.106,width+.15,.207,8.802)
    m.box(pearl,0,y+.074,.295,width+.206,.063,.169)
    m.box('#c6b69f',0,y-.133,.169,width+.107,.113,.159)
    if(y<5)m.box(pearl,0,y-.215,-.752,width+.15,.104,2.1)
    for(const s of sides)m.box(pearl,s*(width/2+.031),y,-4.127,.172,.163,8.55)
  }
  for(let k=-2;k<=2;k++){
    const x=k*bay
    m.box(plaster,x,5.644,0,.449,11.206,.492)
    for(let j=1;j<=11;j++)m.box('#b2a492',x,.271+j*.294,.249,.448,.021,.026)
    for(const y of [.339,3.664,10.608])m.box(pearl,x,y,.033,.56,.158,.558)
    m.add(leaf,pearl,x,11.435,0,.214,.301,.241)
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*bay
    m.box(ink,x,1.978,-1.76,bay-.154,3.317,.212)
    m.box('#31291f',x,3.274,-1.513,bay-.27,.598,.294)
    for(const s of sides){
      const u=x+s*.624
      m.box(i===0?'#283738':'#4b4846',u,1.587,-1.596,1.184,2.539,.13)
      for(let j=0;j<4;j++){
        m.box(j===2?gold:'#875638',u,.574+j*.567,-1.506,1.181,.061,.137)
        m.box(amber,u,.852+j*.567,-1.491,.962,.409,.014)
        for(let k=-2;k<=2;k++)m.box((k+j)%2?'#936d4d':'#805437',u+k*.161,.741+j*.567,-1.453,.121,.179+(k%2)*.051,.091)
      }
      m.box('#8e7152',u-.568*s,1.587,-1.366,.058,2.627,.137)
      m.box(gold,u-.425*s,1.51,-1.226,.05,.607,.112)
      m.pipe('#705043',u,3.571,-.801,.073,.538)
      m.add(leaf,lit,u,3.319,-.801,.279,.356,.279)
    }
    for(let j=0;j<2;j++){
      const y=4.113+j*3.319
      m.box(ink,x,y+1.39,-1.772,1.86,2.729,.127)
      for(const s of sides){
        m.box(amber,x+s*.464,y+1.145,-1.691,.845,2.255,.074)
        for(let k=0;k<5;k++)m.box('#785642',x+s*.464,y+.421*k+.311,-1.591,.854,.044,.079)
        m.box('#8c7458',x+s*.464,y+1.146,-1.571,.044,2.234,.058)
        m.box('#dcb172',x+s*.911,y+1.552,-1.395,.061,.271,.062)
        m.add(leaf,lit,x+s*1.099,y+1.71,-1.438,.21,.264,.21)
        m.box(jade,x+s*1.166,y+1.153,-1.623,.414,2.256,.064,0,s*.348)
        m.box('#cbb88a',x+s*.985,y+1.682,-1.518,.058,.361,.084)
      }
      m.box(pearl,x,y+.169,0,bay,.251,.326)
      m.box('#f0e7d8',x,y+.887,0,bay,.115,.324)
      m.box(shadow,x,y+.793,0,bay,.069,.187)
      for(let a=-5;a<=5;a++){
        const u=x+a*.219
        m.pipe(pearl,u,y+.521,0,.073,.539)
        m.add(leaf,pearl,u,y+.463,0,.169,.318,.152)
        m.box(pearl,u,y+.33,0,.127,.126,.13)
      }
      m.pipe('#6d4b35',x,y+.499,-.776,.086,.821)
      m.pipe('#ad6d43',x,y+.918,-.776,.807,.088)
      for(const side of sides){
        m.box('#724d35',x+.717*side,y+.685,-.693,.061,.902,.393)
        m.box('#734730',x+.554*side,y+.482,-.693,.347,.079,.362)
      }
      m.box(red,x,y+2.876,.057,bay-.371,.42,.261,.168)
      m.box('#bc3940',x,y+2.701,.214,bay-.372,.054,.153)
      for(let k=-2;k<=2;k++)m.box('#cb9c6a',x+k*.096,y+2.892,.223,.062,.072,.02)
    }
    m.box(plaster,x,10.991,0,bay,.838,.247)
  }
  for(const s of sides){
    for(let j=0;j<3;j++){
      for(const y of [5.675,8.869]){
        m.box('#3d3834',s*6.61,y,-2.649-j*2.284,.135,1.943,.941)
        m.box(pearl,s*6.63,y-.978,-2.649-j*2.284,.265,.143,1.172)
      }
    }
    m.box('#b8a891',s*6.151,1.833,-.749,.127,3.28,1.719)
    m.panel(emblem,s*6.229,2.391,-.731,.746,1.523,0,s*pi/2)
  }
  m.box(pearl,0,11.379,0,width+.101,.114,.428)
  // Right to left over the end bay. The modern tenant lettering is omitted.
  detail.panel(name,-1.5*bay,10.946,.194,2.794,.783)
  for(const x of [-3.182,.116,3.257]){
    m.box(iron,x,.429,.572,.43,.458,.438)
    for(let i=0;i<5;i++)m.add(leaf,i%2?'#416143':'#628151',x+.149*Math.sin(i*1.431),.781+.106*(i%2),
      .573+.16*Math.cos(i*1.431),.276,.443,.328)
  }
  const z=wooCheong.z,x=wanAtOffset(z,10.03),rotation=-pi/2+Math.atan(wanRailSlope(z))
  const porch=m.finish(scene,'Wan Chai · Woo Cheong',x,z,rotation)
  detail.finish(porch,'Woo Cheong · historical lettering')
}

function stadium(scene:T.Group){
  const m=new Module(),slab='#afb3b5',light='#d7d0c9'
  const glass=frontGlass('#b7c8b2')
  const logo=print(paint(128,100,c=>{
    c.fillStyle='#16713d'
    c.fillRect(0,0,128,100)
    c.strokeStyle='#ffdf13';c.lineWidth=15
    c.beginPath()
    c.moveTo(14,85);c.lineTo(47,15);c.lineTo(73,15);c.lineTo(41,85)
    c.moveTo(57,85);c.lineTo(93,15);c.lineTo(113,85);c.lineTo(78,85);c.stroke()
  }))
  const fascia=print(label('香港遊樂場協會','HONG KONG PLAYGROUND ASSOCIATION','#1e1c18','#fbd72e',607))
  const sign=print(label('SOUTHORN STADIUM   修 頓 場 館','','#fffadd','#18191d',1544))
  const random=seeded(481)
  m.box(slab,0,7.553,-7.107,23.632,15.098,12.248)
  m.box('#555b5b',0,1.991,-.52,23.633,3.499,.697)
  for(const [y,h] of [[4.286,1.006],[14.463,1.963]]){
    m.box(light,0,y,-6.555,23.931,h,13.486)
    m.box('#898688',0,y-h/2,-.12,23.969,.084,.818)
  }
  for(let i=-7;i<=7;i++){
    const x=i*1.558
    for(let j=0;j<6;j++){
      const y=5.51+j*1.452
      const tint=random()
      m.box(tint>.952?'!#dbbe87':tint>.837?'#705949':tint>.47?'#394045':'#28333c',x,y,-.431,1.57,1.46,.622)
      if(tint>.79)m.box('#b0aba0',x,y+.263,-.08,1.438,.065,.126)
    }
    m.box('#9a9891',x-.774,9.144,-.002,.063,8.764,.114)
    m.panel(glass,x,9.135,-.028,1.496,8.71)
    if(i< -3||i>2){
      m.box(iron,x,1.896,-.139,1.544,3.397,.221)
      for(let j=0;j<14;j++)m.box('#838586',x,1.199+.158*j,-.012,1.348,.127,.068)
      m.box(light,x-.726,1.948,.116,.156,3.546,.32)
    }
  }
  for(let j=0;j<7;j++)m.box(silver,0,4.781+j*1.448,.026,23.726,.061,.125)
  for(const s of sides){
    m.box('#425058',s*11.809,9.122,-6.755,.117,8.835,12.769)
    for(let j=0;j<9;j++)m.box(silver,s*11.882,9.113,-.597-j*1.553,.064,8.815,.083)
    for(let j=0;j<7;j++)m.box(silver,s*11.891,4.781+j*1.448,-6.767,.085,.083,12.816)
    m.box('#d2d2c9',s*11.761,2.16,-.346,.359,4.111,.926)
  }
  const u=-.827
  m.box('#454647',u,3.681,-.068,8.962,.977,1.522)
  m.box('#968675',u,1.737,.081,8.642,2.837,.529)
  m.box('#ddcca3',u,.231,.54,8.442,.111,.814)
  m.box('#c6d0c6',u,1.723,.377,4.491,2.626,.066)
  for(let i=-2;i<=2;i++){
    m.box(iron,u+i*1.068,1.684,.558,.082,2.744,.104)
    m.box(lit,u+i*1.444,3.144,.597,.962,.048,.133)
  }
  for(const s of sides){
    m.box('#6f8c7d',u+1.128*s,1.267,.481,2.058,.654,.071)
    m.panel(glass,u+1.132*s,1.692,.674,2.167,2.719)
    m.box(silver,u+1.118*s,1.478,.73,2.138,.074,.096)
    m.box(iron,u+s*3.28,1.601,.397,1.856,2.719,.166)
    for(let j=0;j<6;j++){
      const x=u+s*(2.855+j%2*.809)
      const y=.837+Math.floor(j/2)*.789
      m.box(j%3?'#cfdddf':'#f0dda8',x,y,.486,.736,.714,.038)
      for(let k=0;k<4;k++)m.box(j%2?'#355472':'#af5937',x,y+.247-.124*k,.51,.572-.08*k,.052,.033)
    }
  }
  m.panel(fascia,u+.07,3.975,.712,4.578,.887)
  m.panel(logo,u-2.72,3.979,.711,.979,.876)
  m.panel(sign,u,3.241,.711,8.126,.641)
  m.finish(scene,'Wan Chai · Southorn Stadium',1126.19,-10.775,pi/2-.043)
}

function buildings(scene:T.Group,art:Art){
  const random=seeded(156),glaze=frontGlass(),sashes=windowKit(241)
  const walls=['#c4bda9','#c89685','#9d9a8e','#aca28f','#b7b69b','#9aafae','#ada099','#dcc4a1']
  const colours=['#a73632','#90713b','#316a85','#345048','#98514b','#716575','#355c5d','#695a45']
  const lights=['#bab5a7','#a09a95','#7d968f','#c1a095','#9a8f91']
  const floor=new T.MeshLambertMaterial({map:art.mosaic,color:'#b6a992'})
  const shutter=new T.MeshLambertMaterial({map:paint(96,192,c=>{
    c.fillStyle='#737476';c.fillRect(0,0,96,192)
    for(let i=0;i<48;i++){c.fillStyle=i%4?'#b2ae9f':'#c3b8a9';c.fillRect(0,i*4,96,3)}
  })})
  const facings:Array<{obj:T.Group,open:number,close:number}>=[]
  let id=0
  function frontage(x:number,z:number,angle:number,w:number,depth:number){
    const m=new Module(),bays=Math.max(1,Math.round(w/3.71)),stride=(w-.12)/bays
    const wall=walls[~~(random()*walls.length)]
    const height=6+Math.floor(random()*6)
    const h=height*3.263+4.23
    const style=id++,colour=colours[style%8],kind=style%6
    m.box(wall,0,(h+4.1)/2,-depth/2,w,h-4.1,depth)
    m.box(colour,0,3.798,-depth/2+.078,w,.997,depth+.217)
    m.box('#504438',0,1.676,-depth/2-.72,w,3.356,depth-1.436)
    m.box(floor,0,.117,-depth/2+.223,w+.042,.198,depth+.686)
    m.box(pearl,0,4.38,.102,w+.054,.148,.427)
    m.box('#675646',0,3.337,.093,w,.177,.562)
    for(const s of sides){
      m.box(wall,s*(w/2-.118),1.79,-.631,.224,3.48,1.572)
      for(let j=0;j<height;j++){
        for(let k=0;k<2;k++)m.box(iron,s*w/2,6.08+j*3.263,-depth*(.262+k*.489),.074,1.63,depth*.254)
      }
      m.pipe('#716963',s*(w/2-.125),h/2+2.214,.161,.116,h-4.381)
    }
    for(let i=0;i<bays;i++){
      const u=stride*(i-bays/2+.5)
      const trim=lights[(i+style)%5]
      m.box('#574947',u,1.78,-1.396,stride,3.137,.279)
      m.box(lit,u,3.207,-.544,stride*.689,.063,.21)
      if(kind===4&&i===0){
        m.box('#1c2228',u,1.776,-1.247,stride,3.11,.073)
        for(let j=0;j<6;j++){
          m.box('#b3a294',u,.321+j*.153,-j*.209,stride-.293,.175,.211)
          m.box('#524c47',u,.405+j*.153,-j*.209+.066,stride-.31,.016,.063)
        }
        m.box(iron,u,2.816,-.049,stride-.297,.562,.14)
        for(const s of sides)m.box('#a79784',u+s*(stride/2-.217),1.607,-.337,.107,.12,1.224,.638)
      }else{
        for(let j=0;j<3;j++){
          const y=.612+j*.609
          m.box(kind%2?'#936a43':'#b4a286',u,y,-.725,stride-.358,.083,.822)
          const qty=kind===3?4:10,width=(stride-.48)/qty
          for(let k=0;k<qty;k++){
            const px=u+width*(k+.5-qty/2),ink=colours[~~(random()*8)]
            const size=.231+random()*.223
            if(kind===2){
              m.pipe(ink,px,y+size/2+.05,-.531,.18,size)
              m.pipe(gold,px,y+size+.077,-.531,.107,.053)
            }else if(kind===3){
              m.box(ink,px,y+.262,-.448,width*.77,.417,.298)
              m.pipe(gold,px,y+.524,-.441,.159,.121)
            }else{
              m.box(ink,px,y+size/2+.057,-.485,width*.96,size,.349)
              m.box('#d0bc8b',px,y+size*.487,-.307,width*.62,size*.413,.036)
            }
          }
        }
        m.panel(glaze,u,1.732,-.181,stride-.224,2.978)
        for(let j=0;j<3;j++){
          const v=u+(j-1)*(stride/2-.093)
          m.box(iron,v,1.823,-.137,.079,3.129,.081)
          m.box(silver,v-.119,1.444,-.069,.045,.613,.068)
        }
        m.box('#655341',u,.398,-.126,stride-.12,.334,.342)
        m.box(silver,u,2.697,-.121,stride-.149,.071,.097)
        if(i===0&&style%3!==1){
          const shade=new Module()
          shade.panel(shutter,0,1.696,.045,stride-.255,3.012)
          shade.box(iron,0,.219,.061,stride-.215,.086,.193)
          facings.push({obj:shade.finish(m.root,'Wan Chai · shutter',u,0),open:7.12+(style%5)*.639,close:19.39+(style%4)*.901})
        }
      }
      if(i>0)m.box(trim,u-stride/2,1.772,-.472,.177,3.151,1.408)
      if((style+i)%3!==1){
        const valance=kind%2?colour:colours[(style+3)%8]
        for(let a=0;a<9;a++){
          const v=u+(a-4)*stride/9
          m.box(a%2||kind>3?valance:pearl,v,3.189,.694,stride/9,.082,1.246,.26)
        }
        m.box(valance,u,2.894,1.278,stride-.009,.244,.085)
        for(const s of sides)m.box(iron,u+s*(stride/2-.124),2.89,.717,.044,.059,1.221,-.277)
      }
      for(let j=0;j<height;j++){
        const y=6.03+j*3.263
        if(j<3)sashes(m,u,y,stride-.46,trim,(i+2*j+style)%4!==0)
        else m.box(random()>.86?'#b38c62':teal,u,y,.026,stride-.37,1.801,.124)
        m.box(trim,u,y-1.543,.104,stride,.139,.367)
        if(j===1&&i===0&&kind%2)for(let k=0;k<4;k++){
          m.box(iron,u,y-.171*k,.389,stride-.353,.049,.052)
        }
      }
    }
    if(kind===0||kind===5){
      const x=w/2-.461
      m.box(iron,x,5.376,.961,.256,2.325,1.578)
      m.box(colour,x,5.376,.977,.271,2.166,1.437)
      for(const s of sides){
        for(let j=0;j<3;j++){
          m.pipe(pearl,x+s*.148,6.119-j*.736,1.239,.486,.044,0,pi/2)
          m.pipe(colour,x+s*.175,6.119-j*.736,1.239,.332,.024,0,pi/2)
          m.box(pearl,x+s*.148,6.088-j*.736,.709,.043,.433,.071)
        }
      }
    }
    m.finish(scene,'Wan Chai · recessed shop '+style,x,z,angle)
  }
  function join(a:number,b:number,side:number,d:number,depth=8.52){
    const x=wanAtOffset(a,d*side),end=wanAtOffset(b,d*side)
    const yaw=Math.atan((end-x)/(b-a))-side*pi/2
    frontage((x+end)/2,(a+b)/2,yaw,Math.hypot(end-x,b-a)-.031,depth)
  }
  // Leave the cross streets and both passages to the market open.
  for(const [a,b] of [[-161,-147]])join(a,b,-1,10.882)
  // The north pavement swings into Thomson Road. Keep both corners back.
  frontage(1108.94,-140,pi/2,12,6.52)
  frontage(1110,-121.62,pi,10.98,6.1)
  for(const [a,b] of [[-115.9,-108],[-108,-97.8],
    [-97.8,-84],[-84,-74],[-74,-63],[-63,-50],[-50,-40.6]])join(a,b,-1,10.882)
  for(const [a,b] of [[-166,-149],[-149,-138],[-138,-127],[-127,-116],[-116,-103],
    [-95,-88],[-88,-76.7],[-76.7,-65],[-65,-54],[-54,-41],[-33.1,-21.13],
    [-12.694,-2.99],[3.191,10.356],[19.98,29.451],[36.683,47.45],[47.45,54.092]])join(a,b,1,11.042,6.638)
  for(const [a,b] of [[53.49,59.5],[59.5,65],[65,71.918],[71.918,80.66],[80.66,92],[92,107]])join(a,b,-1,11.863)
  for(const [a,b] of [[75.653,83.34],[83.34,91.12],[91.12,100.81],[100.81,109]])join(a,b,1,10.833)
  // Gaps between outer pier and historical side lane.
  frontage(1144.06,56.717,-pi/2-.266,4.963,7.181)
  frontage(1124.463,-40.586,.071,7.366,8.706)
  frontage(1096.81,-41.873,.018,12.167,7.62)
  frontage(1107.265,-41.927,0,8.702,8.219)
  frontage(1116.106,-41.977,.045,8.974,8.01)
  return (hour:number)=>{
    for(const {obj,open,close} of facings){
      const a=T.MathUtils.smoothstep(hour,open-.104,open+.104)
      const b=T.MathUtils.smoothstep(hour,close-.104,close+.104)
      obj.scale.y=Math.max(.001,1-(a-b))
      obj.position.y=3.199*(1-obj.scale.y)
      obj.visible=obj.scale.y>.002
    }
  }
}

function blocks(scene:T.Group){
  const random=seeded(457)
  function block(x:number,z:number,w:number,d:number,h:number,colour:string,floors:number,yaw=0){
    const m=new Module()
    m.box(colour,0,h/2,-d/2,w,h+.032,d)
    const storey=h/floors
    for(let j=0;j<floors;j++){
      const y=(j+.561)*storey
      for(const s of sides){
        m.box('#39424b',0,y,d*(s-1)/2,w-1.193,storey*.55,.152)
        m.box('#41454d',w*s/2,y,-d/2,.119,storey*.513,d-1.031)
        m.box('#aaa8a0',0,y-.869,(d+.21)*(s-1)/2,w,.111,.461)
        for(let i=0;i<w/1.96;i++){
          const x=i*1.96-w/2+.952
          m.box(silver,x,y,d*(s-1)/2+.096*s,.048,storey*.574,.078)
          if(random()>.838)m.box(j%3===0?'!#e4c583':'#a18b6c',x+.477,y,(d+.24)*(s-1)/2+.149*s,.766,storey*.54,.071)
        }
      }
    }
    m.finish(scene,'Wan Chai · background podium',x,z,yaw)
  }
  block(1114.41,-10.29,21.966,20.19,57.11,'#b8b6b3',18,pi/2-.045)
  block(1122.41,-7.071,16.06,10.274,89.211,'#7d8c8d',27,pi/2-.048)
  block(1107.145,51.197,16.342,6.95,4.206,'#686f71',1,-pi)
  block(1087.44,8.767,14.072,11.839,29.211,'#b2b2a6',9,pi/2)
  block(1087.3,28.215,24.367,13.582,16.728,'#bdc0b8',5,pi/2)
  block(1084.73,50.601,18.73,13.5,37.271,'#949fa6',12,pi/2)
  for(let j=0;j<7;j++){
    const z=-168+j*19.51
    block(wanAtOffset(z,-24.81),z,18.84,14.833,31+24*random(),'#b49081',11,pi/2+Math.atan(wanRailSlope(z)))
    if(z< -45)block(wanAtOffset(z,23.71),z,14.41,13.74,34+17*random(),'#869a95',12,-pi/2+Math.atan(wanRailSlope(z)))
  }
  for(let j=0;j<3;j++)block(1148-j*8,59.96+13.959*j,13,15,39+17*random(),'#aca595',12,-pi/2-.496)
}

export function wanFrontages(scene:T.Group,art:Art){
  const amber=new T.MeshBasicMaterial()
  pawn(scene,amber)
  stadium(scene)
  blocks(scene)
  const open=buildings(scene,art)
  const honey=new T.Color('#d9965e'),bronze=new T.Color('#7b523d')
  return (hour:number)=>{
    amber.color.copy(bronze).lerp(honey,hour<7?0:T.MathUtils.smoothstep(hour,16.1,18.3))
    open(hour)
  }
}
