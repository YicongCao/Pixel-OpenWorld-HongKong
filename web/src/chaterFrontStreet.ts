import * as T from 'three'
import {Module,paint,seeded} from './art'
import {frontGlass} from './facade'
import type {Lot,Finishes} from './chaterFront'

const rock='#c7beb0',steel='#879798',haze='#798a91',pearl='#e4e0d3'
const jade='#4f696e',ink='#2a343a',gold='#af8a59',grey='#666869',pi=Math.PI
const leaf=new T.IcosahedronGeometry(.5,0)
const half=pi/2

// U-shaped frame with deep reveals and distinct lit rooms on the upper floors.
function frame(m:Module,f:Finishes,w:number,d:number,y:number,n:number,type:number){
  const step=2.798,h=n*step,tone=[rock,'#c9bca7','#a99885',steel,'#5f7581'][type]
  const r=seeded(n*19+type)
  m.box(f.wall,0,y+h/2,-d/2,w,h,d)
  const rows=Math.round(w/2)
  for(let i=0;i<n;i++){
    const k=y+i*step
    m.box(tone,0,k+.238,-d/2,w+.28,type===3?.204:.568,d+.262)
    if(i%4===0)m.box(ink,0,k+.575,-d/2,w+.286,.109,d+.264)
    for(let j=0;j<rows;j++)if(r()<.23){
      const x=w*((j+.5)/rows-.5)
      m.box(f.suite,x,k+1.415,0,w/rows-.137,1.558,.099)
    }
  }
  for(let i=0;i<=rows;i++)m.box(tone,(i/rows-.5)*w,y+h/2,.078,.147,h,.274)
  for(const dX of [-1,1])for(let j=0;j<5;j++)m.box(tone,w/2*dX,y+h/2,-d*(.5+j)/5,.32,h,.198)
  m.box(tone,0,y+h+.493,-d/2,w+.419,.991,d+.447)
  m.box('#959588',0,y+h+1.647,-d/2,w*.735,1.365,d*.684)
}
function letters(m:Module,text:string,x:number,y:number,z:number,w:number,h:number,ink:string){
  const map=paint(512,96,c=>{
    c.fillStyle=ink
    c.textBaseline='middle'
    c.textAlign='center'
    c.font=text==='Cartier'?'italic bold 87px "Snell Roundhand","Apple Chancery",serif':'600 71px "Times New Roman",serif'
    c.fillText(text,256,53,498)
  })
  const panel=new T.MeshLambertMaterial({map,alphaTest:.38,emissive:ink,emissiveIntensity:.57})
  m.panel(panel,x,y,z,w,h)
}
function bridge(lot:Lot,f:Finishes,u:number,v:number,d:number,a:number){
  const m=new Module()
  for(const s of [-1,1]){
    m.box(s>0?pearl:'#989a96',0,7.703+s*1.614,0,d,s>0?.394:.54,3.457)
    m.box('#585d5a',0,7.713+s*1.32,0,d,.087,3.267)
    for(let j=0;j<Math.ceil(d/1.42);j++){
      const x=d*((j+.5)/Math.ceil(d/1.42)-.5)
      m.box('#4c5960',x,7.702,s*1.537,.061,2.579,.116)
      m.box(j%3?jade:'#597078',x,7.704,s*1.513,d/Math.ceil(d/1.42)-.052,2.443,.041)
      m.box(f.suite,x,8.764,s*1.562,.861,.063,.031)
      m.box(steel,x,7.464,s*1.565,1.342,.084,.046)
    }
  }
  for(let j=1;j<d;j+=2.881)m.box(f.lamp,j-d/2,5.81,0,.203,.083,1.114)
  lot(m,'玻璃連廊',u,v,76,a)
}

// North-facing podium of Prince’s Building. Recess displays behind real
// mullions. Opaque temporary frontage at the shop under renovation.
function jewellery(lot:Lot,f:Finishes){
  const m=new Module(),glass=frontGlass('#8cbac4')
  m.box('#9a938b',0,4.207,-8.854,25.741,8.621,16.276)
  frame(m,f,23.351,16.252,8.415,18,0)
  for(const side of [-1,1]){
    m.box(pearl,12.903*side,4.428,-8.619,.42,8.83,17.24)
    for(let j=0;j<6;j++){
      m.box('#394755',13.16*side,2.284,-1.465-j*2.786,.12,3.798,2.593)
      m.box('#d8d6c7',13.136*side,5.921,-1.465-j*2.786,.258,3.112,.115)
    }
  }
  m.box('#dcdcd7',-9.799,4.453,-.373,6.265,8.852,1.179)
  for(let i=0;i<=5;i++)m.box('#aeb7b6',-9.791,.792+i*1.415,.223,6.194,.039,.043)
  for(let i=0;i<=3;i++)m.box('#b5bbbe',-12.881+i*2.048,4.432,.235,.052,8.682,.074)
  m.box('#727876',-9.788,.413,.19,6.243,.461,.238)
  for(const [x,w,stone,name] of [[-2.848,7.518,'#d1c5b0','Van Cleef & Arpels'],[7.004,11.904,'#554b3f','Cartier']] as const){
    const vca=x<0
    m.box(stone,x,4.183,-.509,w,8.451,.467)
    m.box(stone,x,3.991,.057,w,.963,.848)
    m.box(stone,x,.456,-.101,w,.465,.421)
    const n=vca?4:6
    for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5)
      m.box(ink,u,1.853,-.244,w/n-.144,3.262,.147)
      m.box(f.suite,u,2.061,-.143,w/n-.241,2.779,.065)
      m.box(stone,u-w/n/2,2.036,.017,.153,3.599,.876)
      m.box(gold,u-w/n/2,1.95,.481,.043,3.453,.061)
      m.panel(glass,u,1.995,.444,w/n-.164,3.182)
      if(i===n-2){
        for(const t of [-.108,.108])m.box(gold,u+t,1.67,.521,.049,.879,.073)
        m.box('#908579',u,.267,.364,w/n-.097,.124,.55)
      }else{
        m.box('#75634d',u,.853,.133,w/n-.488,1.042,.548)
        m.box(rock,u,1.411,.144,w/n-.356,.102,.512)
        m.add(leaf,'#f0d8b1',u,1.728,.217,.389,.552,.282)
        m.box(f.lamp,u,3.388,.152,w/n-.276,.103,.527)
      }
      if(!vca){
        m.box('#5f4c33',u,6.185,-.113,w/n-.252,3.276,.459)
        m.box(f.suite,u,5.859,.125,w/n-.438,2.619,.047)
        for(let j=0;j<4;j++)m.box('#ae966e',u-.604+j*.394,6.154,.169,.068,3.128,.126)
      }else{
        m.box('#72716a',u,6.115,-.054,w/n-.176,3.446,.47)
        for(let j=0;j<8;j++)m.box(j%2?'#afa899':'#c9c8b9',u-.736+j*.196,6.141,.231,.062,3.331,.149,0,(j%3-1)*.337)
      }
    }
    if(!vca)m.box('#3b3027',x,6.06,.29,5.344,1.022,.218)
    letters(m,name,x,vca?3.992:6.06,.487,vca?6.705:4.384,vca?.564:.838,vca?'#2f261f':'#fff9e7')
    m.box('#ac9475',x,4.438,.348,w+.03,.099,.394)
  }
  lot(m,'置地太子',27.77,14.764,107,pi)
  // West of Ice House Street, across a glazed pedestrian bridge.
  const west=new Module()
  frame(west,f,14.512,14.205,7.86,20,1)
  west.box(rock,0,4.076,-7.334,14.68,8.144,14.849)
  west.box('#4b514f',.014,2.566,.05,14.278,4.415,.678)
  for(let i=0;i<5;i++){
    const x=5.65-i*2.817
    west.box(steel,x,2.187,.393,2.663,3.535,.087)
    west.box('#cbc5af',x+1.365,2.73,.521,.151,4.622,.421)
    west.box(f.lamp,x,4.09,.423,2.535,.129,.057)
    west.panel(glass,x,2.425,.449,2.656,3.849)
  }
  letters(west,'PRADA',-2.631,4.496,.401,4.395,.576,'#ece3c3')
  lot(west,'歷山大廈',.256,14.89,105,pi)
  bridge(lot,f,11.029,23.462,7.342,0)
}

function hotel(lot:Lot,f:Finishes){
  // Blank panel buildings are avoided on both sides of the bridge.
  const m=new Module(),rear=new Module()
  frame(m,f,13.037,19.881,9.456,16,1)
  m.box('#9c8b75',0,4.937,-9.693,13.321,9.843,19.821)
  m.box('#392f2c',0,2.257,.021,13.184,4.391,.842)
  for(let j=0;j<6;j++){
    const x=-5.462+j*2.183
    m.box(j===4?f.suite:'#4a5957',x,1.93,.374,1.969,3.064,.156)
    m.box('#ae9071',x,5.989,.277,2.133,4.071,.414)
    m.box(j%3?'#576565':'#8a8e84',x,6.524,.487,1.846,3.979,.17)
    m.box('#d3c4ab',x-.955,6.674,.562,.176,4.725,.423)
    m.box(f.lamp,x,4.01,.522,1.933,.069,.165)
  }
  for(const k of [3.884,8.834,9.528])m.box('#c3b49b',0,k,.441,13.774,.228,.719)
  const fan=paint(212,144,c=>{
    c.fillStyle='#141f25'
    for(let j=-4;j<=4;j++){
      c.save();c.translate(106,123);c.rotate(j*.276)
      c.fillRect(-6,-104,12,70);c.fillRect(-1,-48,2,48);c.restore()
    }
  })
  m.panel(new T.MeshLambertMaterial({map:fan,alphaTest:.36}),-4.321,9.147,.835,1.997,1.286)
  lot(m,'香港文華東方酒店',21,-5.104,104)
  frame(rear,f,10.678,17.743,7.111,14,1)
  rear.box(rock,0,3.649,-8.918,10.896,7.341,17.886)
  for(let j=-2;j<=2;j++){
    rear.box(ink,j*2.155,3.122,.071,1.916,5.521,.245)
    rear.box(f.suite,j*2.155,1.901,.221,1.737,2.697,.065)
  }
  lot(rear,'文華東方 · 東翼',39.902,-5.317)
  bridge(lot,f,21.351,4.923,19.882,half)
}

function club(lot:Lot,f:Finishes){
  // The curved sill and stepped glass entrance of the Hong Kong Club.
  const m=new Module()
  m.box('#b3afa7',0,4.419,-8.925,14.435,8.806,16.429)
  m.box('#9a9a91',0,23.716,-10.226,14.357,29.892,14.991)
  for(let j=-8;j<=8;j++){
    const x=.821*j,y=1.623+4.283*Math.exp(-x*x*.132)
    m.box(j%2?'#43565d':'#535f62',x,y/2,-.664,.811,y,.174)
    m.box('#c4bfb3',x,3.546+y/2,-.564,.84,7.173-y,.214)
    m.box('#263835',x,y,-.366,.833,.125,.083)
    m.box('#bcb8a6',x-.385,3.605+y/2,-.438,.025,7.068-y,.035)
  }
  m.box('#403e39',0,2.262,-.34,.841,.116,.219)
  for(let j=0;j<19;j++){
    const y=9.413+j*1.545
    m.box(ink,0,y,-2.131,13.562,1.481,1.623)
    m.box('#d7d3c9',0,y+.247,-1.864,13.724,.971,1.688)
    if(j%3===0)m.box(f.suite,.861,y-.427,-1.306,4.889,.178,.155)
  }
  for(const s of [-1,1]){
    m.box('#c5c4b9',s*6.689,20.122,-7.885,1.371,40.064,15.747)
    for(let j=0;j<15;j++)m.box('#424645',s*7.383,9.881+j*1.863,-5.672,.086,.821,.491)
  }
  lot(m,'香港會所大廈',108.775,.548,119)
}

function offices(lot:Lot,f:Finishes){
  for(const [name,u,v,w,d,n,type] of [
    ['中國建設銀行大廈',125.781,1.483,14.531,17.81,20,3],
    ['友邦金融中心',144.939,1.441,18.353,17.33,23,4],
    ['長江集團中心二期',176.718,-2.538,20.651,16.568,24,3],
    ['香港大會堂 · 高座',85.328,-35.844,12.531,12.095,11,0],
    ['香港大會堂 · 低座',133.183,-35.438,37.266,17.651,4,1],
  ] as const){
    const m=new Module()
    frame(m,f,w,d,5.262,n,type)
    m.box('#999c97',0,2.608,-d/2,w,5.293,d)
    m.box(ink,0,2.53,-.108,w-.866,4.928,.421)
    for(let k=0;k<7;k++){
      const x=(k-3)*w/7.391
      m.box('#455861',x,2.5,.072,w/7.851,4.481,.185)
      m.box('#c0b9a7',x-w/15,2.497,.277,.136,5.119,.334)
      m.box(f.lamp,x,4.656,.189,w/8.54,.091,.131)
    }
    if(u===125.781){
      for(let i=0;i<6;i++)m.box(pearl,1.421+i*.964,6.735,.271,.874,5.143,.499)
    }
    if(type===4)for(const s of [-1,1]){
      m.box(jade,s*w*.37,40.534,-d*.341,w*.278,70.851,d*.662)
      for(let i=0;i<23;i++)m.box(haze,s*w*.37,8.561+i*2.871,.447,w*.281,.188,1.151)
      m.pipe(grey,s*w*.37,76.364,-d*.342,.231,6.991)
    }
    lot(m,name,u,v,122)
  }
}

export function landmark(lot:Lot,f:Finishes){
  jewellery(lot,f)
  hotel(lot,f)
  club(lot,f)
  offices(lot,f)
}
