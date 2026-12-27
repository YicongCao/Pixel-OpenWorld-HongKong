import {lines} from './transit'
import { resortVerges } from './resortVerges'
import { inspiration } from './resortLake'
import * as T from 'three'
import { type Art, Module, paint, print } from './art'
import { type ResortNode, atDis, disAxis, fountainWalk, gardenWalk, hubWalk, stationWalk, westWalk } from './resortLayout'
import { type Kit, type Frame, bar, bead, bench, brass, chalk, g, iron, jade, lantern, leaf, mint,
  nameplate, navy, palm, pi, planter, resortKit, rose, side, stone, tree } from './resortKit'
import { actor } from './actor'
import { stream } from './islandLife'
import { gap } from './road'

const trim='#b8d3bc',dark='#25393f'
const fascia=(m:Module,face:T.Material,u:number,y:number,v:number,w:number,h:number)=>{
  m.box(jade,u,y,v,.184,h+.128,w+.126)
  m.panel(face,u+.099,y,v,w,h,0,pi/2)
}

function entrance(k:Kit){
  const m=new Module(),roof=new Module(),glass=new T.MeshPhongMaterial({
    color:'#95dfca',transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false})
  glass.forceSinglePass=true
  // The station is on the west side of the promenade. Only the public
  // threshold, ticket equipment and the roof above the tracks are visible.
  m.box(iron,-16.85,2.014,25,8.71,4.16,39.11)
  m.box('#9a927b',-9.812,1.972,28.629,5.74,3.872,31.635)
  m.box(iron,-10.166,1.982,17.862,3.276,3.861,22.843)
  m.box(stone,-11.598,.012,24,15,.366,39.45)
  m.box(trim,-7.96,3.494,17.144,1.289,.393,22.184)
  const instruction=nameplate('出　口','Exit',jade)
  const ticket=nameplate('車　票','Tickets',navy)
  for(let i=0;i<18;i++) {
    const v=6.801+i*1.049
    if(i<7) {
      m.box('#aba99e',-6.273,.762,v,1.524,1.081,.254)
      m.box('#5e7780',-6.289,1.332,v,1.446,.132,.287)
      m.box('#ce4457',-6.203,.911,v+.391,.174,.588,.596)
      m.box('#354352',-5.831,1.422,v,.446,.078,.258)
      m.box(i<4?'!#71e8b0':'!#f26a53',-5.59,1.334,v,.039,.086,.152)
      if(i===2)fascia(m,instruction,-5.778,2.848,v,2.411,.476)
    }else if(i<11){
      m.box('#698895',-6.517,1.263,v,.817,2.084,.936)
      m.box('#dcd8b9',-6.044,.748,v,.159,1.067,.885)
      m.box(iron,-6.038,1.586,v,.174,.698,.791)
      m.box('!#bcdabe',-5.934,1.626,v,.054,.453,.63)
      m.box('#c98e37',-5.878,1.123,v,.279,.119,.529)
      if(i===8)fascia(m,ticket,-5.778,2.848,v,1.98,.476)
    }else {
      m.box('#254654',-6.849,1.906,v,.233,2.845,.986)
      for(const d of side)m.box(jade,-6.68,1.986,v+d*.47,.131,3.749,.095)
      m.box(trim,-6.641,.923,v,.231,1.406,.987)
      m.box(trim,-6.62,2.871,v,.196,.063,1.011)
    }
  }

  // Bolted cantilever under translucent panes. The lamp troughs emerge from
  // the soffit at the eave, independently of the high steel roof.
  for(let i=0;i<=20;i++){
    const v=5.47+1.13*i
    m.box(trim,-5.316,4.042,v,5.734,.168,.097)
    m.box(jade,-5.451,3.906,v,5.53,.078,.079)
    m.box(k.lamps,-3.481,3.834,v,1.189,.064,.134)
    if(i<20)m.box(glass,-5.318,4.113,v+.565,5.498,.044,1.094)
  }
  for(const d of side){
    m.box(trim,-2.725,4.113+d*.107,16.701,.216,.136,22.851)
    m.box(jade,-2.63,4.122+d*.039,16.701,.072,.036,22.884)
  }
  for(const v of [5.72,13.746,18.13,27.948]){
    m.pipe(jade,-5.422,2.138,v,.257,3.941)
    m.pipe(dark,-5.422,.641,v,.42,.931)
    bar(m,jade,[-5.422,3.087,v],[-4.453,3.914,v],.117)
    m.pipe(trim,-5.422,1.092,v,.446,.095)
  }
  const station=nameplate('迪士尼站','Disneyland Resort Station',jade)
  fascia(m,station,-2.879,4.852,11.698,6.895,1.173)
  fascia(m,print(paint(136,136,c=>{
    c.fillStyle=navy;c.fillRect(0,0,136,136)
    c.fillStyle=chalk;c.font='bold 102px sans-serif';c.fillText('A',32,107)
  })),-2.857,4.852,7.498,1.163,1.173)

  // Grey-green ribs over the fanlights and paired edge lamps above the gates.
  for(let j=0;j<22;j++){
    const v=5.193+j*1.033
    m.box(j%3?'#547679':'#41686b',-6.946,5.659,v,.138,2.993,1.024)
    m.box(jade,-6.845,5.678,v+.483,.118,3.027,.092)
    m.box(trim,-6.763,6.361,v,.082,.083,.997)
    bar(m,jade,[-6.786,5.677,v-.506],[-6.786,6.301,v+.507],.069)
  }
  for(const v of [5.719,9.476,13.772,18.191,22.446,27.91]){
    bar(m,jade,[-6.427,4.144,v],[-2.901,7.534,v],.097)
    bar(m,brass,[-6.296,5.684,v],[-2.911,7.493,v],.067)
    m.box(jade,-3.013,4.104,v,.367,.221,.284)
    m.box(k.lamps,-2.626,4.037,v,.207,.173,.482)
  }
  for(let i=0;i<7;i++){
    const v=6.801+i*1.049
    m.box(iron,-5.486,1.127,v,.063,.266,.196)
    m.box(i<4?'!#94e8a6':'!#ed714b',-5.451,1.129,v,.046,.167,.127)
    m.box(stone,-5.485,.593,v,.064,.584,.099)
  }
  m.box(brass,-2.799,5.501,11.061,.073,.071,8.632)
  m.box(brass,-2.793,4.204,11.061,.074,.064,8.632)

  // Station roof in three arcs approximated by chord segments. The paired
  // members share true endpoints even across the change of pitch.
  const profile=Array.from({length:9},(_,j)=>[-2.743-j*2.842,8.148-Math.pow(j/8,2)*4.56])
  for(let j=1;j<profile.length;j++){
    const [a,y]=profile[j-1],[b,h]=profile[j]
    bar(roof,'#537468',[a,y,24.346],[b,h,24.346],41.177,.137)
    bar(roof,trim,[a,y-.151,24.346],[b,h-.151,24.346],40.981,.09)
    for(let i=0;i<=8;i++){
      const v=4.128+i*5.064,top=y-.229
      bar(roof,jade,[a,top,v],[b,h-.229,v],.153)
      bar(roof,jade,[a,top-.553,v],[b,h-.798,v],.096)
      bar(roof,jade,[a,top-.554,v],[(a+b)/2,(y+h)/2-.26,v],.076)
      bar(roof,jade,[(a+b)/2,(y+h)/2-.26,v],[b,h-.798,v],.076)
      if(j===2||j===6) {
        roof.pipe(jade,b,(h-.702)/2,v,.284,h-.513)
        for(const d of side)bar(roof,jade,[b,h-2.137,v],[b,h-.786,v+1.148*d],.113)
      }
      if(j===1&&i<8){
        roof.box(mint,a,top+.132,v+2.533,.191,.397,5.087)
        roof.box('#31574e',a,top-.54,v+2.533,.152,.116,5.086)
        for(let t=0;t<6;t++)bar(roof,jade,[a,top-.53*(t%2),v+t*.844],
          [a,top-.53*(1-t%2),v+(t+1)*.844],.076)
      }
    }
  }
  const clear=(f:Frame)=>(f.u> -.738&&(f.yaw> -.225||f.u>2.447))||(f.u> -6&&f.v>4.192)
  k.place(m,'A · exit and ticket office',disAxis,disAxis.yaw,clear)
  k.place(roof,'A · steel canopy',disAxis,disAxis.yaw,clear)
}

function stripedBorder(m:Module,u:number,v:number,width:number,height=.232) {
  for(const d of side)m.box(stone,u,height,v+d*.235,width,.017,.221)
  m.box('#d4b698',u,height,v,width,.018,.248)
  const n=Math.floor(width/.798)
  for(let j=0;j<n;j++)m.box(j%2?'#6a6460':'#7f8f85',u-width/2+.21+.798*j,height+.007,v,.387,.019,.241)
}

function gazebo(k:Kit) {
  const m=new Module()
  m.pipe('#dfceb4',0,.162,0,10.41,.414)
  m.pipe('#b7866b',0,.363,0,9.21,.056)
  m.pipe('#c7d0bc',0,.398,0,8.057,.025)
  m.pipe('#7d654d',0,.691,0,2.32,.631)
  m.pipe(jade,0,1.019,0,2.125,.19)
  for(const d of side)bench(m,0,d*1.463,d)
  for(let j=0;j<8;j++){
    const a=j*pi/4,x=Math.sin(a),z=Math.cos(a),b=a+pi/4
    m.pipe(jade,4*x,2.24,4*z,.169,3.722)
    m.pipe(stone,4*x,.67,4*z,.326,.581)
    m.pipe(brass,4*x,3.536,4*z,.328,.098)
    bar(m,mint,[4*x,4,4*z],[4*Math.sin(b),4,4*Math.cos(b)],.263,.274)
    bar(m,jade,[4*x,3.023,4*z],[x*3.048+Math.sin(b),3.914,z*3.048+Math.cos(b)],.087)
    bar(m,brass,[4.71*x,4.188,4.71*z],[0,5.877,0],.086)
    for(let i=0;i<9;i++){
      const t=i/9
      m.add(bead,k.lamps,(x*(1-t)+Math.sin(b)*t)*4.716,4.204,
        (z*(1-t)+Math.cos(b)*t)*4.716,.082,.089,.082)
    }
    m.add(leaf,j%2?'#d66a4b':'#71904f',x,1.21,z,.519,.481,.59)
  }
  m.add(new T.ConeGeometry(4.8,1.736,8),copper,0,5.014,0,1,1,1)
  m.pipe(stone,0,5.906,0,2.021,.896)
  m.add(new T.ConeGeometry(1.23,.603,8),jade,0,6.65,0,1,1,1)
  m.pipe(brass,0,7.139,0,.077,.662)
  tree(k,m,0,0,2.067)
  k.place(m,'promenade pavilion',atDis(46,-11.1))
}

const copper='#926f50'
function gardens(k:Kit) {
  const m=new Module()
  k.deck(m,51.1,0,114.3,33.8,.212)
  k.deck(m,-19.571,-.26,27.101,25.772,.209)
  k.deck(m,1.373,22.394,11.241,24.584,.214)
  for(const d of side)stripedBorder(m,48.3,d*6.315,103.64)
  for(const v of [4.977,18.342,25.378])stripedBorder(m,.352,v,9.65,.222)
  // Successive tangent arcs draw a continuous green wave through the brick.
  for(let j=-5;j<87;j++){
    const band=(x:number)=>[x,g+.002,2.87*Math.sin(x*.147)]
    bar(m,'#9bb6a2',band(j),band(j+1),.823,.009)
  }
  for(const [u,v,r] of [[0,11.4,4.398],[0,11.4,6.036],[90.36,0,9.424],[90.36,0,12.511]]){
    m.add(new T.RingGeometry(r-.226,r+.226,56),'#9eb8a2',u,.228,v,1,1,1,-pi/2)
  }
  // The paved junction sits in a planted reserve. A second low surface
  // fills the triangular cuts between the angled decks and the station.
  m.box('#7ea153',-2,-.336,11,251,.593,209)
  m.box('#59864b',-71,-.411,17,189,.654,209)
  const sideTrees=new Module()
  for(let j=0;j<8;j++){
    const u=-24.578+j*4.334
    if(j<7)tree(k,sideTrees,u,-23.69-(j%2)*2.605,5.246+k.random()*4.124)
    planter(k,m,u,-11.469,4.242)
    if(j%2===0)palm(sideTrees,u,-14.369,7.42+k.random()*1.33)
    if(j%3===0)lantern(k,m,u,-8.257)
  }
  for(let j=0;j<5;j++)tree(k,m,111.651,j*8.017-17.3,6.1+k.random()*2.751)
  k.place(m,'red brick promenade')
  k.place(sideTrees,'bus entrance trees',disAxis,disAxis.yaw,f=>f.v> -11||f.u< -46||f.u> -17)
  for(const d of side)for(let j=0;j<6;j++){
    const u=14.991+16.188*j,b=new Module(),open=d<0&&j===2
    if(!open){
      if(j<4) {
        bench(b,0,9.676*d,-d)
        lantern(k,b,3.631,8.893*d)
        b.pipe(jade,1.912,.677,9.522*d,.518,1.022)
        b.pipe('#648773',1.912,1.203,9.522*d,.56,.119)
      }
      palm(b,-5.767,12.613*d,7.229+j%3)
      tree(k,b,4.037,14.187*d,4.53+k.random()*1.81)
      if(j<5)planter(k,b,-3.811,10.632*d,3.749)
    }
    const x=atDis(u,0)
    const wall=new Module()
    wall.box('#33583b',0,1.646,17.468*d,16.236,3.681,2.012)
    for(let i=0;i<13;i++)wall.add(leaf,i%3?'#46713e':'#606f39',i*1.298-7.885,3.221,
      17.114*d,2.584,1.734,1.798,.351,k.random())
    for(let i=0;i<3;i++)tree(k,wall,i*5.191-3.722,(22+k.random()*4)*d,k.random()*4+6)
    k.place(wall,'garden buffer',x,disAxis.yaw,f=>d<0||f.v>14||f.u<0)
    if(!open)k.place(b,'palms and benches',x,disAxis.yaw,
      f=>d<0||f.v>15||Math.abs(f.u-u)>27)
  }
  gazebo(k)
}

function fountain(k:Kit) {
  const m=new Module(),glow='#c6e3da'
  for(const [w,y,h,c] of [[14.881,.416,.604,'#b68863'],[15,.774,.144,stone],
    [14.463,.816,.122,jade],[14.215,.89,.042,'#578f93'],[4.627,1.013,.381,'#937959']] as const){
    m.add(new T.CylinderGeometry(w/2,w/2,h,48),c,0,y,0,1,1,1)
  }
  for(let i=0;i<16;i++){
    const a=i*pi/8,x=6.046*Math.sin(a),z=6.046*Math.cos(a)
    m.pipe(brass,x,.941,z,.225,.189)
    m.add(bead,k.lamps,5.651*Math.sin(a),.914,5.651*Math.cos(a),.294,.074,.294)
    // Kinetic jets follow a ballistic arc to the central catch basin.
    const n=(t:number)=>[x*(1-.832*t),1.024+8.312*t-8.312*t*t,z*(1-.832*t)]
    for(let j=0;j<12;j++)bar(m,j%2?glow:'#92c9cd',n(j/12),n((j+1)/12),.061)
  }
  const border=new Module()
  // Low planting beds finish the public square without placing a wall
  // between the walking lane and the jets in a reverse shot.
  for(let i=0;i<31;i++){
    const a=(i-15)*pi/39,u=90.36+14.914*Math.cos(a),v=14.914*Math.sin(a)
    border.box(stone,u,.374,v,.925,.321,1.252,0,-a)
    for(let j=-1;j<=1;j++){
      const b=a+.026*j,x=90.36+14.911*Math.cos(b),z=14.911*Math.sin(b)
      border.add(leaf,i%3?'#709744':'#466d42',x,.666,z,.945,.642,.858,.61,j)
      border.add(leaf,['#ea9050','#d35567','#f4d982'][i%3],x,.952,z,.321,.218,.331)
    }
  }
  for(const s of side){
    bench(border,88.23,14.117*s,-s)
    planter(k,border,81.68,14.428*s,5.182)
    for(let j=0;j<4;j++){
      const x=103.562-j*3.17
      border.add(leaf,'#578342',x,1.617,s*17.051,5.073,3.391,3.279,.218,j)
    }
  }
  k.place(border,'fountain garden')
  const sprays=new Module(),random=k.random
  for(let i=0;i<89;i++){
    const a=2.4*i,l=1.5+random()*2.121,r=.188+random()*.791
    sprays.add(leaf,i%3?glow:'#7ec4c7',Math.cos(a)*r,1.579+l/2,Math.sin(a)*r,.102,l,.099)
    sprays.add(leaf,glow,1.41*Math.cos(a),2.239+l,1.41*Math.sin(a),.104,.197,.089)
  }
  const group=k.place(m,'public fountain',atDis(90.36,0))
  const spray=sprays.finish(group,'rising jets')
  k.animate(f=>{
    if(group.visible){
      const on=f.hour>7&&f.hour<22
      spray.visible=on
      spray.scale.y=.947+.128*Math.sin(f.time*2.042)
      spray.rotation.y=f.time*.149
    }
    return 0
  })
}

function busShelter(k:Kit,v:number,title:string,en:string) {
  const m=new Module(),cover=new Module(),far=new Module(),taxi=title==='的士'
  const q=atDis(-69.5,v),w=title==='穿梭巴士'?27:53.34
  const platform=title==='穿梭巴士'?atDis(-55.8,v):q
  const sign=nameplate(title,en,rose)
  k.deck(m,0,0,w+4.8,8.553)
  for(const s of side){
    m.box('#bca580',0,.128,4.274*s,w+4.8,.189,.148)
    m.box('#e6ce79',0,.223,3.879*s,w+4.801,.012,.294)
    for(let j=0;j<2;j++)m.box('#a68c57',0,.232,(3.787+.126*j)*s,w+4.798,.008,.045)
    const slope=.181*s
    cover.box(mint,0,5.433,2.126*s,w+.511,.137,4.347,slope)
    cover.box('#dddbc6',0,5.31,2.126*s,w+.493,.101,4.336,slope)
    cover.box(jade,0,4.957,4.199*s,w+.691,.179,.181)
    cover.box(jade,0,4.583,3.325*s,w+.14,.208,.16)
    for(let j=-Math.floor(w/2);j<=w/2;j++){
      cover.box('#789682',j,5.516,2.126*s,.061,.034,4.342,slope)
      bar(cover,jade,[j,4.651,s*3.35],[j+.677,5.104,s*3.35],.071)
    }
    const n=Math.round(w/5.382)
    for(let j=0;j<=n;j++){
      const u=(j/n-.5)*w,row=s>0?far:m
      row.pipe(jade,u,2.48,3.323*s,.197,4.542)
      row.pipe('#143d36',u,.76,3.323*s,.336,1.008)
      row.pipe(stone,u,.34,3.323*s,.47,.246)
      row.pipe(brass,u,1.32,3.323*s,.343,.079)
      row.pipe(jade,u,4.186,3.323*s,.37,.421)
      bar(row,jade,[u,3.675,3.32*s],[u,4.568,2.416*s],.106)
      bar(cover,jade,[u,4.502,3.35*s],[u,4.502,0],.117,.183)
      bar(cover,jade,[u,4.52,3.35*s],[u,5.48,0],.117)
      bar(cover,jade,[u,4.52,0],[u,5.063,1.738*s],.103)
      if(s>0){
        m.pipe(jade,u,4.116,0,.041,.731)
        m.add(bead,k.lamps,u,3.783,0,.425,.489,.425)
      }
      if(j===n||v===0&&s<0&&(j===5||j===6)||v===-24.68&&s>0&&(j===4||j===5))continue
      const x=u+w/n*.5
      if((j+Number(s===1))%3===0)bench(row,x,2.961*s,-s)
      else {
        row.box(jade,x,1.177,s*2.859,4.291,.086,.08)
        row.box(jade,x,.429,s*2.859,4.291,.068,.068)
        for(let a=-9;a<=9;a++)row.box(jade,x+a*.231,.834,s*2.859,.043,.732,.04)
        for(const t of side)row.pipe(jade,x+t*2.098,.732,s*2.859,.084,1.077)
      }
    }
  }
  for(const v of [-1.45,1.45]){
    fascia(m,sign,w/2+.09,3.849,v,2.627,.745)
    for(const s of side)m.pipe(brass,w/2,4.282,v+s*1.1,.039,.476)
  }
  for(const s of side){
    m.box('#94836c',0,.224,.167*s,w+4,.007,.036)
    m.box('#aea185',0,.224,.27*s,w+4,.007,.031)
  }
  if(!taxi){
    const info=print(paint(244,252,c=>{
      c.fillStyle=rose;c.fillRect(0,0,244,252)
      c.fillStyle=chalk;c.font='bold 68px sans-serif'
      c.fillText(v===0?'R8':'巴士',35,74)
      c.fillRect(8,92,228,145);c.fillStyle=navy
      for(let j=0;j<9;j++)c.fillRect(21,102+j*14,151+(j%3)*17,5)
      c.fillStyle=rose;c.fillRect(183,95,7,137)
    }))
    for(let j=0;j<(v===0?1:2);j++){
      const x=v===0?9.564:w/2-6.434-j*9.027
      m.pipe(jade,x,1.756,-2.567,.101,3.222)
      m.panel(info,x+.054,2.49,-2.493,1.33,1.48)
      m.box(brass,x+.052,3.281,-2.547,1.425,.071,.127)
    }
  }
  // Truss and front sign remain visible in cutaway, even from the side.
  m.panel(sign,w/2-4.216,4.011,-3.21,3.215,.849)
  m.box(rose,w/2-4.216,4.011,-3.311,3.362,.94,.114)
  k.place(m,en,platform)
  k.place(cover,en+' roof',platform,disAxis.yaw,f=>Math.abs(f.v-v)>11.55||f.u> -33)
  k.place(far,en+' rail',platform,disAxis.yaw,f=>Math.abs(f.v-v)>5.053)
}

function coach(k:Kit,u:number,v:number,destination:T.Material,double:boolean) {
  const m=new Module(),top=double?4.316:3.183,body=double?'#bb9b64':'#558c87'
  m.box(iron,0,.587,0,11.588,.638,2.154)
  m.box(body,0,top/2+.294,0,11.918,top-.623,2.426)
  m.box(chalk,0,top-.069,0,11.867,.173,2.498)
  m.box(iron,-.3,top+.153,0,4.116,.266,1.852)
  m.box('#9aabad',-.3,top+.305,0,4.04,.081,1.676)
  for(const s of side){
    const z=1.222*s
    m.box('#924134',0,.967,z,11.91,.233,.09)
    m.box(chalk,0,1.145,z,11.931,.093,.096)
    for(const x of [-4.727,-3.219,3.948]){
      m.pipe('#292a31',x,.56,z,.991,.248,pi/2)
      m.pipe('#939699',x,.56,z+.139*s,.653,.088,pi/2)
      m.pipe(iron,x,.56,z+.188*s,.255,.074,pi/2)
      for(let j=0;j<6;j++)m.pipe(iron,x+Math.cos(j*pi/3)*.22,.56+.22*Math.sin(j*pi/3),z+.194*s,.072,.043,pi/2)
    }
    for(let i=0;i<9;i++){
      const x=i*1.313-5.244
      m.box(iron,x,2.041,z,1.266,1.52,.051)
      m.box('#415762',x,2.11,z+s*.036,1.181,1.233,.04)
      if(double){
        m.box('#384a52',x,3.545,z,1.293,1.171,.067)
        m.box('#617880',x,3.761,z+s*.037,1.248,.486,.017)
        m.box(iron,x,3.685,z+s*.041,1.264,.049,.035)
        if(i%4!==1)m.box('#485960',x+.137,3.122,z+s*.041,.438,.292,.028)
      }
    }
    if(s<0)for(const x of [.574,5.204]){
      m.box('#233137',x,1.56,z-.049,1.327,2.486,.097)
      for(const d of side)m.box('#4e676d',x+.313*d,1.669,z-.113,.56,1.892,.046)
    }
    m.box('#232f38',5.973*s,1.815,0,.093,1.972,2.277)
    if(double)m.box('#35434c',5.966*s,3.573,0,.121,1.141,2.32)
    m.box(k.lamps,5.994,.652,s*.842,.141,.125,.411)
    m.box('#e7523b',-5.994,.652,s*.842,.141,.125,.411)
    m.box(iron,6.116,2.339,s*1.258,.238,.437,.079)
    m.box('#ffb94d',6.028,2.553,s*1.189,.463,.076,.118)
  }
  m.panel(destination,6.028,2.491,0,2.134,.537,0,pi/2)
  m.panel(destination,2.348,2.179,-1.31,1.981,.541,0,pi)
  k.place(m,'coach',atDis(u,v),disAxis.yaw+pi,f=>Math.abs(f.v-v)>11.396||f.v>v)
}

function directionPost(k:Kit,u:number,v:number,labels:[string,string][]) {
  const m=new Module()
  m.pipe(jade,0,1.974,0,.182,3.691)
  m.pipe(iron,0,.664,0,.324,.884)
  for(const y of [.431,1.101,3.778])m.pipe(brass,0,y,0,.339,.081)
  m.add(bead,brass,0,4.054,0,.381,.479,.381)
  for(const [i,[name,en]] of labels.entries()){
    const y=3.387-.821*i
    m.box(stone,0,y,.115,4.524,.775,.084)
    m.panel(nameplate(name,en,i%2?jade:rose),0,y,.176,4.438,.696)
    for(const s of side)m.pipe(brass,s*2.202,y,0,.068,.774)
  }
  k.place(m,'directions',atDis(u,v),disAxis.yaw,
    f=>f.v>=v-.57||f.v<v-8.11||Math.abs(f.u-u)>4.731)
}
function concourse(k:Kit) {
  directionPost(k,-14.682,-4.628,[['← 巴士及的士','Bus & taxi'],['迎樂路 →','Park Promenade']])
  directionPost(k,-25.169,10.167,[['← 的士','Taxis'],['港鐵站 →','MTR Station']])
  directionPost(k,-30.771,41.116,[['← 穿梭巴士','Shuttle buses'],['迪欣湖 ↑','Inspiration Lake']])
  const m=new Module()
  for(const [u,v] of [[-26,15.428],[-26,27.32],[-26,35.267],[-26,50.846],[-26,62.718],[-26,-20.614]]){
    planter(k,m,u,v,4.976)
    bench(m,u,v+1.239)
    m.pipe(jade,u+1.922,.74,v+1.281,.561,1.172)
    m.pipe(iron,u+1.922,1.32,v+1.281,.612,.118)
    m.box(jade,u+1.922,1.411,v+1.281,.469,.157,.431)
  }
  m.add(new T.RingGeometry(5.627,5.911,40),'#89958a',-30.141,.237,0,1,1,1,-pi/2)
  m.add(new T.RingGeometry(3.377,3.559,36),stone,-30.141,.239,0,1,1,1,-pi/2)
  m.add(new T.CylinderGeometry(2.291,2.351,.496,8),stone,-30.14,.4,0,1,1,1,0,pi/8)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    m.add(leaf,j%2?'#5b7a49':'#476747',-30.14+Math.cos(a)*2.122,.697,Math.sin(a)*2.122,.988,.688,1.044,0,a)
  }
  k.place(m,'concourse planters')
}

function interchange(k:Kit){
  concourse(k)
  const m=new Module()
  k.deck(m,-93,4.4,115,110,.013,true)
  k.deck(m,-32,11.5,19,123,.217)
  k.deck(m,-16.2,27.721,12.414,68,.204)
  for(const [v,cn,en] of [[-24.68,'巴士','Buses'],[0,'巴士','Buses'],
    [23.52,'的士','Taxis'],[49.05,'穿梭巴士','Shuttle buses']] as const){
    stripedBorder(m,-33.644,v-4.761,14)
    stripedBorder(m,-33.644,v+4.761,14)
    const post=new Module()
    lantern(k,post,-39.093,v+5.974,4)
    k.place(post,'platform lighting',disAxis,disAxis.yaw,
      f=>Math.abs(f.u+39.093)>4.67||Math.abs(f.v-v)>4.597)
    for(const u of [-39.455,-36.195,-28.242]){
      m.pipe(jade,u,.58,v+8.097,.188,.756)
      m.add(bead,brass,u,.962,v+8.097,.202,.194,.202)
    }
    busShelter(k,v,cn,en)
  }
  for(const d of side){
    for(const v of [-24.68,0,23.52]){
      for(const u of [-102,-87,-72,-57])m.box('#e2d8b8',u,.024,v+d*8.732,5.948,.011,.138)
      m.box('#f2d46c',-72,.024,v+d*4.894,56.29,.012,.117)
      m.box('#f2d46c',-72,.024,v+d*5.182,56.29,.012,.117)
    }
  }
  k.place(m,'interchange apron')
  const shuttle=nameplate('穿梭巴士','Shuttle','#273732')
  for(const u of [-97.1,-82.8])coach(k,u,51.234,shuttle,false)
  coach(k,-77.718,-30.407,nameplate('巴士','Bus','#302d2e'),true)
  coach(k,-54.513,43.327,shuttle,false)
  const clock=new Module()
  const dial=print(paint(144,144,c=>{
    c.fillStyle=chalk;c.fillRect(0,0,144,144)
    c.fillStyle=iron
    for(let i=0;i<12;i++)c.fillRect(68+57*Math.cos(pi*i/6),68+57*Math.sin(pi*i/6),8,8)
  }))
  for(const [y,r,h,color] of [[.439,4.386,.551,stone],[1.128,4.19,1.021,'#c9a887'],
    [2.407,4.26,1.646,jade],[3.338,4.671,.221,trim],[3.898,3.141,1.047,mint]] as const){
    clock.add(new T.CylinderGeometry(r*.5,r*.547,h,8),color,0,y,0,1,1,1,0,pi/8)
  }
  for(let j=0;j<8;j++){
    const a=j*pi/4
    clock.box(rose,2.043*Math.sin(a),2.4,2.043*Math.cos(a),1.536,1.35,.127,0,a)
    for(let i=-2;i<=2;i++){
      const x=i*.217
      clock.box(i%3?chalk:'#b8be8f',2.117*Math.sin(a)+x*Math.cos(a),2.379,
        2.117*Math.cos(a)-x*Math.sin(a),.198,.792+.116*Math.cos(i),.028,0,a)
    }
  }
  const hands:T.Group[]=[]
  clock.pipe(jade,2.174,3.991,0,1.081,.614,0,pi/2)
  clock.add(new T.CircleGeometry(.479,24),dial,2.491,3.991,0,1,1,1,0,pi/2)
  for(let i=0;i<2;i++){
    const hand=new Module()
    hand.box(iron,.012*i,.134+.04*i,0,.029,.269+.08*i,.053)
    const obj=hand.finish(clock.root,'clock hand',2.513)
    obj.position.y=3.991
    hands.push(obj)
  }
  const kiosk=k.place(clock,'information clock',atDis(-30.14,0),disAxis.yaw,
    f=>f.v> -2.46||f.u< -36.22||f.u> -24.811)
  k.animate(f=>{
    if(kiosk.visible)for(const [i,h] of hands.entries())h.rotation.x=f.hour*2*pi/(i?1:12)
    return 0
  })
}

// The line waits under the central canopy. During a boarding wave it
// turns through a break in the railing and disappears at the open door.
function connection(k:Kit){
  const queue=new T.Group(),door=atDis(-66.83,-4.164)
  queue.name='Island · people · R8 boarding'
  queue.position.set(door.x,0,door.z)
  k.root.add(queue)
  const riders=Array.from({length:8},(_,i)=>actor(queue,k.art,(i+2)%4,1.616+.047*(i%3)))
  k.animate(f=>{
    const count=f.hour<7||f.hour>23.3||gap(f.p,door)>52?0:f.day%7>=5?8:5
    let n=0
    for(const [i,person] of riders.entries()){
      const {arrivals,offset,duration}=lines.r8a
      // Two simulated riders and the player take the front of the line.
      // The last of eight trailing visitors clears the door before closing.
      const t=(f.clock+offset-arrivals[0]+25+duration)%duration-i*.42
      const left=Math.max(0,1.447*(t-28.7)),x=i*1.048+.471-left
      if(i>=count||t<1||x< -2.174){person.hide();continue}
      const q=atDis(-66.83+Math.max(x,0),-1.941+Math.min(x,0))
      const alpha=Math.min(1,t-1,(x+2.174)*1.534)
      person.mesh.material.opacity=alpha
      person(q.x-door.x,q.z-door.z,x>0?'left':'back',left,left>0,g,f.yaw,false,alpha>.52)
      n+=+(alpha>.5)
    }
    return n
  })
}

function walkers(k:Kit){
  connection(k)
  const flows=[
    ['leaving A',[...stationWalk,...gardenWalk.slice(1)],12,1],
    ['promenade circuit',fountainWalk,9,1],
    ['evening departures',gardenWalk,8,-1],['bus connection',hubWalk,8,-1],['taxis',westWalk,6,1],
  ] as [string,ResortNode[],number,number][]
  for(const [name,path,count,dir] of flows){
    const draw=stream(k.root,k.art,name,path,count,dir),middle=path[Math.floor(path.length/2)]
    k.animate(f=>{
      const weekend=f.day%7>=5,early=f.hour<13
      const n=(weekend?1:.71)*((early&&dir>0||!early&&dir<0)?1:.66)*(f.rain&&path===fountainWalk?.381:1)
      const show=gap(middle,f.p)<103&&f.hour>=6.5&&f.hour<23.7
      return draw(f.time,show?Math.floor(count*n):0,f.rain,f.yaw,dir<0,1.241)
    })
  }
}

export function resort(scene:T.Object3D,art:Art) {
  const k=resortKit(scene,art)
  entrance(k)
  gardens(k)
  fountain(k)
  interchange(k)
  inspiration(k)
  resortVerges(k)
  walkers(k)
  return k.update
}
