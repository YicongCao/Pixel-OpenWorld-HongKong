import * as T from 'three'
import { Module, paint, print } from './art'
import { gap, type Point, type Pose } from './road'
import { axis, beam, board, cream, face, glass, half, ink, iron, light, pi, sides,
  strip, white, v3, type Frame, type MarketKit } from './wanMarketKit'
import { along, basement, firstFoot, firstHead, leeBasement, leeElbow, leeLower, on,
  secondFoot, secondHead, streetAxis, wacD } from './wanMarketLayout'
import { bag, bun, colors, flower, produce } from './wanMarketGoods'

const bronze='#a27643',gold='!#ffcd78',pearl='#e2d3b9',dark='#433b3c',rose='#752532'
const ring=new T.TorusGeometry(.5,.032,4,18)
const arch=new T.TorusGeometry(.5,.028,5,22,pi)
const prism=new T.OctahedronGeometry(.5)
function exitD(){
  return print(paint(608,126,c=>{
    c.fillStyle='#101735';c.fillRect(0,0,608,126)
    c.fillStyle='#13925e';c.fillRect(0,0,112,126)
    c.fillStyle='#23679c';c.fillRect(129,18,88,90)
    c.fillStyle='#fcfcf6';c.textBaseline='middle';c.textAlign='center'
    c.font='bold 66px "PingFang HK",sans-serif';c.fillText('出',56,44)
    c.font='bold 31px sans-serif';c.fillText('EXIT',56,97)
    c.font='74px sans-serif';c.fillText('D',173,68)
    c.textAlign='left'
    c.font='53px "PingFang HK",sans-serif';c.fillText('利東街',233,41)
    c.font='32px sans-serif';c.fillText('Lee Tung Avenue',233,97)
  }))
}

function station(k:MarketKit){
  const p=along(wacD,firstFoot),y=wacD.y
  const m=new Module()
  m.box('#48443e',18,y-.659,0,119,.37,99)
  m.box('#bdb29f',-.78,y-.163,0,12.85,.249,10.38)
  m.box('#ad9982',3.48,y+.006,.594,2.15,.023,4.681)
  m.box(rose,3.48,y+.019,.594,2.067,.025,4.62)
  for(const s of sides)m.box('#342c2d',3.48+1.217*s,y+.011,.594,.261,.024,4.771)
  for(let j=0;j<4;j++)m.box('#737374',2.718,y+.026,-.36+.087*j,5.432,.036,.051)
  k.place(m,'D · entrance mat',p,'subDeck',37)

  const room=new Module()
  room.box('#dfd5bc',-.16,y+2.37,-.236,13.77,4.961,.441)
  for(let j=0;j<6;j++){
    room.box('#aea798',0,y+.673*j,.018,13.4,.013,.043)
    room.box('#d5ccbc',.568+j*.118,y+1.61,.024,.052,3.021,.042)
  }
  for(let j=-5;j<6;j++)room.box('#ada393',j*1.21,y+2.07,.021,.023,4.191,.043)
  room.box('#242426',0,y+.171,.046,13.43,.292,.091)
  room.box('#6c6e6a',0,y+3.347,.388,13.46,.437,1.256)
  for(let j=-29;j<=29;j++)room.box('#a0a19a',j*.23,y+3.631,.381,.133,.471,1.328)
  for(let j=-2;j<=2;j++)room.box('!#ffefd6',j*2.571,y+3.099,.492,2.219,.065,.148)
  board(room,exitD(),.271,y+2.38,.101,4.19,.869,0,iron)
  board(room,face('灣仔','Wan Chai','#173f65',white,275),-3.517,y+1.761,.083,1.535,.871)
  // The red roundel, white line and axles are independent sign geometry.
  room.pipe('#c12d38',-3.522,y+2.625,.136,.627,.144,half)
  room.box('!#f6f6f0',-3.522,y+2.619,.219,.041,.483,.018)
  for(const s of sides)for(const r of sides)beam(room,
    v3(-3.522+.038*r,y+2.619+.024*s,.221),v3(-3.522+.158*r,y+2.619+.168*s,.221),'!#f6f6f0',.018,.033)
  k.place(room,'Wan Chai Station D · Lee Tung Avenue',axis(p,.15,-2.577),'sub')
  const head=new Module()
  for(const s of sides){
    const v=.752+s*1.978
    head.box('#9ca2a1',0,y+1.699,v,.247,3.334,.619)
    head.box('#d8cbb7',0,y+1.123,v,.288,2.147,.571)
    head.box('#211d23',0,y+.121,v,.315,.218,.607)
  }
  head.box('#aaa8a0',0,y+3.287,.752,.327,.913,4.596)
  board(head,exitD(),-.192,y+3.211,.752,3.729,.74,-half,iron)
  head.box(light,-.266,y+2.818,.749,.084,.069,2.977)
  k.place(head,'D · threshold',axis(p,5.057,0),'sub')
  const bank=new Module()
  bank.box('#7c7772',0,y+2.535,-.144,3.989,5.341,.096)
  for(const s of sides){
    bank.box('#a6b0ae',s*.543,y+1.231,.001,1.063,2.419,.116)
    bank.box('#4a5855',s*.538,y+1.57,.065,.713,1.066,.028)
    bank.box(glass,s*.525,y+1.55,.086,.721,1.076,.032)
    bank.box(iron,s*1.172,y+1.512,.054,.149,2.986,.14)
  }
  bank.box('#383c42',-1.407,y+1.157,.097,.167,.462,.064)
  bank.box(light,-1.407,y+1.252,.137,.048,.083,.017)
  bank.box('#343133',0,y+2.729,.091,.812,.264,.045)
  k.place(bank,'D · lift enclosure',axis(p,7.465,-1.961),'sub')
}

function arcade(k:MarketKit){
  const hall=basement
  const floor=new Module()
  const main=along(firstHead,leeBasement)
  const length=gap(firstHead,leeBasement)
  const walls=[firstHead,leeBasement,leeLower]
  strip(k.below,walls,-4.41,3.662,hall-.073,k.stone,'gallery outer tiles')
  strip(k.below,[on(streetAxis,-17,2.3),on(streetAxis,-5.462,2.3)],-4.58,5.277,hall-.121,k.stone,'B1 turning hall')
  for(const s of sides)strip(k.below,walls,s*1.817-.056,s*1.817+.056,hall+.001,'#847761','stone inlay')
  for(let j=0;j<4;j++)strip(k.below,walls,.189+.087*j,.234+.087*j,hall+.007,'#878986','tactile strip')
  for(let j=0;j<3;j++)strip(k.below,[leeLower,leeElbow,secondFoot],-.16+j*.101,-.122+j*.101,hall+.006,'#878986','connection strip')
  floor.box(rose,-.943,hall+.007,.584,1.614,.025,3.468)
  for(const s of sides)floor.box('#806a51',-.943,hall+.022,.584+s*1.67,1.614,.021,.035)
  k.place(floor,'B1 · landing mat',along(secondFoot,secondHead),'subDeck')
  const wing=along(leeBasement,leeLower),span=gap(leeBasement,leeLower)
  const pieces:[Pose,number,number][]=[
    [axis(main,2.83,-2.324),5.49,0],[axis(main,length-2.893,-2.324),5.604,1],
    [axis(wing,2.879,-2.274),5.438,2],[axis(wing,8.757,-2.274),6.18,3],
    [axis(main,5.299,3.616,pi),9.987,4],[axis(wing,span*.393,2.598,pi),span*.786,5],
  ]
  for(const [p,w,i] of pieces)boutique(k,p,w,i)

  const wall=new Module()
  wall.box('#71513b',0,hall+1.557,-1.122,8.771,3.142,.369)
  for(let j=0;j<4;j++){
    wall.box('#aa845e',0,hall+.615+j*.486,-.795,8.354,.054,.436)
    for(let x=-3.46;x<=3.51;x+=.237){
      const i=(Math.floor(x*3+11)+j)%8
      wall.box(colors[i],x,hall+.833+j*.486,-.777,.201,.34,.317)
      wall.box(cream,x,hall+.812+j*.486,-.614,.134,.108,.016)
    }
  }
  const gourmet=print(paint(640,112,c=>{
    c.fillStyle='#755238';c.fillRect(0,0,640,112);c.fillStyle='#fffada'
    c.font='bold 83px sans-serif';c.textAlign='center';c.textBaseline='middle'
    c.fillText('GOURMET',300,62,513)
    c.strokeStyle='#fffada';c.lineWidth=6
    c.beginPath();c.moveTo(432,85);c.quadraticCurveTo(498,31,550,24);c.stroke()
  }))
  board(wall,gourmet,0,hall+2.737,.022,4.294,.648,0,'#6c513d')
  for(const j of [-1,0,1]){
    wall.box(light,j*2.018,hall+2.344,-.14,1.711,.065,.082)
    wall.box('#946041',j*2.253,hall+.339,.457,2.14,.722,.992)
    for(let i=0;i<3;i++)produce(wall,j*2.253+.669*(i-1),hall+.704,.641,i+3+j,j%2===0)
  }
  k.place(wall,'GOURMET · produce aisle',axis(streetAxis,-7.311,-1.442),'sub')
  const lightbox=new Module()
  lightbox.box('#433338',0,hall+1.613,0,5.488,3.267,.224)
  const crest=print(paint(256,240,c=>{
    c.fillStyle='#365357';c.fillRect(0,0,256,240)
    for(let i=0;i<16;i++){
      c.beginPath();c.strokeStyle=i%2?'#dfa844':'#68aaa2';c.lineWidth=5
      c.ellipse(128,126,47,126,Math.PI*i/16,0,2*pi);c.stroke()
    }
    c.fillStyle='#382d25';c.fillRect(29,94,199,58)
    c.fillStyle='#f9ce77';c.textAlign='center';c.textBaseline='middle';c.font='bold 27px Georgia'
    c.fillText('LEE TUNG',128,112);c.font='18px Georgia';c.fillText('A V E N U E',128,139)
  }))
  board(lightbox,crest,0,hall+1.574,.162,2.153,2.168,0,bronze)
  for(const s of sides){
    lightbox.add(arch,bronze,s*1.806,hall+2.084,.174,1.139,1.224,.898)
    for(const sign of sides)lightbox.box(bronze,s*1.806+sign*.568,hall+1.041,.161,.026,2.089,.038)
    for(let j=0;j<4;j++)lightbox.add(ring,bronze,s*1.81,hall+.46+j*.49,.146,.581,.472,.483)
  }
  k.place(lightbox,'B1 · stained glass',axis(streetAxis,-5.684,2.943),'sub')
}

function boutique(k:MarketKit,p:Pose,w:number,i:number) {
  const m=new Module(),y=basement,tint=[rose,'#886345','#425553',dark,'#725955','#63584b'][i]
  m.box(tint,0,y+1.674,-1.019,w,3.397,.182)
  m.box(pearl,0,y+3.119,-.363,w,.463,1.803)
  m.box('#cab08a',0,y+.657,-.515,w-.199,1.288,.93)
  for(const s of sides){
    m.box('#b49a75',s*(w/2-.103),y+1.703,-.249,.163,3.409,1.552)
    m.box(bronze,s*(w/2-.19),y+1.435,.423,.083,2.868,.097)
  }
  for(const v of [-.33,.344])m.box(light,0,y+2.879,v,w-.261,.057,.071)
  const n=Math.floor((w-.632)/.432)
  for(let l=0;l<3;l++){
    const h=y+1.251+.458*l
    m.box('#d9c197',0,h,-.341,w-.309,.055,.661)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*.432
      if(i===3||i===0){
        for(const s of sides)bun(m,x+s*.098,h+.043,-.188,j+l)
      }else if(i===2||i===5)bag(m,x,h+.035,-.199,j+l)
      else{
        const c=colors[(l+i+j)%8]
        m.box(c,x,h+.223,-.219,.279,.354,.206)
        m.box(cream,x,h+.229,-.107,.206,.165,.031)
      }
    }
  }
  for(let j=0;j<4;j++)m.box(bronze,(j-1.5)*w*.219,y+1.571,.061,.034,2.614,.056)
  m.box(glass,0,y+1.726,.092,w-.352,2.258,.049)
  if(i%2===1)flower(m,-w*.383,y+.019,.377,i)
  k.place(m,'B1 · glass cabinet '+i,p,'sub',28)
}

function chandelier(k:MarketKit) {
  const m=new Module(),p=axis(streetAxis,-13.549,2.217),h=basement+2.893
  m.pipe(bronze,0,h+.157,0,.066,.521)
  m.pipe(gold,0,h+.387,0,.844,.057)
  m.add(ring,bronze,0,h,0,1.16,1.16,1.16,half)
  for(let j=0;j<9;j++){
    const a=j*2*pi/9,c=Math.cos(a),s=Math.sin(a)
    beam(m,v3(0,h+.04,0),v3(.611*c,h-.093,.611*s),bronze,.022)
    m.pipe(bronze,.611*c,h-.002,.611*s,.048,.22)
    m.pipe(gold,.611*c,h+.123,.611*s,.177,.188)
    m.add(prism,'!#ffefad',.55*c,h-.188,.55*s,.075,.211,.075)
  }
  m.add(prism,cream,0,h-.232,0,.258,.362,.258)
  k.place(m,'B1 · chandelier',p,'sub',24)
}

function escalators(k:MarketKit) {
  const pairs:[Point&{y:number},Point&{y:number}][]=[[firstFoot,firstHead],[secondFoot,secondHead]]
  const motion:((time:number)=>void)[]=[]
  for(const [i,[a,b]] of pairs.entries()){
    const slope=new Module(),d=gap(a,b),pose=along(a,b)
    for(const s of sides){
      const v=.765+1.524*s
      beam(slope,v3(0,a.y-.112,v),v3(d,b.y-.112,v),'#4c555a',.081,.778)
      for(const u of [0,d]){
        const h=(u===0?a:b)
        slope.box('#92969a',u,h.y+.476,v,.471,1.042,.11)
        slope.box(ink,u,h.y+1.022,v,.571,.089,.121)
        slope.box(s<0?'!#54c4aa':'!#f46750',u-.243,h.y+.686,v,.031,.194,.112)
      }
    }
    k.place(slope,'escalator side panels '+i,pose,i===0?'sub':'any')
    const n=i===0?14:24
    for(const [j,v] of [0,1.53].entries()){
      const steps=new Module()
      for(let l=1;l<n-1;l++){
        const t=l/n
        steps.box('#ffdc65',.127+(d-.13)*t,a.y+(b.y-a.y)*t+.052,v,.032,.022,1.062)
      }
      const edge=k.place(steps,'escalator running combs',pose,i===0?'subDeck':'anyDeck')
      motion.push(time=>{
        if(!edge.visible)return
        const t=((time*1.76)%1-.5)*(j?-1:1)/n
        edge.position.set(a.x+(b.x-a.x)*t,(b.y-a.y)*t,a.z+(b.z-a.z)*t)
      })
    }
  }
  return (f:Frame)=>{for(const move of motion)move(f.time)}
}

export function gallery(k:MarketKit) {
  station(k)
  arcade(k)
  chandelier(k)
  envelope(k)
  return escalators(k)
}

function envelope(k:MarketKit){
  const first=along(wacD,firstFoot),second=along(firstHead,leeBasement)
  strip(k.below,[on(first,-20),on(first,14.2)],-6.81,12.79,wacD.y-.025,k.stone,'D concourse floor')
  strip(k.below,[on(second,.18),on(second,14.75)],-19.69,13.79,basement-.136,k.stone,'B1 north apron')
  strip(k.below,[on(streetAxis,-27,0),on(streetAxis,16,0)],-16.48,14.69,basement-.154,k.stone,'B1 arcade floor')
  const inset=new Module(),d=wacD.y
  for(let i=0;i<4;i++){
    const x=-5.812-i*2.16
    inset.box('#d9cfb8',x,d+2.511,-2.779,2.234,5.047,.451)
    inset.box(iron,x,d+1.711,-2.511,1.413,2.133,.093)
    inset.box(i%2?'#997654':'#436577',x,d+1.711,-2.415,1.287,1.993,.093)
    inset.box(cream,x,d+2.359,-2.324,.981,.288,.077)
    for(let j=0;j<5;j++)inset.box('#d5c398',x,d+1.068+j*.201,-2.326,.84,.038,.046)
    inset.box('#363232',x,d+.143,-2.442,2.192,.268,.152)
    inset.box(light,x,d+3.116,-2.312,1.777,.068,.152)
  }
  k.place(inset,'D · map recesses',first,'sub')
  const floor=new Module()
  floor.box('#a99481',-2.764,d-.01,-.125,5.451,.031,.355)
  floor.box('#a99481',-2.764,d-.01,2.38,5.451,.031,.259)
  floor.box('#433532',7.448,d+1.033,2.486,4.741,2.154,.267)
  floor.box('#75665c',7.448,d+1.107,2.657,4.754,2.164,.133)
  for(let j=0;j<13;j++)floor.box('#a98c71',5.27+j*.343,d+1.063,2.758,.116,1.956,.082)
  k.place(floor,'D · lower balustrade',first,'sub')
  const fixtures:[Pose,number,number][]=[
    [axis(first,-1.43,-3.264),24.8,d],
    [axis(second,6.13,-3.759),17.15,basement],
    [axis(streetAxis,-12.47,-3.19),35.736,basement],
  ]
  for(const [i,[p,w,y]] of fixtures.entries()){
    const m=new Module()
    const offset=.039*i
    m.box('#413c3b',0,-.201+offset,-6.322,w,.164,12.031)
    for(let j=0;j<29;j++){
      m.box('#514740',0,-.097+offset,-j*.347-.45,w,.055,.269)
      m.box('#69554b',0,-.009+offset,-j*.347-.45,w,.088,.046)
    }
    for(let j=0;j<4;j++)m.box('#77614f',0,.014+offset,-j*2.415-.532,w,.073,.227)
    m.box('#a99275',0,-.229,-.331,w,.254,.681)
    m.box('#beb29a',0,(y-.219)*.5,-.343,w,-y-.131,.492)
    m.box('#6e563f',0,-.714,-.06,w,.101,.094)
    m.box('#b79a72',0,-.521,-.077,w,.192,.083)
    for(let j=-w*.5+.139;j<w*.5;j+=1.27)m.box('#937554',j,-1.553,-.033,.034,2.942,.109)
    k.place(m,'B1 · slatted soffit',p,'sub')
  }
  const rear=new Module()
  for(let i=0;i<7;i++){
    rear.box('#826f63',.317+i*.376,1.433+basement,-.046,.357,2.884,.109)
    rear.box('#b5a48e',.317+i*.376,1.414+basement,.031,.087,2.882,.056)
  }
  k.place(rear,'Lee Tung · corner timber screen',axis(second,11.027,-2.378,-.294),'sub')
}
