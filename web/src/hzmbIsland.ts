import * as T from 'three'
import { Module, seeded } from './art'
import { portShore, type UV } from './hzmbLayout'
import { bar, edge, half, ink, ivory, lamp, pale, pearl, pi, placard, sides, sign, steel,
  type PortKit } from './hzmbKit'

const bush=new T.SphereGeometry(.5,6,4)
const lawn='#70805a',ground='#979a88'
const tones=['#708c51','#556c45','#63804e','#738348','#5d714a']

function reclaimed(k:PortKit) {
  const shape=new T.Shape(portShore.map(([x,z])=>new T.Vector2(x,-z)))
  const shore=new T.ShapeGeometry(shape)
  shore.rotateX(-half)
  const body=new Module(),m=new Module()
  body.add(shore,ground,0,-.23,0,1,1,1)
  k.place(body,'reclamation plate',805,'never')
  for(let i=1;i<portShore.length;i++){
    const [x,z]=portShore[i-1],[u,v]=portShore[i]
    bar(m,'#777a72',[x,-2.199,z],[u,-2.199,v],1.357,4.267)
    bar(m,'#9eaa99',[x,-.159,z],[u,-.159,v],2.517,.289)
    bar(m,'#97846b',[x,-3.791,z],[u,-3.791,v],5.417,1.229)
    if(Math.hypot(x,z)>300)continue
    const steps=Math.ceil(Math.hypot(x-u,z-v)/12.49)
    for(let j=0;j<steps;j++){
      const f=j/steps
      m.box(ink,x+f*(u-x),.282,z+f*(v-z),.328,.581,.271)
    }
  }
  k.place(m,'rubble and concrete seawalls',680,'never')
  const apron=new Module()
  apron.box('#7d8274',-63.33,-.291,-7.328,63.374,.159,142.311)
  apron.box('#929489',-64.87,-.319,19.227,34.093,.26,96.641)
  apron.box('#b0ae9f',48,-.231,.457,156.29,.106,105.222)
  apron.box('#a5a091',-16.33,-.212,-5.38,68.93,.107,105.13)
  apron.box('#95958a',-2.114,-.277,-74.017,92.79,.125,37.76)
  apron.box('#abae9d',27.58,-.297,94.194,93.69,.159,63.613)
  // Hard standings on the other side of the clearance building.
  for(const s of sides){
    apron.box('#a6a99a',101.72,-.196,s*72.752-7.98,105.722,.116,51.631)
    apron.box('#878b83',184.881,-.201,s*77.676-5.56,53.711,.127,46.488)
  }
  apron.box('#777e7c',193.456,-.203,-9.286,98.26,.124,115.473)
  k.place(apron,'interchange base',514,'never')
}

function plants(m:Module,x:number,z:number,seed:number,leaves=6){
  const random=seeded(381+seed)
  const y=2.016+random()*2.661
  m.pipe('#685748',x,y*.45,z,.186,y+.192)
  for(let i=0;i<leaves;i++){
    const a=i*.618*pi*2,h=y+random()*.917,d=.43+random()*1.072
    const u=x+d*Math.cos(a),v=z+d*Math.sin(a)
    if(i%2===0)bar(m,'#635348',[x,y*.56,z],[u,h-.248,v],.084)
    m.add(bush,tones[(seed+i)%tones.length],u,h,v,2.131,1.433,1.874,.318,a)
  }
}

function garden(k:PortKit){
  const m=new Module(),flowers=new Module(),r=seeded(5468)
  m.box('#8b8f77',-64.014,-.186,-3.298,34.219,.173,82.109)
  m.box(lawn,-64.017,-.131,-2.672,33.826,.109,81.426)
  for(let i=0;i<46;i++){
    const x=-76.36+r()*21.52,z=-36.721+r()*68.731
    m.add(bush,tones[i%5],x,.223,z,4.918,.981+r()*.57,3.675,.05,r()*pi)
    if(i%8===1)plants(m,x,z,i)
  }
  for(const x of [-77.321,-51.186]){
    for(let i=0;i<38;i++){
      const z=-40.283+i*2.144
      m.box('#4d6b37',x,.189,z,2.259,.746,2.238)
      for(let j=0;j<7;j++){
        const u=x+r()*2.063-.99,v=z+r()*2.119-1.04
        flowers.add(bush,tones[(j+i)%5],u,.573+r()*.19,v,1.145,.553,.749,.21,r())
        for(let l=0;l<2;l++)flowers.box(['#b14472','#d85a8b','#ef96b0'][(l+i)%3],
          u+r()*.528-.227,.861+r()*.21,v+r()*.508-.235,.151,.104,.164,.17,r()*5)
      }
    }
  }
  k.place(m,'low planted loop',239)
  k.place(flowers,'flower beds',57)
  const far=new Module()
  for(const [j,[x,z,w,d]] of ([[42.811,72.617,39.568,13.45],[111.161,111.91,134.61,17.328],
    [-138.84,14.964,21.397,132.249],[220.321,177.022,41.47,26.034],[7.933,-100.44,34.31,17.113],
    [216.932,-137.155,72.88,16.453]] as const).entries()){
    far.box(lawn,x,-.124,z,w,.146,d)
    for(let i=0;i<14;i++){
      const u=x+(r()-.5)*(w-2),v=z+(r()-.5)*(d-2)
      if(i%4===0)plants(far,u,v,48+j*17+i,4)
      else far.add(bush,tones[i%5],u,.371,v,3.023,1.384,3.267,.02,r())
    }
  }
  k.place(far,'reclamation planting',384)
}

function pavilion(k:PortKit,p:UV,w:number,d:number,h:number,id:number) {
  const [x,z]=p
  const m=new Module()
  m.box('#b4b5a9',x,h*.491,z,w,h,d)
  m.box(steel,x,h+.033,z,w+.109,.272,d+.112)
  m.box(ink,x,h+.139,z,w-.561,.214,d-.523)
  m.box('#ccd4d0',x,h+.227,z,w-.702,.192,d-.743)
  const front=x-.5*w,back=z+.5*d
  for(let j=0;j<Math.floor(d/2.216);j++){
    const v=z-.5*d+1.278+j*2.216
    m.box('#4b5960',front-.076,h*.481,v,.214,h*.61,1.831)
    for(let l=0;l<4;l++)m.box('#798285',front-.189,h*(.316+.113*l),v,.079,.148,1.721)
    m.box(edge,front-.154,h*.5,v-1.054,.192,h,.123)
  }
  for(let j=0;j<Math.floor(w/2.113);j++){
    const u=front+1.13+2.113*j
    m.box(id%2?'#546c71':'#416474',u,h*.584,back,1.859,h*.364,.156)
    m.box(steel,u,h*.826,back+.092,1.91,.176,.484)
    m.box(pale,u,h*.603,back+.166,.082,h*.41,.082)
  }
  m.box(steel,front-.211,2.7,z,1.418,.128,d+.379)
  for(let j=0;j<Math.floor(w/6);j++){
    const u=front+3.11+j*6
    m.box('#878d88',u,h+.703,z,2.816,.781,1.677)
    for(const s of sides)m.pipe('#515854',u+s*.553,h+1.131,z,.971,.124)
  }
  if(id===0)placard(m,sign('洗手間','Toilets','#0f5360'),front-.242,2.359,z,2.341,.843,-half)
  k.place(m,'service pavilion '+id,378)
}

function apronBuildings(k:PortKit){
  // Public washroom (637386864), utility site and vehicle-side annexes.
  pavilion(k,[59.31,-59.114],4.014,8.838,3.624,0)
  pavilion(k,[-51.14,-101.618],26.419,12.6,5.344,1)
  pavilion(k,[139.996,95.851],39.542,7.108,4.21,2)
  pavilion(k,[99.17,-95.664],12.614,5.334,4.016,3)
  const m=new Module()
  for(const z of [-65.831,-53.887,-43.723,-33.114,-22.187,-12.052,1.061]){
    m.box('#9a9c94',206.38,-.041,z,62.362,.301,3.64)
    m.box(steel,202.482,3.969,z,61.594,.311,3.61)
    m.box(ivory,202.482,4.168,z,62.141,.154,3.942)
    for(let j=0;j<12;j++){
      const x=176.359+j*5.052
      m.box(steel,x,1.956,z,.152,3.828,.184)
      m.box(lamp,x,3.749,z,1.674,.068,.172)
    }
  }
  for(const z of [-77.648,78.951])for(const x of [102.11,184.22]){
    m.box('#beb7ab',x,5.413,z,10.11,.682,17.454)
    m.box(steel,x,5.028,z,8.628,.278,16.377)
    for(const v of [-5,0,5]){
      m.box('#536e75',x,1.345,z+v,3.88,2.762,1.772)
      m.box(pearl,x,2.449,z+v,4.16,.312,2.178)
      for(const s of sides)m.box(steel,x+s*2.064,2.476,z+v,.18,5.279,.236)
    }
  }
  k.place(m,'opposite shuttle and inspection canopies',476)
}

export function portIsland(k:PortKit){
  reclaimed(k)
  garden(k)
  apronBuildings(k)
  domesticParking(k)
  verges(k)
  airportOutline(k)
}

function airportOutline(k:PortKit){
  // Distant massing only. The T2 silhouette is trimmed at the existing
  // terminal envelope. None of these annexes creates a new landing.
  for(const [i,[x,z,yaw,w,d,h]] of ([
    [-117.12,-526.78,-2.533,134.77,54.348,16.918],
    [159.63,-412.96,2.09,204.97,109.24,11.147],
    [-19.68,-330.28,-1.48,63.108,64.811,12.766],
    [-13.64,-406.11,2.18,44.083,13.476,17.481],
    [55.29,-361.24,-2.54,49.614,28.664,24.33],
    [-84.62,-405.27,.002,58.283,51.713,18.788],
  ] as const).entries()){
    const m=new Module(),c=Math.cos(yaw),s=Math.sin(yaw)
    const box=(tone:string,u:number,y:number,v:number,width:number,height:number,depth:number,pitch=0)=>
      m.box(tone,x+c*u+s*v,y,z-s*u+c*v,width,height,depth,pitch,yaw)
    box('#647787',0,h*.45-1.4,0,w,h*.9+3.4,d)
    for(const side of sides){
      const v=side*d*.5
      for(let j=0;j<(i>2?9:4);j++){
        const stride=h/(i>2?9:4),u=j*stride
        box(i===1?'#919da6':'#405c6f',0,u+.5*stride,v+side*.13,w,.683*stride,.178)
        box(i%2?'#bfc1bc':'#aeb9ba',0,u+stride*.918,v+side*.162,w,stride*.2,.291)
      }
      const count=Math.floor(w/(i===1?6.851:3.683))
      for(let j=0;j<count;j++){
        const u=(j-(count-1)/2)*w/count
        box('#bbc5bd',u,h*.459,v+side*.257,.257,h*.917,.352)
        if(j%3===0)box('#edcea0',u,h*.655,v+side*.239,w/count-.306,.739,.214)
      }
    }
    box('#b6bdc0',0,h-.011,0,w+.419,.931,d+1.474)
    if(i===5){
      box(steel,-11.437,8.121,-30.427,45.873,18.242,18.836)
      box('#adc1b7',-11.637,17.371,-30.427,46.831,.347,19.381)
      box('#92a8ae',32.897,7.776,12.627,14.734,16.167,25.106)
      box(edge,32.719,16.138,12.471,15.816,.336,26.883)
      for(let j=0;j<6;j++)box('#dee2d6',-31.468+j*4.862,8.522,-23.647,.769,19.816,28.761)
    }else if(i===0){
      for(let j=0;j<14;j++){
        const q=(j-6.5)/6.5
        box('#e6e4da',0,h+3.64-3.261*q*q,q*d*.557,w+1.651,.443,d*.0913,.381*q)
        box('#8a999e',0,h+3.48-3.261*q*q,q*d*.557,w+1.851,.411,d*.096,.381*q)
      }
      for(const side of sides)box('#e7e3d9',0,4.876,side*(d*.5+1.636),w+.956,.372,5.611)
    }else if(i===1){
      for(let j=0;j<14;j++)box(ivory,(j-6.5)*w/14,h+.611,0,w/14-.196,.757,d+.817)
    }else{
      for(let j=0;j<4;j++)box('#8d928c',(j-1.5)*w*.17,h+.929,0,w*.151,1.857,d*.47)
    }
    k.place(m,['T2 skyline','AsiaWorld-Expo','SkyPier Terminal','Sky City offices','hotel skyline','SKYCITY podium'][i],676)
  }
}


// Low-profile domestic parking visible out of the right rear window as the
// bus leaves the taxi loops. The rows are reduced for the compressed island.
function domesticParking(k:PortKit){
  const m=new Module(),cars=new Module(),lamps=new Module()
  const random=seeded(14006)
  const cream='#d4d0ba',tarmac='#64686b',rubber='#383c43',glass='#334758'
  const finishes=['#e2e3d9','#535963','#a8b4b6','#3f617b','#bebbb3','#37555f','#903e3a','#cec8bc']
  const groups=[
    [7.14,64.927,16,1],[-1.418,88.713,12,2],[-53.644,89.693,12,2],
    [-43.15,117.62,17,1],[-82.685,101.763,4,1],[-78.046,121.114,5,1],
  ]
  const mark=sign('P','','#205d90','#f5f7ec',108)
  for(const [j,[x,z,n,rows]] of groups.entries()){
    const length=n*2.674+1.406,depth=rows*14.641+.651
    m.box(tarmac,x,-.144,z,length,.158,depth)
    for(const s of sides){
      m.box('#c4bec0',x,.008,z+s*(depth*.5-.131),length,.249,.248)
      m.box('#4c6257',x,.183,z+s*(depth*.5-.284),length-.263,.389,.447)
    }
    for(let col=0;col<rows;col++)for(const s of sides){
      const v=z+14.641*(col-(rows-1)/2)+s*4.581
      for(let i=0;i<=n;i++){
        const u=x+2.674*(i-n*.5)
        m.box(cream,u,-.048,v,.078,.024,4.876)
        if(i===n||random()<.34)continue
        const a=u+1.178+random()*.246
        const high=random()>.63,top=high?1.573:1.326
        const paint=finishes[Math.floor(random()*finishes.length)],d=high?4.598:4.26
        cars.box(rubber,a,.187,v,1.594,.436,d-.283)
        cars.box(paint,a,.549,v,1.736,.631,d)
        cars.box(glass,a,(top+.773)*.5,v+.12*s,1.581,top-.74,d*.697)
        cars.box(paint,a,top,v+.093*s,1.534,.124,d*.631)
        cars.box('#afa882',a,.624,v-s*d*.5,1.511,.168,.084)
      }
    }
    const u=x+length*.5-.714
    for(const s of sides){
      const v=z+s*(depth*.5-.122)
      lamps.pipe(steel,u,3.083,v,.138,6.271)
      lamps.box(ink,u,6.208,v,2.392,.117,.617)
      lamps.box(lamp,u,6.156,v,2.151,.062,.516)
    }
    if(j!==2)placard(lamps,mark,u,2.714,z-depth*.5,1.084,1.104,pi,ink,true)
  }
  for(const [x,z] of [[25.35,63.23],[27.05,93.97]]){
    m.box('#318775',x,.864,z,.488,1.839,.659)
    m.box(ink,x-.213,1.31,z,.094,.367,.408)
    m.box('#cedad4',x,1.726,z,.571,.132,.731)
    for(const s of sides)m.pipe('#d4b96c',x,.364,z+s*.626,.157,.933)
  }
  k.place(m,'domestic parking rows',373)
  k.place(cars,'parked cars',336)
  k.place(lamps,'parking lights and identifiers',297)
}

function verges(k:PortKit){
  const m=new Module(),trees=new Module(),r=seeded(3994)
  for(const [j,[x,z,w,d]] of ([
    [-126.15,13.784,5.651,135.774],[-103.766,-.37,1.618,71.12],[-92.104,-.693,2.171,77.261],
    [-80.662,3.37,1.956,61.587],[-12.33,16.83,29.161,2.413],[-40.12,80.147,3.446,36.811],
    [-66.975,71.527,22.583,5.046],[-79.843,67.319,4.557,13.024],[-55.161,66.133,32.889,4.456],
    [-60.376,-81.829,15.448,4.683],[-143.676,-94.411,13.362,12.811],
    [-131.444,92.416,13.67,57.376],[-88.023,128.116,12.287,12.314],
    [-2.271,-57.068,43.57,3.352],[-79.179,-32.449,2.332,37.812],
  ] as const).entries()){
    m.box('#9b9b86',x,-.126,z,w+.691,.217,d+.251)
    m.box('#697d54',x,-.062,z,w,.141,d)
    const count=Math.ceil(Math.max(w,d)/1.64)
    for(let i=0;i<count;i++){
      const u=x+((i+.5)/count-.5)*w*(w>d?1:0)
      const v=z+((i+.5)/count-.5)*d*(w>d?0:1)
      const h=.463+r()*.737
      trees.add(bush,tones[(j+i)%5],u,.126,v,Math.min(w,2.823),h,Math.min(d,2.774),.214,.072)
      if(w>3.212&&d>3.13&&i%5===3)plants(trees,u,v,399+j*42+i)
    }
  }
  k.place(m,'ramp shoulder paving',318,'never')
  k.place(trees,'service road planting',169)
}
