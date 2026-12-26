import { Module, paint, print } from './art'
import { gap, type Point } from './road'
import { axis, beam, board, cream, face, glass, half, ink, iron, jade, light, navy, pi,
  red, sides, strip, v3, white, zinc, type Frame, type MarketKit } from './wanMarketKit'
import { along, crossAxis, hall, marketAisle, marketTail, node, on, queenAxis } from './wanMarketLayout'
import { carton, crate } from './wanMarketGoods'
import { conditioner, tenement } from './wanMarketHouses'
import type { StallKit } from './wanMarketStalls'

const sand='#bcae9f',metal='#c2c7c8',vent='#46505a',tile='#e9dec3'
function ribbon(){
  return print(paint(640,126,c=>{
    c.fillStyle='#9bcac4';c.fillRect(0,0,640,126)
    c.fillStyle='#679ea9'
    for(let x=0;x<640;x+=4)c.fillRect(x,105+9*Math.sin(.032*x),4,22)
    c.fillStyle='#edc4a0'
    for(let x=0;x<640;x+=4)c.fillRect(x,102+8*Math.cos(.03*x),4,4)
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#3f5a66';c.font='bold 48px "PingFang HK",sans-serif'
    c.fillText('歡迎蒞臨灣仔街市',316,45,406)
    c.font='bold 26px sans-serif';c.fillText('Wan Chai Market',312,85)
    for(const s of [0,1]){
      for(let i=0;i<4;i++){
        const x=s?549+(i%2)*27:47+(i%2)*23,y=42+Math.floor(i/2)*27
        c.fillStyle=['#96b655','#cd785a','#df9731','#7f953f'][i]
        c.fillRect(x,y,27,23);c.fillRect(x+4,y-4,18,31)
        c.fillStyle='#407b62';c.fillRect(x+11,y-10,13,10)
        c.fillStyle='#ffe6be';c.fillRect(x+6,y+3,6,8)
      }
    }
  }))
}
function marketName(){
  return print(paint(766,85,c=>{
    c.fillStyle='#c9d1d1';c.fillRect(0,0,766,85)
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#242023'
    c.font='900 66px "PingFang HK",sans-serif'
    c.fillText('灣仔街市',156,44,263)
    c.font='700 53px sans-serif'
    c.fillText('WAN CHAI MARKET',518,45,466)
  }))
}

function upper(k:MarketKit,p:ReturnType<typeof along>,width:number,id:number,base=5.07){
  const m=new Module()
  m.box(sand,0,base+3.38,-1.92,width,6.76,3.68)
  for(let j=0;j<8;j++){
    m.box('#796e66',0,base+.229+j*.617,.077,width,.068,.342)
    m.box('#d1c6b4',0,base+.271+j*.617,.133,width,.039,.224)
  }
  m.box(vent,0,base+4.85,.035,width-.4,.801,.195)
  for(let j=0;j<5;j++)m.box(zinc,0,base+4.59+.133*j,.162,width-.42,.046,.106)
  m.box('#6c858a',0,base+5.91,.013,width,1.09,.09)
  for(let j=0;j<=5;j++)m.box(metal,(j/5-.5)*width,base+5.91,.174,.086,1.37,.256)
  for(const h of [5.328,6.531])m.box(cream,0,base+h,.03,width+.12,.165,.375)
  if(id%2===0)for(let j=-1;j<=1;j++)m.box('#304852',j*(width-.47)/3,base+3.6,.057,(width-.64)/3,.487,.13)
  k.place(m,'Zenith podium horizontal fins '+id,p,'wall',55)
}

function entrance(k:MarketKit){
  const p=axis(crossAxis,37.16,3.77,pi)
  const m=new Module(),lintel=new Module(),name=marketName()
  for(const s of sides){
    m.box(sand,s*4.153,2.645,-1.155,3.71,5.158,2.24)
    for(let i=0;i<4;i++)m.box(metal,s*3.247,.69+1.026*i,-.013,1.946,1.012,.146)
    m.box('#49565d',s*2.294,2.315,.061,.18,4.398,.207)
    m.box('#e4d8c4',s*2.187,2.293,-1.387,.116,4.17,3.002)
    m.box('#637176',s*2.113,1.271,.123,.081,2.152,.082)
    m.box(cream,s*2.319,1.731,.171,.234,.328,.04)
    m.box('#496068',s*2.319,1.716,.197,.178,.117,.032)
    m.box('#56646b',s*5.27,2.33,.022,.106,4.249,.053)
  }
  // Keep the shutter on the narrow right leaf beside the central flight.
  for(let j=0;j<25;j++)m.box(j%2?'#8b8880':'#a6a39c',1.918,.356+.146*j,.035,.438,.134,.077)
  m.box('#776b58',0,4.37,-1.623,4.62,.128,3.48)
  for(let j=0;j<4;j++)m.box(light,0,4.277,-.267-.817*j,3.9,.051,.118)
  lintel.box(metal,0,4.283,-.331,5.817,1.106,.846)
  board(lintel,name,0,4.189,.189,5.571,.617,0,metal)
  board(lintel,ribbon(),0,5.574,.346,6.442,1.259,0,'#858f92')
  lintel.box(glass,0,4.932,.711,6.622,.065,1.304,-.041)
  lintel.box('#81a9a4',0,4.966,1.34,6.648,.048,.068)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*1.24
    beam(lintel,v3(x,4.901,0),v3(x,4.966,1.34),zinc,.059)
    beam(lintel,v3(x,4.572,.072),v3(x,4.944,1.209),iron,.052)
  }
  k.place(m,'Wan Chai Market · Cross Street doors',p,'wall')
  k.place(lintel,'Wan Chai Market · glass rain hood',p,'wall')
  upper(k,p,13.37,3,4.919)
  tenement(k,axis(p,1.48,-3.13),13.91,89,11,11.54,'#c1a38c')
}

function outer(k:MarketKit){
  // The two street faces have different floor levels at the same podium.
  const facade=(a:Point,b:Point,id:number,door=false)=>{
    const p=axis(along(a,b),gap(a,b)*.5,0,pi),w=gap(a,b)
    const m=new Module()
    m.box(sand,0,2.558,-.65,w,5.043,1.244)
    m.box('#83766b',0,.433,.014,w,.542,.114)
    m.box(metal,0,3.961,.015,w,.374,.172)
    for(let x=-w*.5+.17;x<w*.5;x+=2.16){
      m.box('#b0a794',x,2.31,.088,.17,4.326,.24)
      m.box('#e5e1cb',x,2.31,.223,.078,4.396,.066)
    }
    if(door){
      m.box('#636565',0,1.751,.157,w-.92,3.026,.221)
      for(let j=0;j<16;j++)m.box('#8b908b',0,.327+j*.18,.269,w-1.012,.125,.029)
      for(const s of sides)m.box('#ada89c',s*(w*.5-.79),1.811,.247,.266,3.222,.173)
      m.box('#736b65',0,3.669,.57,w-.27,.182,1.228)
      m.box(light,0,3.548,.702,2.157,.068,.14)
      const cart=new Module()
      for(let j=0;j<4;j++){
        crate(cart,-1.142,.244+j*.29,.933,j%2?jade:navy)
        if(j<3)carton(cart,-.463,.238+j*.329,1.011,.532)
      }
      cart.box(iron,-.89,.238,.916,1.415,.094,.631)
      k.place(cart,'delivery dock '+id,p,'low',24)
    }else{
      const n=Math.max(2,Math.floor(w/1.713))
      for(let j=1;j<n;j++){
        const x=(j-n*.5)*w/n
        m.box(vent,x,2.613,.154,w/n-.269,1.82,.196)
        for(let h=0;h<9;h++)m.box(zinc,x,1.871+h*.18,.266,w/n-.21,.056,.082)
      }
    }
    k.place(m,'market service wall '+id,p,'wall')
    upper(k,p,w,id)
  }
  facade(node(1201.74,-39.02),node(1208.43,-38.76),4)
  facade(node(1208.43,-38.76),node(1216.21,-38.51),5,true)
  facade(node(1216.21,-38.51),node(1224.82,-38.1),6)
  facade(node(1224.82,-38.1),node(1233.78,-37.73),7,true)
  facade(node(1233.78,-37.73),node(1239.29,-37.41),8)
  const corner=axis(queenAxis,-6.13,-7.97)
  facade(on(corner,4.78),on(corner,-4.74),9)
  tenement(k,axis(queenAxis,-5.94,-10.014),11.14,82,11,11.57,'#ada79a')
  // Exit reveals face the public footpath. The actual rises are kept in
  // the walk graph and the stair mesh generator, not duplicated here.
  for(const [i,p] of [axis(queenAxis,-12.6,-7.43),{x:1199.54,z:-40.87,yaw:pi+.043}].entries()){
    const m=new Module()
    for(const s of sides){
      m.box(metal,2.237*s,2.311,-.61,1.43,4.701,1.53)
      m.box(zinc,1.61*s,2.256,.184,.144,4.508,.185)
      m.box(ink,s*1.473,2.501,-.487,.074,4.29,1.235)
    }
    m.box(metal,0,4.183,-.334,5.876,1.18,1.546)
    board(m,marketName(),0,4.151,.461,4.783,.536,0,metal)
    m.box(light,0,3.548,.338,2.867,.078,.148)
    m.box(glass,0,4.621,.831,5.791,.118,1.013)
    k.place(m,'market entrance '+i,p,'wall')
    upper(k,p,5.914,10+i,4.679)
  }
  const m=new Module()
  for(const s of sides){
    m.box('#aeb3aa',1.62*s,2.91,-.653,.148,2.94,2.066)
    m.box(jade,s*1.614,3.721,.449,.176,.382,.098)
  }
  k.place(m,'east shop threshold',{x:1199.45,z:-38.07,yaw:pi},'wall')
}

function hallInterior(k:MarketKit,shops:StallKit){
  const pose=along(marketAisle,marketTail)
  const racks=new Module(),above=new Module(),top=new Module()
  const fixtures:((f:Frame)=>void)[]=[]
  const length=gap(marketAisle,marketTail)
  strip(k.surface,[marketAisle,marketTail],-3.79,3.79,hall-.064,k.mosaic,'market slab')
  const wares=[['greens','fruit','fish','fish','greens','meat','fruit'],
    ['fruit','meat','greens','bread','greens','fish','greens']] as const
  for(const [side,s] of sides.entries()){
    const back=axis(pose,0,s*3.42,s===1?pi:0)
    const units=new Module()
    for(let i=0;i<7;i++){
      const w=3.13,u=.42+3.17*(i+.5)
      shops.stall(axis(pose,u,s*2.218,s===1?pi:0),w,wares[side][i],hall,'market')
      const x=s>0?-u:u
      units.box('#9aaca6',x,hall+1.52,-.125,3.18,3.15,.169)
      units.box('#536962',x,hall+2.799,.017,3.16,.273,.337)
      units.box(i%3?jade:navy,x,hall+2.531,.154,3.102,.224,.185)
      conditioner(units,x+.394,hall+3.029,.062,i)
      if(i%2){
        units.box('#b2c5bc',x+1.51,hall+1.73,.041,.181,3.61,.356)
        units.box(jade,x+1.51,hall+.313,.074,.207,.583,.381)
      }
    }
    k.place(units,'wet market backwall '+side,back,'wall')
    const shutter=new Module()
    for(let i=0;i<29;i++)shutter.box(i%4===0?'#808783':'#959d93',length*.5,-.053-i*.096,0,length-.6,.084,.039)
    const door=k.place(shutter,'market internal shutters '+side,axis(pose,0,1.476*s),'low',26)
    door.userData.lift=hall+2.832
    fixtures.push(f=>{
      const closure=1-Math.min(1,Math.max(0,Math.min((f.hour-6)*18,(20-f.hour)*18)))
      door.position.y=hall+2.832
      door.visible&&=closure>.016
      door.scale.y=Math.max(.001,closure)
    })
  }
  for(let i=0;i<6;i++){
    const x=2.01+i*3.579
    above.box('#a2aea8',x,hall+3.357,0,.111,.103,6.768)
    for(const s of sides){
      above.box('#5e7477',x,hall+3.221,1.173*s,2.535,.138,.276)
      above.box(light,x,hall+3.139,1.173*s,2.369,.081,.179)
      racks.box('#586861',x,hall-.013,1.525*s,2.851,.027,.167)
      for(let j=0;j<17;j++)racks.box(zinc,x+(j-8)*.166,hall+.005,1.525*s,.036,.019,.143)
    }
  }
  for(const s of sides)above.box(jade,length*.5,hall+3.513,s*1.077,length,.11,.126)
  top.box('#b6bdb5',length*.5,hall+4.069,0,length,.562,7.781)
  k.place(racks,'market drains',pose,'deck')
  k.place(above,'market pipes and lights',pose,'low')
  k.place(top,'covered market roof',pose,'wall',42,f=>!f.indoors)
  for(const [i,p] of [axis(pose,-.26,0,-half),axis(pose,length+.16,0,half)].entries()){
    const m=new Module()
    board(m,face(i?'出口  皇后大道東':'出口  交加街',i?'Queen’s Road East':'Cross Street',jade,white),0,hall+2.784,0,2.436,.557)
    for(const s of sides)m.box(iron,s*.907,hall+3.34,0,.031,.631,.036)
    k.place(m,'market exit marker '+i,p,'low',25)
  }
  const utility=new Module()
  utility.box(tile,0,3.512,-.174,5.14,3.15,.21)
  utility.box('#666f6a',0,hall+1.16,.024,1.48,2.31,.197)
  utility.box('#ece2bc',0,hall+1.75,.133,1.062,.483,.063)
  utility.box(iron,.378,hall+1.018,.134,.214,.063,.053)
  for(const s of sides){
    utility.box(jade,s*1.868,hall+1.112,-.041,.108,2.214,.071)
    utility.box('#577472',s*1.868,hall+.361,-.034,.214,.722,.098)
  }
  utility.pipe(red,-1.031,hall+.347,.146,.221,.638)
  utility.pipe(ink,-1.031,hall+.702,.146,.137,.068)
  utility.box(iron,-1.031,hall+.752,.146,.331,.052,.061)
  k.place(utility,'market utility wall',{x:1197.06,z:-31.31,yaw:pi},'wall')
  return (f:Frame)=>{for(const apply of fixtures)apply(f)}
}

export function wetQuarter(k:MarketKit,shops:StallKit){
  entrance(k)
  outer(k)
  k.interior(true)
  hallWalls(k)

  const update=hallInterior(k,shops)
  k.interior(false)
  return update
}


function hallWalls(k:MarketKit){
  const slab=new Module()
  slab.box('#878277',0,.819,0,39.55,2.114,12.94)
  const center={x:1214.03,z:-31.52,yaw:0}
  k.place(slab,'enclosed market podium',center,'deck',48)
  strip(k.surface,[node(1194.28,-31.52),node(1233.77,-31.52)],-6.44,6.48,
    hall-.054,k.mosaic,'market floor')
  const walls=[
    [1194.27,-37.91,1197.82,-37.91],[1201.12,-37.91,1233.86,-37.91],
    [1234.5,-37.91,1234.5,-28.87],[1234.5,-25.83,1234.5,-24.83],
    [1234.5,-24.83,1193.76,-24.83],[1193.76,-24.83,1193.76,-32.59],
    [1193.76,-36.18,1193.76,-37.91],
  ]
  for(const [i,[x1,z1,x2,z2]] of walls.entries()){
    const a=node(x1,z1),b=node(x2,z2),p=along(a,b),w=gap(a,b)
    const m=new Module()
    m.box('#d7d3b9',w*.5,hall+2.92,-.225,w,6.78,.379)
    for(let j=0;j<15;j++)m.box(j%6?'#aeaf9e':jade,w*.5,hall+.407*j,-.028,w,j%6?.024:.16,.052)
    for(let x=.084;x<w;x+=.534)m.box('#afac9e',x,hall+2.179,-.047,.017,4.352,.067)
    for(let x=.43;x<w;x+=3.95){
      m.box(white,x,hall+2.68,.108,.322,5.387,.301)
      m.box(jade,x,hall+.37,.108,.38,.771,.335)
      if(w-x>3.31){
        m.box('#9baba6',x+1.87,hall+3.93,.176,2.633,.761,.118)
        for(let j=0;j<5;j++)m.box('#597170',x+1.87,hall+3.691+j*.118,.242,2.599,.076,.06)
        m.box(light,x+1.87,hall+3.193,.307,2.711,.087,.112)
      }
    }
    // At the steepest cut the camera can see above the top wall edge.
    // Return the service ceiling away from the aisle to close the interior.
    m.box('#827e70',w*.5,hall+5.911,-4.263,w+.034,.296,8.332)
    for(let j=0;j<14;j++){
      m.box('#635e56',w*.5,hall+6.133,-.258-j*.582,w,.257,.421)
      m.box('#b4b5a9',w*.5,hall+6.258,-.413-j*.582,w,.049,.071)
    }
    m.box('#686c66',w*.5,hall+5.733,.07,w,.289,.514)
    m.box('#a29c88',w*.5,hall+5.851,.293,w,.046,.119)
    k.place(m,'white glazed tile and ventilation '+i,p,'wall',36,f=>f.indoors)
  }
  for(const [x,z,yaw] of [[1194.49,-34.34,pi],[1233.94,-27.38,0],[1199.47,-37.82,half]]){
    const m=new Module()
    for(const s of sides){
      m.box('#728285',0,hall+1.746,1.371*s,.333,3.517,.231)
      m.box(jade,0,hall+.428,1.371*s,.397,.876,.319)
      if(yaw!==0)m.box(white,-.711,hall+1.861,1.69*s,1.266,3.822,.249)
    }
    m.box('#9caba4',0,hall+3.32,0,.472,.569,3.007)
    m.box(light,.072,hall+3.008,0,.181,.068,2.37)
    k.place(m,'top landing reveals',{x,z,yaw},'wall',29,f=>f.indoors)
  }
}
