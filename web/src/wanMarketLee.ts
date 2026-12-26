import * as T from 'three'
import { Module, paint, print, seeded } from './art'
import { gap, type Pose } from './road'
import { axis, beam, board, cream, glass, half, ink, iron, light, pi,
  sides, white, zinc, v3, type Frame, type MarketKit } from './wanMarketKit'
import { along, leeCentre, leeTungMouth, leeTurn, streetAxis } from './wanMarketLayout'
import { bun, colors, flower } from './wanMarketGoods'
import { tenement } from './wanMarketHouses'

const gold='!#ffd17d',bronze='#9d7749',wood='#633f31',straw='#cda67c',coffee='#352931'
const parchment='#ddcdae',tan='#b6a58d',brick='#ac775d'
const orb=new T.SphereGeometry(.5,12,7)
const cane=new T.TorusGeometry(.5,.025,4,16)
const canopy=new T.CylinderGeometry(.09,.5,.5,12)
const crown=new T.SphereGeometry(.5,8,4)
const windows=['#4b5151','#5d5a55','#807565','#394449','#73665a']
type Tenant='passione'|'king'|'baker'|'logitech'|'benefit'|'café'|'paper'|'counter'

function lettering(label:string,bg:string,fg:string,font:string,small=''){
  return print(paint(512,132,c=>{
    c.fillStyle=bg;c.fillRect(0,0,512,132)
    c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
    c.font=font;c.fillText(label,256,small?52:72,477)
    if(small){
      c.font='bold 26px Georgia,serif';c.fillText(small,256,108,354)
    }
  }))
}
function kingMark(){
  return print(paint(544,152,c=>{
    c.fillStyle='#113742';c.fillRect(0,0,544,152)
    c.fillStyle='#ffc532';c.strokeStyle='#ffbe27';c.lineWidth=9
    c.beginPath();c.arc(82,76,58,0,2*pi);c.stroke()
    c.beginPath();c.moveTo(48,54);c.lineTo(63,64);c.lineTo(69,48);c.lineTo(82,63)
    c.lineTo(95,48);c.lineTo(101,64);c.lineTo(116,54);c.lineTo(108,89);c.lineTo(56,89);c.fill()
    c.beginPath();c.ellipse(82,89,28,10,0,0,2*pi);c.fill()
    c.textBaseline='middle';c.font='bold 62px "PingFang HK",sans-serif';c.fillText('蛋撻王',162,64,187)
    c.fillStyle='#f9f6e9';c.fillText('餅店',352,64,152)
    c.font='bold 24px sans-serif';c.fillText('K I N G    B A K E R Y',164,111,316)
  }))
}
function shopSign(k:MarketKit,p:Pose,w:number,shop:Tenant){
  const m=new Module()
  if(shop==='passione'){
    for(const s of sides){
      m.box(wood,s*w*.227,3.642,.237,w*.421,.821,.233)
      for(let j=0;j<7;j++)m.box('#91604a',s*w*.227,3.303+j*.114,.358,w*.422,.022,.035)
    }
    board(m,lettering('PASSIONE','#593725','#ffe39b','bold 102px Georgia,serif'),-w*.227,
      3.646,.371,w*.354,.728,0,'#cb9b59')
    for(const [j,t] of ['Panetteria','Focaccia','Deli'].entries())board(m,lettering(t,'#6b4731','#ffe5b8','68px Georgia,serif'),
      w*.128+j*w*.108,3.631,.381,w*.097,.237,0,wood)
    m.box(iron,.142,3.721,.789,.063,.075,1.45)
    m.pipe(ink,.142,3.486,1.154,.61,.076,0,half)
    for(const s of sides)m.panel(cream,.142+s*.043,3.488,1.154,.445,.061,0,s*half)
  }else if(shop==='king')board(m,kingMark(),0,3.588,.259,w-.481,1.014,0,'#16353d')
  else if(shop==='baker'){
    const sign=print(paint(492,160,c=>{
      c.fillStyle='#302e34';c.fillRect(0,0,492,160)
      c.fillStyle='#ffbd75';c.font='bold 51px Georgia,serif';c.textBaseline='middle'
      c.fillText('The Baker &',37,49,425);c.fillText('The Bottleman',37,109,425)
    }))
    board(m,sign,-w*.18,3.527,.216,w*.47,.937,0,coffee)
  }else if(shop==='logitech'){
    board(m,lettering('logitech','#20242a','#f4f9ff','bold 104px sans-serif'),0,3.611,.201,w*.726,.899)
    m.box(ink,-w*.427,3.682,.688,.076,.057,.98)
    for(const s of sides)board(m,lettering('logitech','#20242a','#f4f9ff','bold 103px sans-serif'),
      -w*.427+.06*s,3.54,.924,.721,.309,s*half)
  }else if(shop==='benefit'){
    board(m,lettering('benefit','#b1234c','#fff5d8','italic bold 106px Georgia,serif','SAN FRANCISCO'),
      0,3.525,.167,w-.392,1.017,0,'#9f2548')
  }else return
  k.place(m,'Lee Tung · '+shop,p,'wall',31)
}

function boutique(k:MarketKit,p:Pose,w:number,shop:Tenant,id:number){
  const m=new Module(),upper=new Module(),style=id%5
  const hue=[parchment,'#d7c599','#e4d5b8','#d9d3c2','#d9c397'][style]
  const facade=style%2?hue:brick
  const creamTrim=style===1?'#f3e1b7':'#f4ecd2'
  const pink=shop==='benefit',dark=shop==='baker'||shop==='logitech'
  const frame=shop==='passione'?cream:pink?'#e7788c':dark?ink:style%2?bronze:coffee
  const bread=shop==='king'||shop==='baker'||shop==='passione'
  const n=w>7.31?3:2
  m.box('#af9470',0,.144,-.761,w,.149,1.972)
  m.box(pink?'#d06b81':dark?'#695241':'#aa8b69',0,1.767,-1.67,w,3.214,.148)
  m.box('#efdebc',0,3.053,-.71,w,.181,2.061)
  m.box(dark?ink:pink?'#982b48':hue,0,3.572,-.622,w,1.022,1.431)
  const cols=Math.max(4,Math.floor((w-.872)/.497))
  for(let j=0;j<cols;j++){
    const x=(j-(cols-1)*.5)*(w-.817)/cols
    if(bread){
      m.box(wood,x,.681,-.551,.546,.901,.394)
      for(let i=0;i<3;i++){
        m.box(cream,x,1.161+i*.222,-.551,.54,.025,.432)
        for(const s of sides)bun(m,x+s*.102,1.182+i*.222,-.518,i+j)
      }
      if(shop==='baker'||shop==='passione')for(let l=0;l<2;l++){
        m.box(wood,x,1.822+l*.522,-1.336,.52,.053,.327)
        m.pipe(j%2?'#284b39':'#592a2c',x,2.018+l*.522,-1.243,.169,.318)
        m.pipe('#e2a754',x,2.219+l*.522,-1.243,.068,.111)
      }
    }else if(shop==='logitech'){
      m.box('#cec2b7',x,.734,-.609,.548,.879,.71)
      if(j%2===0){
        m.box(iron,x,1.272,-.609,.05,.234,.066)
        m.box('#122432',x,1.533,-.614,.687,.42,.039)
        m.box('!#70b6c7',x,1.537,-.587,.615,.347,.023)
      }
      m.box('#292a34',x,1.196,-.376,.432,.037,.191)
    }else if(shop==='café'){
      const y=1.221
      m.box(wood,x,.706,-.657,.264,.898,.343)
      m.box(cream,x,y,-.657,.544,.073,.462)
      m.pipe(white,x,y+.113,-.61,.148,.174)
      m.pipe('#633d32',x,y+.207,-.61,.116,.016)
    }else{
      for(let i=0;i<4;i++){
        const y=.744+i*.487
        m.box(cream,x,y,-.709,.559,.037,.517)
        if(shop==='paper'){
          m.box(i%2?'#963843':'#eddec3',x,y+.187,-.587,.284,.351,.036,-.24)
          m.box(i%2?gold:'#c4413a',x,y+.183,-.541,.121,.131,.031,-.24)
        }else{
          m.box(pink?'#fa93aa':colors[(i+j)%8],x,y+.184,-.692,.336,.297,.281)
          m.box(cream,x,y+.183,-.543,.27,.107,.016)
        }
      }
    }
  }
  for(const s of sides){
    m.box(hue,s*(w*.5-.176),2.143,.077,.346,3.893,.461)
    m.box(tan,s*(w*.5-.175),.594,.081,.363,.761,.466)
    m.box(creamTrim,s*(w*.5-.174),3.959,.145,.422,.157,.536)
  }
  const opening=(w-.727)/n
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*opening
    m.box(frame,x,.457,.051,opening-.094,.437,.172)
    m.box(glass,x,1.816,.088,opening-.104,2.306,.051)
    for(const s of sides)m.box(frame,x+s*(opening*.5-.039),1.619,.112,.091,2.81,.139)
    for(const y of [1.132,1.971,2.833])m.box(frame,x,y,.107,opening-.006,.061,.101)
    m.box(light,x,2.939,-.356,opening-.182,.061,.079)
    if(shop==='king'){
      m.pipe('#c13c2e',x,2.589,-.437,.335,.217)
      m.pipe(light,x,2.467,-.437,.266,.043)
    }
  }
  if(bread||shop==='café'||shop==='paper'){
    const canopyColor=shop==='passione'?'#85644e':id%2?'#396254':'#423338'
    m.box(canopyColor,0,3.011,.865,w-.492,.087,1.561,.181)
    m.box(canopyColor,0,2.769,1.63,w-.508,.213,.062)
    m.box(cream,0,2.676,1.656,w-.525,.029,.019)
    for(const s of sides)beam(m,v3(s*(w*.5-.431),2.114,.236),v3(s*(w*.5-.431),2.835,1.452),iron,.041)
  }
  // Brick panels and cream pilasters at the upper floors. Only a subset
  // have a balustrade. Dry joints and shutter handles remain visible side-on.
  upper.box(facade,0,7.63,-1.464,w,7.094,2.879)
  for(let l=0;l<2;l++){
    const base=4.194+l*3.428,h=2.172
    if(facade===brick)for(let j=0;j<16;j++)upper.box('#9d6d58',0,base+j*.206,.011,w,.017,.021)
    upper.box(creamTrim,0,base,.059,w,.133,.394)
    upper.box(tan,0,base+.132,.059,w,.079,.243)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*opening,width=opening*.614
      upper.box(creamTrim,x,base+1.766,.062,width+.391,h+.316,.143)
      upper.box(windows[(id+j+l)%5],x,base+1.787,.148,width,h,.106)
      upper.box(ink,x,base+1.786,.246,.064,h,.041)
      upper.box(iron,x,base+1.977,.242,width,.071,.044)
      for(const s of sides)upper.box('#765944',x+s*width*.5,base+1.79,.228,.046,h,.074)
      if(style===1){
        for(let t=0;t<10;t++)upper.box(iron,x,base+.816+t*.207,.281,width,.088,.066,.236)
      }else if(j%2||l===0){
        upper.box(iron,x,base+1.323,.492,width+.133,.057,.064)
        upper.box(cream,x,base+.635,.231,width+.262,.095,.617)
        for(let t=0;t<9;t++)upper.box(iron,x+(t-4)*width/8,base+.973,.478,.026,.692,.031)
      }
    }
    for(const s of sides)upper.box(creamTrim,s*(w*.5-.138),base+1.684,.109,.272,3.371,.271)
  }
  for(const h of [10.889,11.16,11.438])upper.box(creamTrim,0,h,.121,w+.116,.178,.548)
  upper.box(hue,0,11.871,.121,w,.912,.454)
  upper.box(creamTrim,0,12.344,.095,w+.118,.131,.581)
  k.place(m,'Lee Tung · gallery '+id,p,'wall',36)
  k.place(upper,'Lee Tung · cornice '+id,p,'wall',51)
  shopSign(k,p,w,shop)
}

function table(k:MarketKit,p:Pose,id:number){
  const m=new Module()
  m.pipe(iron,0,.283,0,.433,.104)
  m.pipe(ink,0,.654,0,.088,.724)
  m.box(coffee,0,1.013,0,.727,.101,.593)
  m.box(straw,0,1.063,0,.701,.016,.571)
  for(const s of sides){
    m.pipe(iron,.653*s,.247,0,.337,.073)
    m.pipe(ink,.653*s,.481,0,.053,.453)
    m.pipe('#bda77e',.653*s,.743,0,.398,.085)
    m.pipe(cream,.171*s,1.099,0,.204,.034)
    m.pipe(white,.17*s,1.183,0,.122,.153)
    m.pipe('#674030',.17*s,1.267,0,.103,.017)
  }
  if(id%2===0)bun(m,0,1.078,.196,id)
  k.place(m,'PASSIONE · sidewalk table '+id,p,'low',28)
}

export function tree(k:MarketKit,p:Pose,id:number) {
  const m=new Module(),foliage=new Module(),r=seeded(731+id)
  m.box(iron,0,.216,0,1.04,.038,1.04)
  for(let j=-4;j<=4;j++)m.box(zinc,j*.111,.247,0,.024,.028,.961)
  foliage.pipe('#704c36',0,1.672,0,.214,3.012)
  for(let j=0;j<5;j++){
    const a=j*pi*.4,x=.751*Math.sin(a),z=.772*Math.cos(a),h=3.716+r()*.946
    beam(foliage,v3(0,2.38+r()*.364,0),v3(x,h,z),'#5c402c',.107)
    for(let n=0;n<5;n++){
      const x1=x+r()*1.122-.561,z1=z+r()*1.17-.585
      foliage.add(crown,['#517743','#597d47','#778a48','#447054','#6a8941'][(id+j+n)%5],
        x1,h+r()*.976,z1,1.297,.827,.915,.328,a)
      for(let q=0;q<3;q++)foliage.box(n%2?'#648443':'#7b964e',x1+r()-.54,h+r()*1.44,z1+r()-.471,.34,.203,.214,0,a)
    }
  }
  k.place(m,'Lee Tung · tree guards '+id,p,'deck',36)
  k.place(foliage,'Lee Tung · tree '+id,p,'low',36)
}

function lamp(k:MarketKit,p:Pose){
  const m=new Module()
  m.pipe(ink,0,.871,0,.195,1.371)
  m.pipe(ink,0,2.427,0,.082,2.824)
  for(const [h,d] of [[.331,.336],[.512,.243],[1.36,.218],[3.512,.206],[3.716,.339]])m.pipe(iron,0,h,0,d,.106)
  m.box(gold,0,4.018,0,.323,.504,.323)
  for(const x of sides)for(const z of sides)m.box(ink,x*.161,4.011,z*.16,.029,.541,.029)
  m.add(canopy,ink,0,4.367,0,.668,.454,.668)
  m.pipe(ink,0,4.523,0,.069,.201)
  k.place(m,'Lee Tung · lamp',p,'low',31)
}

function festive(k:MarketKit,p:Pose,first:number,last:number,id:number) {
  const m=new Module(),r=seeded(id*543)
  let span=0
  for(let x=first;x<last;x+=2.51){
    const h=5.833+.181*Math.sin(x)
    m.box(iron,x,h+.156,0,.021,.023,10.178)
    for(let z=-3.657;z<4;z+=1.528){
      const yellow=(span++ + id)%3===0
      const y=h-.656-r()*.813,d=.589+r()*.29
      m.pipe(bronze,x,(y+h+.17)*.5,z,.015,h+.17-y)
      m.add(orb,yellow?'!#f5b83e':'!#df402c',x,y,z,d,.762*d,d)
      for(let n=0;n<4;n++)m.add(cane,yellow?'#be7a28':'#b92f1b',x,y,z,d+.005,.752*d,d+.005,0,n*pi*.25)
      m.pipe(bronze,x,y+.382*d,z,.221,.078)
      m.pipe(gold,x,y-.368*d,z,.194,.084)
      m.pipe('#f0a229',x,y-.507*d,z,.04,.171)
      m.pipe(gold,x,y-.64*d,z,.072,.124)
    }
  }
  const root=k.place(m,'Lee Tung · seasonal lanterns '+id,p,'low',23)
  return (f:Frame)=>{
    const sway=.008+.011*f.rain
    root.rotation.x=sway*Math.sin(f.time*.961+id)
  }
}

export function leeQuarter(k:MarketKit){
  const first=along(leeTungMouth,leeTurn)
  const end=gap(leeTurn,leeCentre)
  const shops:[Pose,number,Tenant][]=[
    [axis(first,7.127,-5.131),4.557,'benefit'],[axis(first,11.93,-5.121),5.042,'logitech'],
    [axis(first,7.326,5.017,pi),4.921,'paper'],[axis(first,11.712,5.037,pi),3.784,'café'],
    [axis(streetAxis,-end+.572,-5.021),6.149,'counter'],
    [axis(streetAxis,-18.545,-5.011),6.293,'paper'],
    [axis(streetAxis,-12.31,-5.011),6.103,'café'],
    [axis(streetAxis,-6.226,-5.016),5.952,'counter'],
    [axis(streetAxis,1.199,-5.017),8.801,'café'],
    [axis(streetAxis,8.676,-5.026),6.133,'counter'],
    [axis(streetAxis,15.216,-5.039),6.895,'paper'],
    [axis(streetAxis,21.49,-5.057),5.596,'café'],
    [axis(streetAxis,26.93,-5.048),5.241,'counter'],
    [axis(streetAxis,-20.803,5.075,pi),6.041,'café'],
    [axis(streetAxis,-14.378,5.075,pi),6.774,'paper'],
    [axis(streetAxis,-5.336,9.941,pi),11.307,'paper'],
    [axis(streetAxis,4.418,6.877,pi),7.706,'passione'],
    [axis(streetAxis,10.651,6.867,pi),4.681,'king'],
    [axis(streetAxis,16.931,6.858,pi),7.953,'baker'],
    [axis(streetAxis,24.455,6.857,pi),7.074,'counter'],
  ]
  for(const [i,[p,w,name]] of shops.entries())boutique(k,p,w,name,i)
  for(const [i,u] of [2.207,4.068,5.986,7.918,15.03,17.172,19.319].entries())
    table(k,axis(streetAxis,u,4.996),i)
  for(const [i,u] of [-21.79,-13.101,-3.709,5.77,14.93,22.109].entries()){
    tree(k,axis(streetAxis,u,-3.209),i)
    lamp(k,axis(streetAxis,u+2.719,-3.362))
    if(i>2)tree(k,axis(streetAxis,u+2.756,3.263),i+7)
  }
  lamp(k,axis(first,7.842,-3.501))
  lamp(k,axis(first,10.437,3.377))
  for(const s of sides)for(let i=0;i<3;i++)
    tenement(k,axis(streetAxis,-16.262+i*17.451,s*11.036,s>0?pi:0),16.974,74+i,10,10.318,'#99a7a9')
  const m=new Module()
  for(const s of sides){
    m.box(tan,s*1.972,1.491,0,.385,2.691,.683)
    m.box(bronze,s*1.972,2.907,0,.43,.219,.755)
    m.box(cream,s*1.972,.429,0,.5,.384,.839)
    m.box('#463730',s*1.973,2.174,.367,.186,.927,.081)
    m.box(light,s*1.973,2.186,.419,.074,.651,.038)
    flower(m,s*2.586,.222,.087,2)
  }
  k.place(m,'Lee Tung · plaza entrance',axis(streetAxis,25.962,0,half),'low',31)
  const ribbons=[festive(k,first,5.371,13.52,1),
    ...[-24.08,-13.864,-3.629,6.611,16.821].map((x,i)=>festive(k,streetAxis,x,x+9.47,i+2))]
  return (f:Frame)=>{for(const run of ribbons)run(f)}
}
