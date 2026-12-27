import * as T from 'three'
import { Module, paint, print, seeded } from './art'
import { path2, type UV } from './hzmbLayout'
import { bar, blue, danger, edge, half, ink, ivory, lamp, night, pale, pearl, pi, placard, sides,
  sign, steel, teal, yellow, type PortKit } from './hzmbKit'

const concrete='#b9b6a8',coral='#dc7443',glass='#8cabb0',street='#565a60',rib='#405060'
const seat='#965939',gold='#f6ae38',cream='#f8efd8'
const pavement=new T.MeshLambertMaterial({color:'#bcbab1'})
const badge=(name:string)=>print(paint(262,170,c=>{
  c.fillStyle='#233348';c.fillRect(0,0,262,170)
  c.fillStyle='#ffbf28';c.fillRect(0,0,44,170)
  c.fillStyle='#edecea';c.font='bold 96px sans-serif';c.textBaseline='middle';c.textAlign='center'
  c.fillText(name,155,84,194)
}))

function shelter(k:PortKit,v:number,x0:number,x1:number,id:number){
  const roof=new Module(),frame=new Module(),s=id%2===0?-1:1
  const count=Math.ceil((x1-x0)/3.367)
  for(let i=0;i<=count;i++){
    const x=x0+(x1-x0)*i/count
    const row=v+s*.859
    frame.box(steel,x,1.777,row,.111,3.313,.129)
    frame.box(ivory,x,.438,row,.161,.541,.172)
    frame.box(gold,x,.99,row,.126,.123,.138)
    bar(frame,steel,[x,2.686,row],[x,3.294,v-s*.677],.081)
    frame.box(rib,x,3.337,v,.103,.134,3.756)
    if(i===count)continue
    const step=(x1-x0)/count,u=x+.5*step
    roof.box((i+id)%6===0?'#8da6a9':'#adc1be',u,3.371,v,step-.017,.054,3.67)
    roof.box(pale,x,3.467,v,.069,.117,3.764)
    for(const a of sides)roof.box(steel,u,3.415,v+1.826*a,step,.188,.104)
    frame.box(lamp,u,3.271,v-s*.724,step*.77,.056,.118)
    if(i%3!==0){
      const back=row-.263*s
      frame.box(steel,u,.66,back,2.17,.116,.479)
      for(let j=-1;j<=1;j++){
        frame.box(seat,u,.744,back+.151*j,2.129,.071,.126)
        frame.box('#af7753',u,.977+.13*j,back+.254*s,2.129,.114,.081)
      }
      for(const j of sides)frame.box(steel,u+.813*j,.419,back,.106,.476,.123)
    }
  }
  k.place(roof,'parallel platform cover '+id,183,'overhead')
  k.place(frame,'galvanised shelter '+id,162)
}

function spine(k:PortKit){
  const m=new Module(),floor=new Module(),rail=new Module()
  const start=-57.38,end=48.4
  for(const s of sides){
    const u=43.37+s*1.849
    m.box(steel,u,3.172,-4.494,.149,.214,end-start)
    for(let j=0;j<31;j++){
      const z=start+(end-start)*j/30
      // Keep the four lifted approaches to the hall open.
      if(Math.abs(z-1)<1.57||Math.abs(z+17.27)<1.34||Math.abs(z+34.78)<1.4||Math.abs(z-21.26)<1.579)continue
      m.pipe(edge,u,1.731,z,.132,3.127)
      m.pipe(steel,u,.495,z,.181,.684)
      m.box('#40505f',43.378,3.208,z,3.788,.138,.169)
      m.box(lamp,43.38,3.118,z,2.387,.054,.121)
    }
  }
  for(let j=0;j<38;j++){
    const z=start+(end-start)*(j+.5)/38
    m.box(j%3?'#839c9e':glass,43.368,3.281,z,3.809,.056,(end-start)/38-.011)
    m.box(edge,43.369,3.318,z,3.823,.096,.108)
  }
  floor.box(pavement,46.598,.031,-4.51,10.152,.317,105.77)
  floor.box(steel,41.56,.127,-4.51,.231,.172,105.72)
  for(let j=0;j<55;j++){
    floor.box('#8e928a',46.633,.193,-57.243+j*1.95,10.109,.017,.026)
    if(j%4===2){
      floor.box('#6e7777',42.188,.203,-57.203+j*1.95,.479,.027,.449)
      for(let t=-2;t<=2;t++)floor.box('#949e9b',42.197+.081*t,.221,-57.215+j*1.95,.034,.018,.399)
    }
  }
  for(let j=-2;j<=2;j++)floor.box('#9a998e',46.639+j*2.017,.197,-4.45,.026,.014,105.48)
  for(let j=-1;j<=1;j++)floor.box('#d6ad4c',44.046+.105*j,.204,-4.597,.059,.019,99.621)
  const destinations=[
    [-44.7,'跨境巴士','Coaches'],[-32.28,'巴士','Buses'],[-11.14,'巴士','Buses'],
    [18.71,'專線小巴','Minibuses'],[31.53,'的士','Taxis'],
  ] as const
  for(const [i,[z,cn,en]] of destinations.entries()){
    placard(m,sign(cn,en,blue),41.623,2.721,z,2.873,.729,-half,night)
    if(i===0)continue
    const r=z+3.525
    rail.box(steel,41.79,.722,r,.129,.998,.125)
    for(let q=0;q<8;q++)rail.box(edge,41.812,.726,r+.256*q,.043,.903,.031)
    for(let q=0;q<2;q++)rail.box(steel,41.828,.512+.619*q,r+.921,.058,.046,1.898)
  }
  for(const z of [-35,-17.34,.811,21.338]){
    floor.box('#fbf4e2',47.929,.216,z,5.474,.029,4.344)
    for(let i=-2;i<=2;i++)floor.box('#b9b8a9',47.367,.233,z+.782*i,6.189,.017,.037)
    for(const s of sides){
      const v=z+3.478*s
      rail.pipe(steel,47.763,.665,v,.244,.944)
      rail.pipe(yellow,47.763,.971,v,.25,.061)
      rail.pipe(steel,46.228,.665,v,.244,.944)
      rail.pipe(yellow,46.228,.971,v,.25,.061)
    }
  }
  k.place(floor,'arrival paving and tactile spine',196,'never')
  k.place(m,'arrival gallery and suspended signs',234)
  k.place(rail,'channel rails and bollards',76)
}

// The A21 bay itself belongs to the route renderer. Next to it, the E and
// W markers and route poles refer only to the neighbouring LWB bays.
function parallel(k:PortKit){
  const m=new Module(),bed=new Module(),way=new Module()
  const rows=[
    [-10.872,-29.6,22.59],[-22.831,-32.14,24.22],
    [-37.856,-30.827,25.213],[-48.21,-29.933,27.622],
    [24.809,-27.359,23.965],[37.731,-32.227,24.621],[48.031,-29.731,22.326],
  ]
  for(const [i,[v,a,b]] of rows.entries()){
    shelter(k,v,a,b,i)
    const x=(a+b)*.5,w=b-a+1.072
    m.box(concrete,x,.051,v,w,.26,3.857)
    m.box(i%2?'#c7c3b9':'#cbbfac',x,.186,v,w,.036,3.623)
    for(let j=0;j<w-.24;j+=2.183)m.box('#939485',x-w*.5+j,.209,v,.027,.018,3.381)
    for(const s of sides)m.box(edge,x,.159,v+s*1.844,w,.123,.189)
    for(const s of sides)m.box(gold,x,.212,v+s*1.526,w,.019,.089)
  }
  for(const [i,v] of [-16.808,-43.087,30.146,42.936].entries()){
    const a=i===1?-30.336:-30.776,b=i===1?22.657:20.616
    const r=i===3?3.117:4.195
    const line:UV[]=[[a,v-r],[b,v-r]]
    for(let j=1;j<=14;j++)line.push([b+r*Math.sin(j*pi/14),v-r*Math.cos(j*pi/14)])
    line.push([a,v+r])
    const q=path2(line)
    for(let j=0;j<q.total;j+=.91){
      const p=q.at(j)
      m.box(street,p.x,-.098,p.z,1.73,.162,5.132,0,p.yaw)
      if(j>1&&j<q.total-1)for(const s of sides){
        m.box('#dedcc6',p.x+Math.sin(p.yaw)*s*2.05,.006,p.z+Math.cos(p.yaw)*s*2.05,1.028,.023,.079,0,p.yaw)
      }
    }
    const mid=(a+b)*.5
    const width=i===3?.861:2.26
    m.box('#77776d',mid,.049,v,b-a,.252,width)
    bed.box('#6e874d',mid,.186,v,b-a-.359,.261,width-.183)
    for(let j=0;j<7;j++){
      const u=a+2.453+j*7.121
      bed.box('#84985c',u,.348,v,.678,.161,width*.73)
    }
    if(i<2){
      const letters=i===0?['E','W']:['A','B']
      for(const [j,t] of letters.entries()){
        const x=b-3.65+2.132*j
        const panel=sign(t,'','#383e43','#ffce37',124)
        placard(way,panel,x,1.736,v,1.694,2.174,0,night,true)
        way.box(ink,x,.658,v,.139,.729,.163)
      }
    }
  }
  // Bilingual destination flags use the route family colour. No headway
  // is shown on a prop, and none of these signs creates a boarding node.
  for(const [i,[x,z,line,cn]] of ([
    [-22.717,-10.413,'A41','沙田'],[-14.121,-10.416,'A46','火炭'],[2.96,-10.416,'A32','葵涌'],
    [11.51,-10.419,'A31','荃灣'],[-2.61,-23.2,'A37','朗屏'],[6.006,-23.21,'A36','元朗'],
  ] as const).entries()){
    const v=z+(i<4?-1.431:1.533)
    way.box(steel,x,1.738,v,.063,3.33,.082)
    way.box(coral,x,2.514,v,.822,1.122,.174)
    placard(way,badge(line),x,2.697,v+.023,.878,.61,0,danger,true)
    placard(way,sign(cn,'',pearl,ink,214),x,2.193,v+.035,.788,.349,0,steel,true)
    way.box('#f3f1e6',x,1.474,v,.529,.827,.068)
    for(let j=0;j<4;j++)way.box(i%2?blue:coral,x,1.326+j*.103,v+.037,.438,.044,.023)
  }
  k.place(m,'parallel waiting islands',302)
  k.place(bed,'loop garden strips',219)
  k.place(way,'parallel bus flags',108)
}

function covered(k:PortKit){
  // Four interrupted rows reach the set-back walk under the raised road.
  // End the low covers before the bend of the A21.
  for(const [j,[v,w,h]] of [[-10.422,14.841,3.491],[-23.012,15.56,3.46],
    [25.681,18.536,3.369],[37.212,15.541,3.372]].entries()){
    const m=new Module(),z=v
    const x=42.421-w
    for(let i=0;i<=5;i++){
      const u=x+i*w/5
      for(const s of sides)m.box(steel,u,h*.485,z+1.272*s,.116,h,.117)
      m.box(edge,u,h+.135,z,.112,.121,3.70)
      if(i>0)m.box(i%2?'#859da4':'#a0b2b1',u-w*.1,h,z,w*.2,.149,3.526)
    }
    const letters=[['巴士','Buses'],['巴士','Buses'],['的士','Taxis'],['的士','Taxis']][j]
    placard(m,sign(letters[0],letters[1],blue),x+3.34,h-.516,z+(j>1?-1:1)*1.493,3.08,.737,0,ink,true)
    m.box(pavement,x+w*.5,.103,z,w,.196,3.144)
    for(let i=0;i<w;i+=2.106)m.box(steel,x+i,.202,z,.046,.009,3.043)
    k.place(m,'covered link '+j,146)
  }
}

const bulb=new T.SphereGeometry(.5,7,4)
const foliage=new T.SphereGeometry(.5,5,4)
function details(k:PortKit){
  const m=new Module(),bed=new Module(),r=seeded(664)
  for(const [i,[x,z]] of ([
    [-27.628,-8.264],[-13.444,-8.232],[1.341,-8.274],[17.456,-8.224],
    [27.918,-8.249],[23.416,22.36],[10.159,23.111],[-3.244,21.483],
    [-22.149,20.968],[-29.079,-32.137],[6.94,-33.417],[42.021,37.238],
  ] as const).entries()){
    const turn=i%2?1:-1
    m.pipe(steel,x,3.607,z,.121,7.388)
    m.pipe(edge,x,.49,z,.219,1.084)
    m.pipe(night,x,.911,z,.224,.234)
    m.box(ivory,x,7.21,z+turn*.591,.079,.083,1.244,-turn*.131)
    m.box(steel,x,7.334,z+turn*1.422,.361,.136,.94)
    m.add(bulb,lamp,x,7.256,z+turn*1.416,.338,.107,.78)
    if(i%3===0){
      m.box(ink,x+.407,3.764,z,.447,.683,.17)
      m.box(blue,x+.407,3.796,z,.483,.421,.191)
      m.box(cream,x+.41,3.94,z+.118,.321,.077,.043)
      m.box(cream,x+.312,3.747,z+.119,.084,.25,.041)
      m.box(cream,x+.493,3.73,z+.119,.091,.189,.041)
    }
  }
  // Independent shrubs and low retaining edges soften the spaces between
  // the turning aprons. The boarding walk itself remains unobstructed.
  for(const [q,[x,z,w,d]] of ([[-14.323,-31.553,36.491,3.617],[14.918,-31.252,18.371,3.906],
    [24.644,21.871,11.937,1.576],[24.146,-8.112,12.14,.774],[4.841,-8.392,13.165,.521],
    [-15.041,-8.397,20.871,.611],[-20.921,19.241,22.53,2.766],[1.053,20.984,16.535,1.945]] as const).entries()){
    bed.box('#aaa89e',x,.073,z,w,.416,d)
    bed.box('#77705a',x,.296,z,w-.137,.044,d-.158)
    const n=Math.max(2,Math.floor(w/1.051))
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*w/n
      const h=.396+r()*.426
      bed.add(foliage,['#778e40','#62794b','#56854b','#71974e'][(j+q)%4],
        u,.422,z,1.327,h,d*.87,.016,r()*.18)
      if(q===3||q===6){
        for(let l=0;l<4;l++)bed.add(bulb,l%2?'#ca426e':'#e5696c',
          u+r()*.66-.313,.479+h*.41,z+r()*.466-.217,.192,.126,.182)
      }
    }
  }
  k.place(m,'lamps and boarding information',164)
  k.place(bed,'low hedges',99)
}

function furniture(k:PortKit){
  const bench=new Module(),signs=new Module(),bins=new Module()
  for(const [j,v] of [-30.243,-22.724,-5.482,6.617,15.481,27.331].entries()){
    const u=48.392
    bench.box('#a08560',u,.624,v,.633,.159,2.241)
    bench.box('#777b7c',u+.243,.849,v,.168,.562,2.292,.015)
    for(let i=-3;i<=3;i++)bench.box('#d89c51',u,.719,v+i*.312,.579,.043,.291)
    for(const s of sides)bench.box(edge,u,.433,v+.854*s,.415,.493,.083)
    if(j%2)continue
    const z=v+1.873
    bins.pipe(steel,u,.737,z,.756,1.044)
    bins.pipe(ink,u,1.194,z,.784,.206)
    bins.pipe('#bcbcb1',u,1.367,z,.744,.214)
    bins.pipe(gold,u,1.344,z,.762,.059)
    bins.box('#151823',u-.367,1.18,z,.05,.139,.372)
  }
  for(const [i,[x,z,cn,en]] of ([
    [45.944,-28.395,'巴士','Buses'],[46.416,-7.611,'香港口岸','Hong Kong Port'],
    [45.987,13.448,'的士','Taxis'],[26.181,-8.377,'入境大堂','Arrivals'],
  ] as const).entries()){
    signs.box('#203546',x,1.595,z,.482,2.897,1.537)
    signs.box('#17324b',x-.211,1.491,z,.173,2.576,1.372)
    signs.box(teal,x-.286,1.236,z,.086,1.816,1.241)
    placard(signs,sign(cn,en,teal,pearl,246),x-.322,2.615,z,1.181,.627,-half,night)
    for(let j=0;j<4;j++)signs.box(j%2?yellow:pearl,x-.361,.852+.236*j,z-.094,.021,.046,.72-.058*j)
    signs.box(lamp,x-.366,2.988,z,.057,.054,1.282)
    signs.box(i%2?'#689e89':coral,x+.196,2.367,z,.111,.219,1.564)
  }
  k.place(bench,'public seats',124)
  k.place(signs,'wayfinding totems',98)
  k.place(bins,'litter baskets',72)
}

export function interchange(k:PortKit){
  spine(k)
  parallel(k)
  covered(k)
  details(k)
  furniture(k)
  islandMarkings(k)
}

// The compressed return widens into a teardrop between the two directions.
// Keep this treatment below the kerb and the stop footprint entirely clear.
function islandMarkings(k:PortKit){
  const m=new Module()
  const outline:UV[]=[[-23.121,2.684],[26.98,2.684],[28.922,3.029],[30.589,4.107],
    [31.784,6.126],[32.057,8.095],[31.715,9.728],[30.677,11.355],[28.835,12.423],
    [26.936,12.8],[22.549,12.666],[17.867,12.102],[11.297,10.546],
    [5.373,9.223],[-4.204,6.506],[-9.431,5.004],[-17.197,3.156],[-23.121,2.684]]
  const g=new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z))))
  g.rotateX(-half)
  m.add(g,'#8c9288',0,.024,0,1,1,1)
  for(let i=1;i<outline.length;i++){
    const [x,z]=outline[i-1],[u,v]=outline[i]
    bar(m,'#c6bca9',[x,.045,z],[u,.045,v],.218,.132)
    bar(m,'#eee8ce',[x,.113,z],[u,.113,v],.129,.018)
  }
  for(let j=-10;j<=15;j++){
    const x=j*1.879
    const edge1=outline.slice(9).findIndex(([u])=>u<x)
    if(edge1<1)continue
    const [a,b]=outline[8+edge1],[c,d]=outline[9+edge1]
    const z=b+(d-b)*(x-a)/(c-a)
    if(z<3.088)continue
    m.box('#898e81',x,.032,(z+2.68)*.5,.028,.017,z-3.018)
    if(j<3){
      bar(m,'#c6c4a9',[x+.154,.047,2.873],[x-(z-2.788)*.214,.047,z-.311],.158,.016)
    }
  }
  const p=path2([[4.936,4.911],[9.98,5.529],[17.336,6.452],[22.1,7.084],[27.258,7.393]])
  for(let i=0;i<43;i++){
    const q=p.at(p.total*i/42),w=Math.min(4.851,.123+i*.216,.354+(42-i)*.399)
    m.box('#748558',q.x,.048,q.z,.663,.046,w,0,q.yaw)
    if(i%2)m.box(i%4===1?'#8b984e':'#698051',q.x,.084,q.z,.487,.038,.815*w,0,q.yaw)
    if(i%4===1)m.box('#e4a342',q.x,.132,q.z-w*.5-.282,.214,.032,.127)
  }
  // Utility covers and the modular paving under the passenger hall.
  for(let j=0;j<16;j++){
    const v=-27.512+j*3.453
    m.box('#938f82',35.242,-.117,v,12.513,.031,.042)
    if(j%3===2){
      m.box('#686e70',39.678,-.094,v+.282,.836,.063,.661)
      for(let i=-2;i<=2;i++)m.box('#4c5559',39.682+i*.144,-.053,v+.281,.068,.036,.543)
    }
  }
  for(const z of [-59.436,52.845]){
    for(let j=-6;j<=6;j++){
      m.box('#a09e92',j*5.874,-.122,z,.042,.036,6.286)
      if(j%2===0)m.box('#dfd6b3',j*5.874,-.097,z,3.43,.022,.092)
    }
  }
  k.place(m,'painted splitter and service joints',155,'never')
}
