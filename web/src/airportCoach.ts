import * as T from 'three'

// A21 fittings use the shared double-decker's batches, deck cutaway and door
// pivots. Local +X is forwards, -Z is the boarding side. No vehicle logic here.
export type CoachBuilder={
  box:(ink:number,x:number,y:number,z:number,w:number,h:number,d:number,roll?:number,pitch?:number)=>void
  rod:(ink:number,x:number,y:number,z:number,r:number,h:number,roll?:number,pitch?:number)=>void
  part:(shape:T.BufferGeometry,ink:number)=>void
  batch:(parent:T.Group,name:string)=>T.Mesh
}
const pi=Math.PI,sides=[-1,1]
const red=0xb41c32, wine=0x851929, sun=0xffca29, trim=0x171e28, coal=0x263241
const steel=0xb8c0bb, iron=0x4d616d, brass=0xd39d4b

// Sculpt one seat blank. The shared chassis instances it on both decks.
export function airportSeat({box,rod,part}:Omit<CoachBuilder,'batch'>){
  const leather=0x272931,stitch=0x962333
  function pad(profile:T.Shape,tone:number,x:number,depth:number){
    const surface=new T.ExtrudeGeometry(profile.closePath(),{depth,curveSegments:3,bevelEnabled:false})
    part(surface.rotateY(pi/2).rotateZ(.137).translate(x,.036,0),tone)
  }
  box(leather,0,.354,0,.477,.108,.551)
  box(0x373945,.01,.416,0,.477,.068,.53)
  pad(new T.Shape().moveTo(-.252,.354).lineTo(-.272,1.042)
    .quadraticCurveTo(-.272,1.181,-.171,1.168).quadraticCurveTo(0,1.13,.171,1.168)
    .quadraticCurveTo(.272,1.181,.272,1.042).lineTo(.252,.354),leather,-.204,.112)
  for(let i=0;i<3;i++){
    const y=.535+i*.148
    box(i%2?0x343741:0x3c3e46,-.072-y*.137,y,0,.048,.146,.404,.137)
  }
  pad(new T.Shape().moveTo(-.219,1.161).quadraticCurveTo(0,1.115,.219,1.161)
    .quadraticCurveTo(.178,.924,0,.917).quadraticCurveTo(-.178,.924,-.219,1.161),wine,-.099,.047)
  pad(new T.Shape().moveTo(-.188,1.146).quadraticCurveTo(0,1.114,.188,1.146)
    .quadraticCurveTo(.127,.946,0,.944).quadraticCurveTo(-.127,.946,-.188,1.146),stitch,-.059,.022)
  for(const s of sides){
    box(coal,-.076,.61,s*.268,.322,.064,.043)
    box(wine,-.068,.648,s*.268,.309,.025,.053)
    rod(iron,-.192,.619,s*.27,.047,.052,0,pi/2)
    box(stitch,-.168,.7,s*.247,.012,.479,.009,.137)
    box(0x52545a,-.296,.765,s*.19,.02,.428,.023,.137)
    box(trim,-.065,.475,s*.239,.079,.072,.042,.123)
    box(red,-.067,.511,s*.239,.036,.012,.038,.123)
  }
  // Recessed handle behind the headrest, framed by moulded grey backing.
  pad(new T.Shape().moveTo(-.209,.828).lineTo(-.207,.937)
    .quadraticCurveTo(-.171,1.038,.193,.963).lineTo(.202,.87),0x181c22,-.22,.026)
  box(0x50555c,-.356,.907,0,.031,.045,.393,.137,-.072)
  box(0x858684,-.369,.926,0,.014,.012,.359,.137,-.072)
  box(stitch,-.349,1.094,0,.01,.009,.397,.137)
}

const destinations=[
  ['紅磡站','Hung Hom Sta'],['經旺角','Via Mong Kok'],['經尖沙咀','Via Tsim Sha Tsui'],
]
const cycle=[0,1,0,2]
type Display={
  exterior:T.MeshBasicMaterial,inside:T.MeshBasicMaterial,frames:T.Texture[],index:number,next?:string
  weather:(clock:number,wet:boolean)=>void
}
const signs=new WeakMap<T.Group,Display>()

export function print(width:number,height:number,draw:(c:CanvasRenderingContext2D)=>void) {
  // Node clearance tests construct the vehicle without a browser.
  if(typeof document==='undefined')return new T.Texture()
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  draw(canvas.getContext('2d')!)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.magFilter=T.NearestFilter
  return texture
}

// The two enclosed coach bodies share the chassis glazing and screen angle.
export function coachGlass(bus:T.Group,roof:T.Object3D,{rod,box,batch}:CoachBuilder,route:string){
  // One pivot per blade, in the inclined plane of the lower windscreen.
  const wipers=sides.map(s=>{
    rod(trim,0,0,0,.056,.037,pi/2)
    box(trim,.011,.276,0,.019,.546,.032)
    box(coal,.013,.57,0,.014,.134,.047)
    box(trim,-.013,.656,0,.027,.71,.03)
    const blade=batch(bus,route+' · wiper '+s)
    blade.rotation.set(.552*s,0,.085,'ZXY')
    blade.position.set(5.743,1.168,s*.54)
    return blade
  })
  // Preserve the chassis' actual glass, including each folding door leaf.
  const pane=(bus.getObjectByName('doorWindows') as T.InstancedMesh<T.BufferGeometry,T.MeshPhongMaterial>).material
  pane.map=print(64,128,c=>{
    for(let y=0;y<128;y++){
      const v=Math.round(212+34*Math.cos(y*.026))
      c.fillStyle='rgb('+[v,v+3,v+7]+')'
      c.fillRect(0,y,64,1)
    }
    c.fillStyle='#b3daed51';c.fillRect(0,9,64,2)
  })
  pane.opacity=.33

  const drop=print(8,10,c=>{
    c.fillStyle='#95bcd775';c.fillRect(2,2,4,7);c.fillRect(1,4,6,4)
    c.fillStyle='#d8f6ff';c.fillRect(2,3,2,2);c.fillRect(3,8,3,1)
    c.fillStyle='#364e6683';c.fillRect(4,5,2,3);c.fillRect(3,2,2,1)
  })
  const geometry=new T.BufferGeometry()
  const count=710
  const xyz=new T.BufferAttribute(new Float32Array(3*count),3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',xyz)
  geometry.boundingSphere=new T.Sphere(new T.Vector3(0,2.7,0),6.3)
  const drops=new T.Points(geometry,new T.PointsMaterial({
    size:.012,map:drop,transparent:true,opacity:.65,depthWrite:false,
  }))
  drops.name=route+' · rain on glass'
  // An optical effect has no solid depth. Three's point picking radius is
  // one metre by default, much wider than the window or the coach aisle.
  drops.raycast=()=>{}
  drops.visible=false
  drops.renderOrder=2
  roof.add(drops)
  // Gravity moves beads on the two windscreens and side windows. Reject
  // drops in the swept sectors of the lower windscreen as the arms pass.
  return (time:number,wet:boolean)=>{
    const sweep=wet?.5-.5*Math.cos(time*4.27):0
    wipers.forEach((wiper,i)=>wiper.rotation.x=sides[i]*(.552-1.028*sweep))
    drops.visible=wet
    if(!wet)return
    let n=0
    for(let i=0;i<count;i++){
      const u=(i*.61803398875)%1
      const f=((i*.30745-time*(.011+(i%23===0?.128:(i%7)*.003)))%1+1)%1
      if(i<210){
        const z=(u-.5)*2.238
        if(i<80){
          const y=1.177+f*1.075,dz=Math.abs(z)-.54
          if(Math.hypot(y-1.168,dz)<.992 && Math.abs(Math.atan2(dz,y-1.168)-(.552-1.028*sweep))<.263)continue
          xyz.setXYZ(n++,5.677-.085*(y-1.694),y,z)
        }else{
          const y=3.239+f*1.015
          xyz.setXYZ(n++,5.546-.081*(y-3.793),y,z)
        }
      }else if(i<608)xyz.setXYZ(n++,u*10.58-5.181,3.256+f*1.037,i%2?1.198:-1.198)
      else xyz.setXYZ(n++,1.218+u*3.189,1.178+f*1.134,-1.208)
    }
    geometry.setDrawRange(0,n)
    xyz.needsUpdate=true
  }
}

function destination(zh:string,en:string) {
  const panel=print(320,80,c=>{
    c.fillStyle='#0c151c';c.fillRect(0,0,320,80)
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#ffad28'
    c.font='800 42px "PingFang HK",sans-serif';c.fillText(zh,101,29,187)
    c.font='bold 23px sans-serif';c.fillText(en,101,64,185)
    c.font='bold 65px sans-serif';c.fillText('A21',255,43,120)
    c.fillStyle='#0f121c55'
    for(let x=0;x<320;x+=4)c.fillRect(x,0,1,80)
    for(let y=0;y<80;y+=4)c.fillRect(0,y,320,1)
  })
  panel.name='A21 · '+zh+' / '+en
  return panel
}

function interior(name?:string) {
  const text=name?'下一站  '+name:'紅磡站  Hung Hom Station'
  const panel=print(512,80,c=>{
    c.fillStyle='#111e23';c.fillRect(0,0,512,80)
    c.fillStyle='#f7c740';c.textBaseline='middle'
    c.font='bold 41px sans-serif';c.fillText('A21',12,42)
    c.font='bold 33px "PingFang HK",sans-serif';c.fillText(text,105,43,389)
  })
  panel.name=text
  return panel
}

// The route sign alternates terminus and via text. The interior uses the
// service's actual next stop, including both intermediate airport stops.
export function airportDisplay(bus:T.Group,clock:number,next?:string,rain=false){
  const d=signs.get(bus)
  if(!d)return
  d.weather(clock,rain)
  const i=cycle[((Math.floor(clock/3)%4)+4)%4]
  if(d.index!==i){
    d.exterior.map=d.frames[i]
    d.index=i
  }
  if(next!==d.next){
    d.inside.map?.dispose()
    d.inside.map=interior(next)
    d.next=next
  }
}

export function board(group:T.Object3D,material:T.Material,x:number,y:number,z:number,yaw:number,w:number,h:number,name:string) {
  const part=new T.Mesh(new T.PlaneGeometry(w,h),material)
  part.name=name
  part.position.set(x,y,z)
  part.rotation.y=yaw
  group.add(part)
  return part
}

function badge(ink:string) {
  return new T.MeshBasicMaterial({map:print(342,132,c=>{
    c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=4
    c.font='italic bold 78px Georgia,serif';c.fillText('Cityflyer',5,65,307)
    c.font='bold 38px "PingFang HK",sans-serif';c.fillText('城巴機場快線',91,123,244)
    c.beginPath();c.moveTo(155,52);c.bezierCurveTo(218,-5,271,-7,326,27);c.stroke()
  }),alphaTest:.36})
}

function labels(bus:T.Group,deck:T.Group,b:CoachBuilder) {
  const frames=destinations.map(([zh,en])=>destination(zh,en))
  const exterior=new T.MeshBasicMaterial({map:frames[0]})
  const inside=new T.MeshBasicMaterial({map:interior()})
  const product=badge('#7b1126')
  const roof=deck.getObjectByName('canopy')!
  signs.set(bus,{frames,index:0,exterior,inside,weather:coachGlass(bus,roof,b,'A21')})
  for(const s of sides){
    const yaw=s<0?pi:0
    board(s>0?roof:deck,product,s<0?3.11:2.246,2.796,s*1.269,yaw,1.71,.622,'Cityflyer · coach flank')
  }
  const thread=badge('#f4c377')
  const headrest=new T.PlaneGeometry(.214,.078).rotateY(pi/2).rotateZ(.137).translate(-.181,1.09,0)
  for(const row of ['Upper seats','Lower seats']){
    const seats=bus.getObjectByName(row) as T.InstancedMesh
    const marks=new T.InstancedMesh(headrest,thread,seats.count)
    marks.name=row+' · headrest lettering'
    marks.instanceMatrix=seats.instanceMatrix
    seats.add(marks)
  }
  board(bus,exterior,3.134,1.347,-1.245,pi,1.473,.333,'A21 · side LED')
  board(deck,exterior,5.657,2.751,0,pi/2,2.215,.562,'A21 · front LED')
  board(deck,exterior,-5.742,2.787,0,-pi/2,1.882,.456,'A21 · rear LED')
  board(bus,product,5.799,.759,0,pi/2,.744,.247,'Cityflyer · front')
  board(deck,inside,5.477,2.873,.286,-pi/2,1.427,.217,'A21 · next stop')
  board(bus,inside,4.006,2.138,.761,-pi/2,.811,.145,'A21 · lower display')
  const access=new T.MeshBasicMaterial({map:print(48,48,c=>{
    c.fillStyle='#214b91';c.fillRect(0,0,48,48)
    c.fillStyle='#fffaf2';c.fillRect(15,5,8,8)
    c.strokeStyle='#fffaf2';c.lineWidth=4;c.beginPath()
    c.arc(19,30,11,.382,4.273);c.moveTo(19,13);c.lineTo(21,25);c.lineTo(31,25)
    c.lineTo(37,36);c.lineTo(42,34);c.moveTo(19,18);c.lineTo(29,18);c.stroke()
  })})
  board(bus,access,5.701,1.359,-.994,pi/2,.148,.148,'A21 · boarding symbol').rotation.set(0,pi/2,.085,'ZXY')

  const city=new T.MeshBasicMaterial({map:print(512,52,c=>{
    c.fillStyle='#f1edde';c.strokeStyle='#f1edde';c.lineWidth=3
    c.font='italic bold 21px sans-serif';c.fillText('City',41,23);c.fillText('Airport',417,23)
    c.font='bold 19px "PingFang HK",sans-serif';c.fillText('市中心',35,47);c.fillText('機場',426,47)
    c.beginPath();c.moveTo(99,14);c.lineTo(88,22);c.lineTo(99,30);c.moveTo(88,22)
    c.quadraticCurveTo(256,-8,411,22);c.lineTo(401,13);c.moveTo(411,22);c.lineTo(398,28);c.stroke()
  }),alphaTest:.42})
  board(deck,city,5.52,4.298,0,pi/2,2.083,.194,'Cityflyer · windscreen')
  const cctv=new T.MeshBasicMaterial({map:print(108,72,c=>{
    c.fillStyle='#253e4a';c.fillRect(0,0,108,72)
    for(const y of [1,35,66]){
      c.fillStyle='#cd3544';c.fillRect(0,y,108,3)
      if(y>35)continue
      for(let j=0;j<4;j++){
        c.fillStyle=['#748c99','#d79440','#66689e','#699a8c'][j]
        c.fillRect(j*25+5,y+8,21,22)
        c.fillStyle='#c9ccba';c.fillRect(j*25+13,y+8,3,22)
      }
    }
  })})
  board(deck,cctv,5.466,2.906,-.784,-pi/2,.486,.32,'A21 · luggage camera')
}

function skin(b:CoachBuilder,bus:T.Group,deck:T.Group,side:T.Group) {
  const {box,rod,part,batch}=b
  const roof=deck.getObjectByName('canopy')!
  // The roof is removed when boarding. Carry the near-side glazing with
  // it so the stair landing is visible before the camera enters the bus.
  for(const key of ['Upper right','Upper right glass'])roof.add(deck.getObjectByName(key)!)
  function decal(shape:T.Shape,d:number,s:number){
    // Mirror the profile before rotating so the near face keeps its winding.
    if(s<0)shape=new T.Shape(shape.getPoints(24).map(p=>new T.Vector2(-p.x,p.y)))
    part(new T.ShapeGeometry(shape).rotateY(s<0?pi:0).translate(0,0,s*d),sun)
  }
  for(const s of sides){
    const w=s<0?4.445:5.609
    const lower=new T.Shape().moveTo(3.232,.541)
    lower.absarc(3.8,.49,.57,pi-.09,.09,true).lineTo(w,.602).lineTo(w,1.109)
    if(s<0)lower.lineTo(1.188,1.109).bezierCurveTo(1.701,.811,2.461,.537,3.232,.541)
    else {
      lower.lineTo(4.271,1.109).lineTo(4.271,2.418).lineTo(-.957,2.418)
        .bezierCurveTo(.084,1.047,1.497,.354,3.232,.541)
      box(red,1.704,1.747,1.236,5.14,1.206,.035)
      box(trim,2.391,1.433,1.264,.267,.425,.016)
      box(steel,2.451,1.435,1.278,.045,.121,.023)
    }
    decal(lower.closePath(),s<0?1.236:1.259,s)
    for(const axle of [-4,-2.75,3.8]){
      part(new T.RingGeometry(.564,.594,24,1,0,pi).rotateY(s<0?pi:0)
        .translate(axle,.491,s*1.262),axle>0?0x8e4a32:wine)
    }
    // Flush body seams and side markers. No part spans an open doorway.
    for(const x of [-4.674,-2.104,-.201]){
      box(wine,x,.719,s*1.236,.013,.741,.008)
      box(steel,x-.053,.949,s*1.247,.061,.036,.016)
    }
    box(wine,-.997,.349,s*1.233,2.014,.04,.023)
    for(const x of [-1.745,1.824,4.104]){
      box(0xf4ad26,x,1.038,s*1.267,.154,.051,.015)
      box(0xffde84,x,1.046,s*1.277,.071,.017,.012)
    }
    for(const x of s>0?[.612,1.903,3.177]:[2.605]){
      box(0xca7f25,x,s>0?1.698:.939,s*1.262,.011,s>0?1.396:.258,.011)
    }
    if(s>0)box(0xcf8f2d,1.985,1.136,1.264,4.48,.014,.009)
    if(s<0)box(sun,5.588,.869,-1.225,.105,.558,.023)
    box(wine,-5.015,.329,s*1.229,1.238,.058,.032)
    for(let j=0;j<6;j++)box(coal,-5.168,1.363+j*.132,s*1.245,.771,.061,.036)
    if(s<0){
      box(trim,3.134,1.347,-1.221,1.509,.376,.041)
      box(0x424b54,3.134,1.369,-1.184,1.481,.307,.054)
      for(let j=0;j<16;j++)box(trim,3.36+j*.028,1.452,-1.153,.012,.067,.009)
      for(const x of [2.451,3.808]){
        box(steel,x,1.356,-1.142,.037,.317,.014)
        rod(trim,x,1.441,-1.133,.012,.021,0,pi/2)
      }
    }
    batch(s<0?bus:side,'A21 · '+(s<0?'kerb':'offside')+' apron')
  }
  for(const s of sides){
    const upper=new T.Shape().moveTo(-1.738,3.173).lineTo(5.586,3.173).lineTo(5.586,2.418)
      .lineTo(-.957,2.418).bezierCurveTo(-1.179,2.716,-1.444,2.957,-1.738,3.173)
    decal(upper.closePath(),s>0?1.259:1.239,s)
    const surround=new T.Shape().moveTo(5.217,4.55)
      .quadraticCurveTo(5.504,4.553,5.519,4.282).lineTo(5.592,3.027)
      .lineTo(5.383,3.169).lineTo(5.313,4.112)
      .quadraticCurveTo(5.301,4.365,5.073,4.37).lineTo(4.928,4.37).lineTo(4.928,4.55)
    decal(surround.closePath(),1.266,s)
    for(const x of [-4.661,-2.502,-.202,1.827,3.956])
      box(x< -1.2?wine:0xe19d29,x,2.796,s*1.263,.012,.733,.013)
    box(0xdc9326,2.075,3.162,s*1.263,7.126,.025,.013)
    box(sun,5.489,3.747,s*1.196,.144,1.231,.116,.081)
    box(trim,5.412,3.784,s*1.201,.047,1.222,.083,.081)
    box(sun,1.033,4.472,s*1.249,8.661,.148,.023)
    box(sun,1.019,4.573,s*1.187,8.632,.012,.122)
    box(coal,-.061,4.357,s*1.226,11.009,.113,.049)
    box(trim,-.061,3.199,s*1.223,11.099,.061,.047)
    box(red,-5.615,3.785,s*1.238,.21,1.211,.028)
    box(0xb8afa3,-.031,2.802,s*1.137,11.049,.636,.015)
    box(0x454853,-.037,2.521,s*1.134,11.039,.11,.013)
    box(trim,-.032,3.151,s*1.129,11.042,.061,.074)
    for(let j=0;j<9;j++)box(iron,-4.541+j*1.168,2.827,s*1.136,.011,.533,.015)
    const sweep=batch(deck,'A21 · '+(s>0?'offside':'kerb')+' upper trim')
    if(s>0)roof.add(sweep)
  }
  box(trim,5.629,2.767,0,.046,.815,2.384)
  box(trim,-5.713,2.791,0,.043,.544,2.025)
  box(trim,5.491,4.304,0,.03,.198,2.284)
  box(coal,5.486,2.876,.286,.013,.247,1.468)
  box(trim,5.48,2.905,-.784,.023,.355,.523)
  batch(deck,'A21 · destination cases')
  box(wine,5.709,.458,0,.141,.222,2.33)
  function nose(color:number,x:number,d:number,low:number,high:number,curve:number){
    const strip=new T.Shape().moveTo(-d,low+curve)
      .quadraticCurveTo(0,low-curve,d,low+curve).lineTo(d,high+curve)
      .quadraticCurveTo(0,high-curve,-d,high+curve).closePath()
    part(new T.ShapeGeometry(strip).rotateY(pi/2).translate(x,0,0),color)
  }
  box(wine,5.763,.778,0,.018,.635,2.297)
  nose(trim,5.78,1.188,.911,1.119,.184)
  nose(sun,5.783,.869,.586,.911,.089)
  nose(brass,5.786,.869,.533,.559,.089)
  box(trim,5.789,.424,0,.023,.151,1.102)
  box(steel,5.804,.424,0,.023,.125,.533)
  box(trim,4.029,2.141,.761,.044,.181,.856)
  for(const s of sides) {
    box(red,5.767,.84,s*.987,.049,.623,.326,0,s*.198)
    for(let i=0;i<3;i++){
      const z=s*(.95+i*.068),y=.649+i*.192
      rod(trim,5.786,y,z,.082,.046,pi/2)
      rod(steel,5.813,y,z,.069,.021,pi/2)
      rod(i===2?0xffaf38:0xfff3d7,5.832,y,z,.053,.019,pi/2)
    }
    box(trim,5.733,.944,s*1.13,.027,.317,.028)
    box(steel,-5.754,.767,s*1.142,.033,.425,.247)
    for(let i=0;i<3;i++)box(i===1?0xffbd42:0xcd263a,-5.78,.641+i*.147,s*1.142,.029,.109,.202)
    box(trim,-5.749,1.703,s*1.118,.056,.91,.137)
    box(red,-5.784,1.739,s*1.118,.015,.38,.089)
  }
  for(let i=0;i<11;i++)box(coal,-5.743,1.279+i*.078,0,.042,.049,1.903)
  box(steel,-5.751,.503,0,.052,.142,1.982)
  batch(bus,'A21 · lights and engine cover')

}

function fittings(b:CoachBuilder,bus:T.Group,deck:T.Group) {
  const {box,rod,batch}=b
  // Narrow kerbside luggage bay between the centre-door landing and front
  // axle. Three rails stay out of the passenger path, including stair access.
  for(const y of [.432,1.241,2.107]){
    box(steel,2.233,y,-.839,1.709,.046,.608)
    for(const z of [-1.134,-.538])rod(red,2.233,y+.036,z,.031,1.797,pi/2)
  }
  for(const x of [1.381,2.245,3.101])for(const z of [-1.099,-.543])
    rod(red,x,1.269,z,.031,1.766)
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const x=1.6+i*.421,y=.49+j*.807,h=[.563,.435,.591,.522][(i+j)%4]
    const tone=[0x274760,0xcc862c,0x655687,0x477870][(i+2*j)%4]
    box(tone,x,y+h/2,-.834,.351,h,.413)
    for(const s of sides){
      rod(trim,x+s*.117,y,-.829,.029,.368,0,pi/2)
      box(steel,x+s*.094,y+h+.041,-.823,.022,.088,.025)
      box(0x263543,x+s*.133,y+h/2,-.617,.018,h-.063,.022)
    }
    box(trim,x,y+h+.085,-.823,.219,.031,.04)
    box(i%2?0xf1d7a6:steel,x-.038,y+h*.75,-.608,.086,.117,.015)
    for(let k=0;k<3;k++)box(0x695e55,x-.052+k*.013,y+h*.741,-.598,.006,.047,.01)
    box(0x39333a,x,y+.061,-.832,.356,.034,.427)
    box(i%3?0xaa7649:0xb8b19a,x+.057,y+h*.49,-.621,.047,h,.037)
  }
  box(red,2.226,2.187,-.837,1.994,.125,.68)
  rod(steel,3.131,2.255,-.796,.094,.085)
  rod(trim,3.131,2.149,-.796,.066,.064)
  batch(bus,'A21 · luggage rack and suitcases')

  box(0xbab09e,1.934,2.654,.349,2.387,.425,.051)
  box(0xbab09e,3.131,2.654,.739,.047,.425,.787)
  box(0x544e45,1.934,2.872,.349,2.414,.049,.062)
  box(trim,.756,3.131,.349,.105,.171,.071)
  box(0xf65a39,.756,3.153,.303,.051,.051,.019)
  batch(deck,'A21 · stair guard and bell')

  // Keep roof trim, ceiling lights and the air-conditioning unit together
  // with the shared removable canopy during the boarding cutaway.
  const roof=deck.getObjectByName('canopy')!
  for(const x of [.754,1.95,3.117]){
    rod(red,x,3.668,.358,.027,.693)
    rod(red,x,4.131,.465,.027,.366,0,.693)
    rod(steel,x,4.285,.574,.053,.066)
    for(const y of [2.936,3.387])rod(wine,x,y,.353,.04,.068)
  }
  box(0xd6d0c4,-.082,4.384,0,11.085,.039,1.297)
  for(let i=0;i<6;i++)box(steel,-4.13+i*1.67,4.368,0,.017,.011,1.319)
  for(const s of sides){
    box(wine,-.072,4.363,s*1.012,10.978,.083,.332)
    box(iron,-.072,4.351,s*.648,10.995,.083,.138)
    for(let i=0;i<9;i++){
      const x=-4.814+i*1.137
      box(trim,x,4.302,s*1.021,.334,.053,.263)
      rod(steel,x-.071,4.273,s*1.021,.062,.024)
      rod(trim,x-.071,4.256,s*1.021,.048,.021)
      for(let k=0;k<4;k++)box(iron,x+.071,4.269,s*(.956+k*.041),.102,.023,.014)
      box(trim,x+.316,4.313,s*1.021,.141,.029,.055)
      box(steel,x+.145,4.281,s*.648,.023,.052,.132)
    }
  }
  box(steel,-1.467,4.603,0,3.897,.057,1.763)
  for(let i=0;i<18;i++)box(iron,-3.214+i*.201,4.639,0,.076,.018,1.417)
  box(steel,2.737,4.597,0,.974,.036,.956)
  box(0xb8d1cd,2.737,4.628,0,.791,.039,.833)
  const lining=batch(deck,'A21 · lighting and roof plant')
  roof.add(lining)
  for(const s of sides){
    box(0xffefd0,-.072,4.294,s*.648,10.891,.033,.108)
    for(let i=0;i<9;i++)rod(0xffe4b7,-4.885+i*1.137,4.247,s*1.021,.036,.013)
  }
  const lamps=batch(deck,'A21 · reading lights')
  lamps.material=new T.MeshBasicMaterial({vertexColors:true})
  lamps.castShadow=false
  roof.add(lamps)
}

export function airportCoach(bus:T.Group,deck:T.Group,side:T.Group,b:CoachBuilder){
  skin(b,bus,deck,side)
  fittings(b,bus,deck)
  labels(bus,deck,b)
}
