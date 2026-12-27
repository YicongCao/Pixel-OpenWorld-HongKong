import * as T from 'three'
import {Module, paint, seeded} from './art'
import {type Leg, stations} from './railRoutes'
import {SolarLight} from './solar'

const sides=[-1,1]
const rail='#68818a',steel='#98aeb2',cable='#697780'

// Materials created by Module are shared with the platforms and carriage.
// Replace only the exterior meshes' references, leaving the running tunnel,
// headland bore and fixed cabin lighting unchanged.
function palette(){
  const day=new SolarLight().sample(14,0)
  const structure=new T.MeshLambertMaterial(),water=new T.MeshBasicMaterial()
  const ridge=new T.MeshBasicMaterial({vertexColors:true}),beacon=new T.MeshBasicMaterial()
  const moon=new T.Color(.071,.102,.231),sunset=new T.Color(1,.565,.372)
  const seaNight=new T.Color(.056,.105,.223),seaDusk=new T.Color(1.33,.682,.615)
  const sky={value:new T.Color()},mist={value:new T.Color()},night={value:0}
  function shade(light=day){
    const n=night.value=light.night,t=light.twilight,storm=1-light.wet*.25
    sky.value.copy(light.sky)
    mist.value.copy(light.haze)
    structure.color.setRGB(1,1,1).lerp(sunset,t).lerp(moon,n).multiplyScalar(storm)
    ridge.color.copy(structure.color).lerp(mist.value,.21*t+.1*n)
    water.color.setRGB(1,1,1).lerp(seaDusk,t).lerp(seaNight,n).multiplyScalar(storm)
    beacon.color.setScalar(.41+.68*n)
  }
  function bind(group:T.Group,sea=false){
    group.traverse(mesh=>{
      if(!(mesh instanceof T.InstancedMesh))return
      if(mesh.material instanceof T.MeshLambertMaterial)mesh.material=structure
      else if(mesh.material instanceof T.MeshBasicMaterial)mesh.material=sea?water:beacon
    })
  }
  return {shade,bind,sky,mist,night,ridge,tint:{value:structure.color}}
}
type Palette=ReturnType<typeof palette>

const planeVertex=`
  varying vec2 p;
  varying float seed;
  void main(){
    p=uv;
    seed=instanceMatrix[3].x;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
  }`

// A tilted scenic backdrop brings the horizon into the narrow window of the
// overhead cutaway. Mountains are triangulated ridges, with independent motion
// for water, vessels, bridge spans and the trusses closest to the carriage.
function ridges(parent:T.Object3D,light:Palette) {
  const rand=seeded(826),sky=new Module(),rock=new T.BufferGeometry()
  const positions:number[]=[],colours:number[]=[]
  function vertex(x:number,y:number,z:number,c:T.Color) {
    positions.push(x,y,z)
    colours.push(c.r,c.g,c.b)
  }
  for(let j=0;j<3;j++) {
    const z=-73+j*14,scale=6-j
    const tint=['#83a7ac','#569497','#326c66'][j]
    let prev=-4
    for(let i=-54;i<54;i++) {
      const x=i*2.639
      const y=scale*(1.29+.548*Math.cos(i*.432+j)+.311*Math.sin(i*.782+j)+rand()*.413)-1.68*j
      const col=new T.Color(tint).multiplyScalar(.83+rand()*.33)
      vertex(x,prev,z,col);vertex(x,-5,z+2.16,col);vertex(x+2.64,y,z,col)
      col.multiplyScalar(.75)
      vertex(x+2.64,y,z,col);vertex(x,-5,z+2.16,col);vertex(x+2.64,-5,z+2.16,col)
      prev=y
    }
  }
  rock.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  rock.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  parent.add(new T.Mesh(rock,light.ridge))
  const clouds=paint(192,96,c=>{
    for(let j=0;j<19;j++){
      const u=rand()*192,v=rand()*57
      c.fillStyle='#fbffff63'
      c.fillRect(u,v,3+rand()*22,1+rand()*1.2)
      c.fillRect(u+6,v-1,6+rand()*6,1)
    }
  })
  sky.panel(new T.ShaderMaterial({
    uniforms:{zenith:light.sky,mist:light.mist,clouds:{value:clouds},night:light.night},
    vertexShader:planeVertex,
    fragmentShader:`
      varying vec2 p;
      uniform sampler2D clouds;
      uniform vec3 zenith,mist;
      uniform float night;
      void main(){
        float cloud=texture2D(clouds,p).a;
        vec3 c=mix(mist,zenith,smoothstep(.18,.92,p.y));
        gl_FragColor=vec4(mix(c,vec3(1.),cloud*(1.-.97*night)),1.);
      }`,
  }),0,12,-82,277,39)
  sky.finish(parent,'Rail · sky')
}

function channel(parent:T.Object3D) {
  const m=new Module(),rand=seeded(720)
  m.box('!#397989',0,-2.552,-20,286,.073,53)
  for(let i=0;i<1300;i++){
    const color=['!#438c99','!#548da1','!#6da8a9','!#97c4bf'][Math.floor(rand()*3.19)]
    m.box(color,256*(rand()-.5),-2.502,-rand()*42,.17+rand()*3.66,.02,.047+rand()*.397)
  }
  for(let j=-9;j<=9;j++){
    const x=j*10.5+rand()*4.14,z=-12-rand()*23
    const t=j%2?'#ba6947':'#1e4d61'
    m.box(t,x,-2.266,z,4.57,.433,1.282)
    m.box('#dbc8a6',x,-1.963,z,4.51,.223,1.239)
    m.box('#f9f0dc',x-.962,-1.456,z,1.173,.798,1.124)
    m.box('#344857',x-.96,-1.41,z+.612,1.131,.289,.126)
    m.box('#5f615a',x-.935,-.892,z,.107,.818,.078)
    for(const s of sides)m.box('!#b8d4c9',x-2.87,-2.502,z+s*.749,3.481,.038,.144,0,s*.215)
  }
  return m.finish(parent,'Rail · channel')
}

function bridge(parent:T.Object3D,stayed:boolean) {
  const m=new Module(),span=stayed?21:33,dx=span/20
  const wire=(x:number,y:number,u:number,v:number,d=.123)=>{
    m.box(cable,(x+u)/2,(y+v)/2,0,Math.hypot(u-x,v-y),d,d,0,0,Math.atan2(v-y,u-x))
  }
  for(const s of sides) {
    const x=s*span/2
    m.box('#748c8c',x,-2.231,0,3.77,.531,2.712)
    m.box(steel,x,5.134,0,1.21,14.576,1.855)
    m.box('#d9d7c9',x+.396,5.138,.959,.345,14.563,.062)
    m.box(rail,x,11.286,0,2.361,.465,2.388)
    m.box('!#e37450',x,12.472,0,.177,.289,.188)
    if(stayed) {
      for(let i=1;i<10;i++)for(const n of sides)wire(x,12.185-i*.207,x+n*dx*i,3.125,.074)
    } else wire(x,12.084,2.041*x,3.076)
  }
  if(!stayed) {
    const h=(u:number)=>4.77+7.362*(2*u/span)**2
    for(let i=-10;i<10;i++){
      const x=i*dx
      wire(x,h(x),x+dx,h(x+dx),.168)
      wire(x,3.079,x,h(x),.079)
    }
  }
  for(const s of sides)m.box('#a8b9bb',0,2.471+.569*s,0,span*2.23,.287,1.619)
  for(let i=-34;i<34;i++){
    const x=i*span/31
    wire(x,1.914,x+span/31,3.034)
    m.box(rail,x,2.491,0,.116,1.22,.268)
    if(i%3===0)m.box('!#ffcb81',x,3.219,.718,.224,.122,.12)
    if(i%6===1)m.box('#8c9a9b',x,.046,0,.553,3.621,1.082)
  }
  return m.finish(parent,stayed?'Rail · cable-stayed span':'Rail · suspension span')
}

function frontage(parent:T.Object3D,light:Palette) {
  const m=new Module(),rand=seeded(792),colors=['#899ba7','#bea894','#9cafac','#aababf']
  const panes=paint(96,192,c=>{
    c.fillStyle='#a5b5b5';c.fillRect(0,0,96,192)
    for(let i=0;i<8;i++)for(let j=0;j<17;j++){
      c.fillStyle=rand()<.17?'#cdbba5':rand()<.5?'#729098':'#455f70'
      c.fillRect(i*12+1,j*11+1,10,8)
      if(rand()<.3) {
        c.fillStyle='#c8c3ae'
        c.fillRect(i*12+1,j*11+6,5,4)
      }
    }
  })
  // Per-flat occupancy is stable across camera motion, train direction and
  // reload. Preserve the printed mullions and shutter pixels after sundown.
  const windows=new T.ShaderMaterial({
    uniforms:{panes:{value:panes},night:light.night,tint:light.tint},
    vertexShader:planeVertex,
    fragmentShader:`
      varying vec2 p;
      varying float seed;
      uniform sampler2D panes;
      uniform vec3 tint;
      uniform float night;
      void main(){
        vec3 c=texture2D(panes,p).rgb;
        vec2 uv=vec2(p.x,1.-p.y)*vec2(96.,192.)/vec2(12.,11.);
        vec2 d=abs(fract(uv)-vec2(.5,.45));
        float id=fract(sin(dot(floor(uv),vec2(17.53,31.92))+seed)*121.74);
        float glass=1.-smoothstep(.34,.44,max(d.x,d.y*1.1));
        float lit=glass*smoothstep(.06+id*2.1,.26+id*2.1,night);
        vec3 glow=mix(vec3(1.,.48,.17),vec3(.56,.84,1.),step(.34,id));
        gl_FragColor=vec4(c*tint+glow*(.37+c.g)*lit,1.);
      }`,
  })
  m.box('#6e7c76',6.45,-1.83,-23.183,174.35,1.952,29.27)
  for(let i=-12;i<15;i++){
    const x=i*6.443,h=5+rand()*9.6,z=-32+rand()*15,w=3.96+rand()*2.16
    const tone=colors[Math.floor(rand()*4)]
    m.box(tone,x,h/2-3,z,w,h,3.14)
    m.box(steel,x,h-2.569,z,w*.74,1.381,2.31)
    m.panel(windows,x,h/2-3,z+1.586,w*.91,h-.333)
    for(const s of sides)m.box(tone,x+s*w*.31,h/2-3,z+1.751,.251,h,.386)
    if(i%3) {
      const h=1.19+rand()*2.21
      m.box('#7c8c90',x,h/2-1,-12,5.97,h,3.967)
      for(let k=0;k<3;k++)m.box('#445665',x,h-.55*k-1.47,-9.996,5.83,.242,.14)
      m.box('#aec0bf',x,h-.985,-12,6.051,.112,4.057)
    }
  }
  return m.finish(parent,'Rail · Kowloon towers')
}

// Keep the North Lantau shoreline in view until the low airport buildings.
function airfield(parent:T.Object3D) {
  const m=new Module(),jet=new Module()
  m.box(steel,0,-1.687,-29,68,2,14)
  m.pipe('#a8b3ac',-9.8,2.77,-25,1.047,7.44)
  for(const [y,d,h,c] of [[5.3,2.41,.677,rail],[5.9,2.925,.601,'#2d4c57'],[6.31,3.14,.214,steel],
    [6.83,.138,1.154,rail]] as const) m.pipe(c,-9.8,y,-25,d,h)
  for(let i=-5;i<=5;i++) {
    const x=i*5.5
    m.box('#397181',x,.641,-30,5.486,2.667,2.01)
    m.box('#d9e2d9',x,1.367,-28.939,5.49,.085,.141)
    for(let j=-2;j<=2;j++)m.box('!#ffd393',x+j*.984,.825,-28.963,.763,.321,.062)
    for(const s of sides) {
      m.box(steel,x+s*1.381,2.345,-30,2.864,.245,3.278,0,0,-s*.27)
      m.box(steel,x+s*2.635,.623,-28.91,.113,2.637,.173)
      m.box('!#ffda86',x+s*2.263,-.447,-22,.113,.135,.143)
    }
  }
  const cabin=new T.SphereGeometry(.5,16,9)
  jet.add(cabin,'#e3ebeb',0,0,0,8,.826,.967)
  jet.box('#257886',2.853,.606,0,.637,1.309,.131,0,0,-.467)
  for(const s of sides){
    jet.box('#c1cbca',.432,.03,s*1.811,1.054,.097,3.821,0,s*.393)
    jet.pipe('#446676',-.406,-.267,s*1.438,.374,.991,0,Math.PI/2)
  }
  for(let i=-12;i<10;i++)for(const side of sides)jet.box('!#ffe4a2',i*.234,.095,.452*side,.129,.117,.09)
  const aircraft=jet.finish(parent,'Rail · takeoff')
  aircraft.rotation.z=-.159
  return {aircraft,buildings:m.finish(parent,'Rail · airfield')}
}

function cutting(parent:T.Object3D) {
  const m=new Module(),rand=seeded(435),tree=new T.DodecahedronGeometry(.5)
  m.box('#698461',0,-1.149,-15,138,1.138,28)
  m.box('#8e8670',0,-.52,-6,138,1.457,.463)
  for(let j=0;j<135;j++) {
    const x=rand()*134-67,z=-7-rand()*16,h=.437+rand()*4.17
    m.box('#625744',x,h/2-.67,z,.196,h,.186)
    m.add(tree,z<-14?'#32645f':'#3d7952',x,h-.587,z,3.411,1.813,2.327)
    m.add(tree,j%3?'#79a759':'#89ad69',x-.72,h-.16,z+.057,2.413,1.627,2.163)
  }
  return m.finish(parent,'Rail · landscape berms')
}

function bore(parent:T.Object3D) {
  const m=new Module()
  m.box('#1a222b',0,2.858,-9.23,46,8.883,.21)
  for(const h of [.829,1.03,2.032])m.box('#445666',0,h,-9.077,46,.112,.126)
  for(let j=-3;j<=3;j++){
    m.box('#526271',j*7.59,1.931,-9.065,.447,6.931,.146)
    m.box('!#d1e2d6',j*7.59,2.537,-8.887,1.614,.211,.034)
  }
  return m.finish(parent,'Rail · headland tunnel')
}

function structure(parent:T.Object3D) {
  const m=new Module(),braces=new Module()
  m.box('#39444b',0,-1.42,-6.57,80,.237,5.62)
  for(const s of sides)m.box(steel,0,-1.197,-6.57+s*.83,80,.136,.088)
  for(let j=-30;j<=30;j++)m.box('#544f46',j*.94,-1.31,-6.57,.173,.16,2.426)
  for(let j=-4;j<=4;j++) {
    const x=j*8.17
    m.box('#505e64',x,1.69,-9.611,.132,6.481,.168)
    m.box(steel,x,3.349,-9.611,1.221,.129,.216)
    m.box('!#f1c682',x,1.681,-9.481,.129,.173,.141)
  }
  for(let j=-8;j<=8;j++) {
    const x=j*8.17
    braces.box('#445868',x,1.661,-9.935,.311,6.859,.271)
    for(const s of sides)braces.box('#58707b',x+s*2.042,1.484,-9.917,.221,7.379,.159,0,0,s*.586)
  }
  for(const h of [-.434,3.867,4.282])m.box('#475866',0,h,-9.676,80,.081,.093)
  const columns=m.finish(parent,'Rail · viaduct')
  const truss=braces.finish(parent,'Rail · lower deck')
  return {columns,truss}
}

export function railLandscape(parent:T.Object3D) {
  const root=new T.Group(),horizon=new T.Group(),hills=new T.Group()
  parent.add(root)
  root.name='Airport railway landscape'
  root.visible=false
  root.add(horizon)
  horizon.position.set(0,1.002,-6.57)
  horizon.rotation.x=-.294
  horizon.add(hills)
  const light=palette()
  ridges(hills,light)
  const sea=channel(horizon),city=frontage(horizon,light),causeway=bridge(horizon,false),channelBridge=bridge(horizon,true)
  const {truss,columns}=structure(root)
  const trees=cutting(horizon),tunnel=bore(root),{aircraft,buildings}=airfield(horizon)
  light.bind(sea,true)
  for(const group of [city,causeway,channelBridge,truss,columns,trees,aircraft,buildings])light.bind(group)
  return ({from,to,line}:Leg,x:number,sun?:SolarLight)=>{
    const a=stations[from].x,b=stations[to].x
    const airport=line==='TCL'||line==='AEL'||line==='DRL'
    root.visible=airport && from!=='HOK'&&to!=='HOK'&&x<Math.max(a,b)-24&&x>Math.min(a,b)+24
    if(!root.visible)return false
    light.shade(sun)
    root.position.x=x
    const travel=(a+b)/2-x
    hills.position.x=travel*.079
    sea.position.x=travel*.263
    city.position.x=(-252-x)*.321
    city.visible=x>-609
    buildings.visible=aircraft.visible=line==='AEL'&&x<-910
    buildings.position.x=(-1053-x)*.422
    aircraft.position.set((-1033-x)*.539,3.41-.042*(x+1033),-17)
    aircraft.rotation.set(0,a>b?Math.PI:0,-.159,'YXZ')
    tunnel.visible=line==='DRL'||x<-829
    tunnel.position.x=(line==='DRL'?-1015:-883)-x
    trees.visible=line==='DRL'
    trees.position.x=travel*.56
    sea.visible=!trees.visible
    causeway.visible=channelBridge.visible=line!=='DRL'&&x<stations.TSY.x
    causeway.position.set((-733-x)*.448,0,-31)
    channelBridge.position.set((-823-x)*.443,0,-24)
    truss.visible=causeway.visible
    truss.position.x=-781-x
    columns.position.x=T.MathUtils.euclideanModulo(-x,8.17)
    return true
  }
}
