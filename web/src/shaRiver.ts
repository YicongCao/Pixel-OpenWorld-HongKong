import * as T from 'three'
import { Module, label, paint, print, repeated, seeded, type Art } from './art'
import { bridgeV as v, lekProfile } from './shaRiverLayout'
import { nightfall } from './solar'
import { shaRiverLife } from './shaRiverLife'

const sides=[-1,1],ivory='#eae3ce',edge='#b6b3a5',iron='#373c46',sand='#cdc6af'
const east=250.2,west=185.5,span=(east-west)/11
const pi=Math.PI,sphere=new T.SphereGeometry(.5,8,5)
const {smoothstep}=T.MathUtils
function level(x:number){
  const n=lekProfile.findIndex(([u])=>x<u)
  if(n<1)return 2.96
  const [a,y]=lekProfile[n-1],[b,z]=lekProfile[n]
  return y+(z-y)*(x-a)/(b-a)
}

// A single arch mesh with a spring line at the pier head. Scale individual
// bays in height to follow the crown, keeping the fascia below the walk.
function arches(m:Module){
  const arch=new T.Shape(),r=span/2-.17
  arch.moveTo(-span/2,0)
  arch.lineTo(-r,0)
  for(let j=0;j<=16;j++){
    const a=j*pi/16
    arch.lineTo(-r*Math.cos(a),.824*Math.sin(a))
  }
  arch.lineTo(span/2,0)
  arch.lineTo(span/2,1)
  arch.lineTo(-span/2,1)
  arch.closePath()
  const form=new T.ExtrudeGeometry(arch,{depth:1,bevelEnabled:false})
  for(let i=0;i<=11;i++){
    const x=west+span*i
    m.box('#434845',x,-.511,v,.914,1.352,4.989)
    m.box('#797369',x,.157,v,1.122,.334,5.34)
    m.box(edge,x,.362,v,.831,.226,5.2)
    if(i===11)continue
    const ascent=Math.min(level(x),level(x+span))-.694
    m.add(form,'#c4d0d0',x+span/2,.474,v-2.482,1,ascent,4.964)
    // Thin pale stone sections define the arch ring in the side view.
    for(const s of sides)for(let j=0;j<16;j++){
      const a=j*pi/16,b=a+pi/16
      const h=.824*ascent,dx=r*(Math.cos(a)-Math.cos(b)),dy=h*(Math.sin(b)-Math.sin(a))
      m.box(ivory,x+span/2-r*Math.cos(a)+dx/2,.509+h*Math.sin(a)+dy/2,
        v+s*2.485,Math.hypot(dx,dy)+.027,.142,.109,0,0,Math.atan2(dy,dx))
    }
  }
}

function balustrade(m:Module,x:number,y:number,z:number,d:number,angle:number){
  const count=Math.ceil(d/1.85),step=d/count
  const beam=(h:number,w:number,b:number,c:string)=>m.box(c,x,y+h,z,d,w,b,0,0,angle)
  beam(.113,.243,.248,ivory)
  beam(.776,.088,.152,sand)
  beam(.89,.184,.207,ivory)
  for(let i=0;i<count;i++){
    const u=x+(i-count/2)*step*Math.cos(angle),base=y+(u-x)*Math.tan(angle)
    m.box(ivory,u,base+.608,z,.222,1.208,.254)
    m.box(sand,u,base+1.11,z,.261,.077,.289)
    m.box(ivory,u,base+1.221,z,.233,.139,.25)
    for(const s of sides){
      const w=u+(.5+s*.206)*step*Math.cos(angle)
      m.box(edge,w,y+.477+(w-x)*Math.tan(angle),z,.105,.551,.116)
      m.box(ivory,w,y+.483+(w-x)*Math.tan(angle),z,.26,.22,.135,0,0,pi/4)
    }
    m.box(ivory,u+step/2*Math.cos(angle),base+.485+step/2*Math.sin(angle),z,step,.104,.099,0,0,angle)
  }
}

function flight(m:Module,u:number,z:number,start:number,run:number,rise:number,count:number,alongU:boolean){
  const w=alongU?5.014:4.16
  const part=(t:number,h:number,side:number,d:number,height:number,width:number,colour:string,angle=0)=>{
    const x=alongU?u+t:u+side,v=alongU?z+side:z+t
    m.box(colour,x,start+h,v,alongU?d:width,height,alongU?width:d,alongU?0:-angle,0,alongU?angle:0)
  }
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,h=rise*t
    if(h>.472&&(!alongU||i<count-2))
      part(t*run,(h-.472)/2,0,run/count,h-.472,w-.31,'#afb2aa')
    part(t*run,h-.249,0,run/count+.002,.498,w,'#988f81')
    part(t*run,h-.031,0,run/count-.009,.062,w,edge)
    part(t*run-.089,h+.003,0,.045,.011,w-.26,'#d4ba81')
  }
  for(const s of sides){
    const a=Math.atan2(rise,run),d=Math.hypot(run,rise)
    part(run/2,rise/2-.352,w*.49*s,d,.982,.19,ivory,a)
    part(run/2,rise/2+.79,w*.475*s,d,.081,.096,iron,a)
    part(run/2,rise/2+.451,w*.475*s,d,.05,.061,iron,a)
    for(let i=0;i<=5;i++)part(i*run/5,i*rise/5+.437,w*.475*s,.082,.794,.066,iron)
  }
}

function deck(root:T.Object3D,art:Art){
  const m=new Module()
  const paving=new T.MeshLambertMaterial({map:repeated(art.paving,4,2),color:'#e5dace'})
  arches(m)
  flight(m,175.52,v,.22,4.64,2.74,20,true)
  flight(m,256.25,3.67,.22,5.93,2.74,21,false)
  for(let j=2;j<lekProfile.length;j++){
    const [x,y]=lekProfile[j-1],[u,h]=lekProfile[j]
    const a=Math.atan2(h-y,u-x),d=Math.hypot(h-y,u-x),centre=(x+u)/2,base=(y+h)/2
    m.box('#a6b8be',centre,base-.313,v,d+.015,.553,5.181,0,0,a)
    m.box(paving,centre,base-.072,v,d+.012,.142,5.227,0,0,a)
    for(const s of sides){
      m.box('#d2ded7',centre,base-.093,v+2.565*s,d,.232,.181,0,0,a)
      const omit=j===lekProfile.length-1?2.18:0
      balustrade(m,centre-omit/2,base,v+s*2.423,d-omit,a)
    }
  }
  // The south-east stairs in local -v turn off a level platform beyond
  // the main span. Leave the return side of the terrace fully open.
  m.box('#9aa5a4',256.25,2.683,12.714,4.25,.548,6.234)
  m.box(sand,256.25,2.921,12.71,4.251,.078,6.22)
  m.box('#929c9d',256.25,1.302,12.228,3.566,2.252,3.972)
  m.box(iron,258.25,3.914,12.731,.105,.102,6.216)
  // Both the upstream and downstream flights share this landing.
  for(let j=0;j<=7;j++)m.pipe(iron,258.25,3.424,9.699+j*.87,.076,.958)
  m.box(iron,254.23,3.897,10.22,.076,.111,1.19)
  m.pipe(iron,254.23,3.422,10.733,.078,.963)
  const plaque=print(label('瀝源橋','LEK YUEN BRIDGE','#ffdfa3','#33353a',384))
  m.box(ivory,175.48,.835,v-3.243,.468,1.218,2.467)
  m.box(sand,175.48,1.434,v-3.243,.512,.11,2.541)
  m.panel(plaque,175.241,.902,v-3.243,1.914,.743,0,-pi/2)
  for(const s of sides)m.pipe(iron,175.317,.732,v+s*1.675,.098,1.027)
  m.finish(root,'Sha Tin · eleven arches and approach flights')
}

// The small tiled roof visible beyond the last span. Four stepped ridges
// raise the eaves at the corners, leaving the side facing the river open.
function pavilion(m:Module){
  const x=277.988,z=20.763
  m.box('#b6997e',x,.303,z,6.673,.306,6.673)
  for(const a of sides){
    for(const b of sides){
      const u=x+a*2.631,w=z+b*2.631
      m.pipe('#a24e38',u,1.859,w,.267,2.967)
      m.pipe('#958171',u,.637,w,.458,.375)
      m.pipe('#643d2f',u,3.089,w,.391,.312)
      m.box('#cf9053',u,3.256,w,.718,.127,.718)
    }
    m.box('#846144',x,3.419,z+2.65*a,5.922,.207,.193)
    m.box('#846144',x+2.65*a,3.419,z,.193,.207,5.922)
    m.box('#a45932',x,.833,z+2.667*a,5.423,.149,.481)
    for(const s of sides)m.box('#634835',x+1.854*s,.652,z+2.667*a,.168,.376,.333)
  }
  for(let j=0;j<=16;j++){
    const d=3.626-j*.207,y=3.521+.051*j+.0038*j*j
    m.box(j%2?'#ae5331':'#be6841',x,y,z,d*2,.193,d*2)
    for(const a of sides)for(const b of sides){
      const rise=.39*Math.max(0,1-j/4)
      m.box('#874130',x+a*d,y+.127+rise,z+b*d,.349,.233,.329)
    }
  }
  m.pipe('#793424',x,5.544,z,.236,.686)
  m.add(sphere,'#dfa857',x,5.966,z,.338,.383,.338)
}

function lantern(m:Module,x:number,y:number,z:number,lit:T.Material){
  m.pipe(iron,x,y+2.171,z,.084,4.362)
  m.pipe(iron,x,y+.683,z,.178,1.347)
  for(const [h,w] of [[.106,.26],[.383,.209],[1.317,.233],[1.409,.19],[3.965,.143],[4.32,.086]])
    m.pipe(iron,x,y+h,z,w,.093)
  m.box(iron,x,y+3.914,z,.075,.071,1.196)
  for(const s of sides){
    m.box(iron,x,y+3.742,z+.237*s,.049,.614,.051,s*.913)
    m.pipe(iron,x,y+3.962,z+.551*s,.166,.22)
    m.add(sphere,lit,x,y+4.178,z+s*.551,.311,.448,.311)
    m.pipe(iron,x,y+4.364,z+s*.551,.337,.066)
    m.pipe(iron,x,y+4.444,z+s*.551,.076,.137)
  }
}

function lights(root:T.Object3D){
  const fixtures=new Module(),lit=new T.MeshBasicMaterial()
  const glow=new T.MeshBasicMaterial({map:paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,1,32,32,32)
    g.addColorStop(0,'#ffdfa6ac');g.addColorStop(1,'#e2a95d00')
    c.fillStyle=g;c.fillRect(0,0,64,64)
  }),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const cutaways:T.Group[]=[]
  for(let j=0;j<10;j++){
    const x=181.3+j*7.425,y=level(x)
    for(const s of sides){
      const z=v+2.355*s
      const m=s>0?new Module():fixtures
      lantern(m,x,y,z,lit)
      if(s>0)cutaways.push(m.finish(root,'Sha Tin · lamp '+j))
      if(j>0&&j<9)fixtures.panel(glow,x,y+.042,z-.783*s,5.9,3.47,-pi/2,0)
    }
  }
  for(const x of [182.43,250.64])for(let i=-7;i<=7;i++){
    const z=i*9.26-1.14
    if(Math.abs(z-v)<6)continue
    fixtures.pipe(iron,x,2.039,z,.082,3.672)
    fixtures.pipe(iron,x,.975,z,.136,1.483)
    for(const s of sides){
      fixtures.box(iron,x,3.644,z+s*.261,.04,.726,.045,.657*s)
      fixtures.add(sphere,lit,x,4.022,z+s*.49,.39,.405,.39)
    }
    fixtures.panel(glow,x+.47,.242,z,4.1,5.69,-pi/2,0)
  }
  fixtures.finish(root,'Sha Tin · globe lamps')
  return (u:number,w:number,yaw:number,dark:number)=>{
    lit.color.set('#f7ebd3').lerp(new T.Color('#ffce83'),dark).multiplyScalar(.9+.92*dark)
    glow.opacity=dark*.474
    cutaways.forEach((p,j)=>{
      const dx=181.3+j*7.425-u,dz=v+2.355-w
      p.visible=Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))>1.01||dx*Math.sin(yaw)+dz*Math.cos(yaw)<0
    })
  }
}

function shore(root:T.Object3D,art:Art){
  const m=new Module(),rnd=seeded(1690)
  const tile=new T.MeshLambertMaterial({map:repeated(art.paving,2,56),color:'#bd8978'})
  const foot=new T.MeshLambertMaterial({map:repeated(art.paving,3,42),color:'#cdc3a7'})
  m.box(tile,173.835,.053,-41,4.73,.331,88)
  m.box(sand,175.154,.161,v,.752,.119,5.014)
  m.box(foot,177.581,.104,0,3.872,.219,196)
  m.box('#ac5545',180.608,.19,0,2.278,.064,196)
  m.box('#e7c9a7',181.718,.202,0,.175,.043,196)
  m.box(tile,183.521,.091,0,3.64,.254,192)
  const slow=print(label('慢駛','SLOW','#eee6d6','',218))
  for(const z of [-27,-8,7.27,22.36,38.42]){
    m.panel(slow,181.101,.233,z,.837,1.318,-pi/2,pi)
    m.panel(slow,180.076,.233,z+1.741,.837,1.318,-pi/2,0)
  }

  m.box('#819071',293.68,-.847,0,87.038,1.818,207)
  m.box(tile,254.63,.11,0,8.859,.22,193)
  m.box('#b16e5b',257.191,.164,-48.71,2.472,.123,96.5)
  m.box('#777a64',259.563,.214,0,2.136,.271,193)
  m.box('#485158',266.212,.101,0,11.014,.131,207)
  m.box('#e2d8b7',260.831,.19,0,.216,.095,207)
  m.box('#e2d8b7',271.522,.19,0,.216,.095,207)
  pavilion(m)
  for(let j=-22;j<=22;j++){
    m.box(cream,180.608,.225,j*4.2,.053,.013,1.43)
    m.box(cream,267.11,.164,j*4.2,.086,.031,1.981)
    for(const x of [182.48,252.64])m.box('#e0ac89',x,.224,j*4.2,1.321,.011,.221)
  }
  for(const s of sides){
    const x=s<0?185.32:250.42
    m.box('#81877d',x,-.719,0,.521,1.808,191)
    m.box(sand,x,.158,0,.489,.124,191)
    m.box('#706550',x,-.548,0,.566,.281,191)
    for(let j=-29;j<=29;j++){
      const z=j*3.22,bar=s<0?'#4d5653':'#45413a'
      m.box(edge,x,.694,z,.204,1.041,.194)
      m.box(ivory,x,1.233,z,.23,.103,.244)
      for(const y of [.432,.784,1.117])m.box(bar,x,y,z+1.607,.075,.074,3.221)
      if(j%2===1)m.box(iron,x,.887,z+1.607,.052,.52,.052)
    }
  }
  for(let i=-5;i<6;i++){
    const z=10.9*i-2.12
    if(Math.abs(z-v)<6)continue
    for(let j=0;j<5;j++)m.box(j%2?'#935236':'#ad7148',181.9+.096*j,.665,z,.087,.06,2.938)
    for(const s of sides)m.box(iron,182.116,.447,z+s*.975,.316,.483,.124)
  }
  for(const [x,z] of [[171.45,-16.05],[171.45,-4.3],[171.45,4.1],[254.93,-18.75],[254.95,-3.41]]){
    const s=x<200?-1:1
    m.box('#796554',x,.443,z,.728,.394,2.81)
    for(let j=0;j<6;j++)m.box(j%2?'#b0865d':'#a4734a',x+.133*(j-2.5),.662,z,.116,.062,2.914)
    for(const d of sides)m.box(iron,x+s*.369,.909,z+d*1.186,.074,.843,.073)
    for(let j=0;j<3;j++)m.box('#ab7041',x+s*.366,.935+.101*j,z,.097,.081,2.846)
  }
  // Houses on the opposite bank: a layer of greenery, service road, then
  // tall pale flats with recessed sections and alternate lit kitchens.
  const crown=new T.IcosahedronGeometry(.5,0)
  for(const x of [170.335,177.236,259.612,273.12]){
    for(let j=-9;j<=9;j++){
      const z=j*4.71+.71
      if(x<200&&(Math.abs(z-v)<6||j%4===1||j%4===-1))continue
      const road=x>200
      m.box(road?'#857a6e':'#b79478',x,.316,z,road?1.79:1.418,.327,4.342)
      for(let k=0;k<6;k++){
        const u=x+rnd()*.34-.17,w=z+k*.651-1.61
        const height=.439+rnd()*.613
        m.add(crown,k%2?'#578148':'#739355',u,.417+height*.34,w,1.469,height,1.244,0,k)
        if(rnd()>.33)m.add(crown,j%3?'#ea8e79':'#ecc86f',u-.136,.413+height*.775,w,.354,.188,.321,k)
      }
    }
  }
  for(const x of [258.927,272.7,167.28]){
    for(let j=-15;j<=15;j++){
      const z=j*5.61+rnd()*2
      if(x===167.28&&z>-32&&z<37)continue
      if(x===258.927&&z>-38)continue
      if(Math.abs(z-v)<7)continue
      const u=x+rnd()*1.03
      m.pipe('#76604f',u,1.852,z,.276,3.681)
      for(let k=0;k<7;k++)m.add(crown,['#354d38','#59743b','#759345','#769754'][k%4],
        u+1.72*Math.sin(k),3.43+rnd()*2.5,z+1.27*Math.cos(k),2.3+rnd()*2,2.57,3.5,0,k)
    }
  }
  m.finish(root,'Sha Tin · riverside gardens')
}

const cream='#f4dbaf'
function estates(root:T.Object3D){
  const m=new Module(),rnd=seeded(183)
  const windows=new T.MeshLambertMaterial({emissive:'#e1a171'})
  for(const s of sides)for(let j=0;j<13;j++){
    const x=s>0?302+(j%3)*3.936:138+(j%2)*6
    const z=(j-6)*16.73
    if(s<0&&Math.abs(z)<39)continue
    const base=s<0?'#abb5ba':j%3===2?'#c69c81':'#d5cc9f',levels=16+Math.floor(rnd()*13)
    const h=levels*2.53
    m.box(base,x,h/2,z,11.17,h,14.757)
    m.box('#a2a5a0',x,h+.339,z,11.72,.686,14.873)
    m.box(base,x,h+1.473,z,6.146,2.732,9.471)
    for(const side of sides){
      const b=x-s*5.85,w=z+side*3.743
      m.box(base,b,h/2,w,1.575,h+.26,6.013)
      for(let k=0;k<levels;k++){
        const y=1.4+2.53*k
        m.box('#687377',b-s*.808,y,w,.088,1.488,5.16)
        if(rnd()<.28)m.box(windows,b-s*.85,y,w+side*1.42,.072,1.28,1.871)
        m.box(edge,b-s*.91,y-.858,w,.299,.191,5.81)
      }
      for(const d of [-1,0,1])m.box(ivory,b-s*.917,h/2,w+1.83*d,.193,h+.509,.199)
    }
  }
  m.finish(root,'Sha Tin · estate skyline')
  return (dark:number)=>{windows.emissiveIntensity=dark*.93}
}

// A two-colour broken reflection at the solar hour, small wind ripples,
// dark pier shadows and gold streaks below the lamps all use the same plane.
export function current(root:T.Object3D,shape?:T.BufferGeometry){
  const mat=new T.ShaderMaterial({
    fog:true,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),seconds:{value:0},dusk:{value:0},night:{value:0},wet:{value:0}},
    vertexShader:`
      varying vec2 p;
      #include <fog_pars_vertex>
      void main(){
        p=vec2(uv.x*65.1,(.5-uv.y)*210.);
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float seconds,dusk,night,wet;
      #include <fog_pars_fragment>
      float random2(vec2 p){return fract(sin(dot(p,vec2(32.47,27.24)))*14362.34);}
      void main(){
        float bank=min(p.x,65.1-p.x);
        float band=abs(p.y-13.38);
        vec2 cell=floor(p*vec2(4.,6.));
        float ray=random2(cell);
        float w=.5+.5*sin(seconds*1.94+random2(floor(cell*vec2(.23,1.)))*29.);
        float f=.52*w+.48*ray;
        vec3 wood=vec3(.047,.148,.146), sky=vec3(.152,.281,.301);
        vec3 c=mix(wood,sky,smoothstep(0.,11.,bank+f*3.5));
        c=mix(c,vec3(.42,.206,.174),dusk*.71);
        c=mix(c,vec3(.013,.036,.075),night);
        c*=.73+.49*f+.12*wet;
        float sun=1.-smoothstep(1.,9.,abs((p.x-23.)-.36*p.y)+5.*(ray-.5));
        c+=dusk*sun*vec3(1.,.449,.117)*(.168+step(.762,f)*1.36);
        c+=step(.949,f)*vec3(.18,.248,.231)*(1.-night);
        c*=.57+.43*smoothstep(2.,4.6,band+ray*.8);
        float lamp=(1.-smoothstep(.04,.98,abs(mod(p.x+.31,7.425)-3.71)+.62*(ray-.5)));
        c+=night*lamp*vec3(.991,.551,.193)*smoothstep(.34,.92,f)*(1.-smoothstep(3.,10.,band));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })
  const mesh=new T.Mesh(shape??new T.PlaneGeometry(65.1,210),mat)
  mesh.name='Sha Tin · open water'
  mesh.position.set(217.87,-.914,0)
  mesh.rotation.x=-pi/2
  root.add(mesh)
  return (time:number,hour:number,dark:number,wet:number)=>{
    mat.uniforms.seconds.value=time
    mat.uniforms.night.value=dark
    mat.uniforms.wet.value=Number(wet)
    mat.uniforms.dusk.value=(1-smoothstep(Math.min(Math.abs(hour-17.93),Math.abs(hour-6.57)),.15,1.55))*(1-wet*.84)
  }
}

export function shaRiver(root:T.Object3D,art:Art){
  const group=new T.Group()
  group.name='Shing Mun · waterfront'
  root.add(group)
  deck(group,art)
  shore(group,art)
  const light=lights(group),windows=estates(group),flow=current(group)
  const life=shaRiverLife(group,art)
  return (u:number,w:number,yaw:number,time:number,hour:number,rain:boolean,day:number,wet:number)=>{
    group.visible=u>92
    if(!group.visible)return 0
    const dark=nightfall(hour)
    light(u,w,yaw,dark)
    flow(time,hour,dark,wet)
    windows(dark)
    return life(u,w,yaw,time,hour,rain,day)
  }
}
