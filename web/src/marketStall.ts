import * as T from 'three'
import { Module, paint, seeded } from './art'
import { stallHooks, stallOrigin } from './stallLayout'

const {x:cx,z:cz}=stallOrigin
const steel='#98a4a8', shade='#393b47', rim='#d8c8ad', gold='#edb661'
const sides=[-1,1]
const bags=[
  ['#d74c40','#f27655','#832532','#ffe8a4'],
  ['#317f99','#5db9ba','#254553','#f9d282'],
  ['#e2a246','#f8ca75','#87443a','#fff3cb'],
  ['#86426f','#bf6894','#46273f','#edd4bf'],
]

function strut(m:Module,color:string,x1:number,y1:number,x2:number,y2:number,z:number,w:number) {
  const x=x2-x1,y=y2-y1
  m.box(color,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x,y)+.009,w,w,0,0,Math.atan2(y,x))
}

// Front pockets sit directly beneath the strip lamp. Keep this local light
// in the material so no additional light or shadow pass is needed.
const underLamp=new T.MeshBasicMaterial({color:'#f3e3d9'})

// The moving item and its counterpart on the peg use the same silhouette,
// colour, hardware and handle origin. No label or brand taken from a photograph.
export function marketBag(parent:T.Object3D,index:number,lit=false) {
  const m=new Module(),[leather,light,edge,thread]=bags[index]
  const w=[.248,.208,.253,.236][index], lip=[.208,.235,.23,.204][index]
  const bottom=[-.58,-.61,-.566,-.603][index],top=-.202
  const shell=new T.Shape()
  shell.moveTo(-lip,top)
  shell.lineTo(lip,top)
  shell.lineTo(w,bottom+.058)
  shell.quadraticCurveTo(w,bottom,w-.063,bottom)
  shell.lineTo(.063-w,bottom)
  shell.quadraticCurveTo(-w,bottom,-w,bottom+.058)
  shell.closePath()
  const body=new T.ExtrudeGeometry(shell,{
    depth:.152,bevelEnabled:true,bevelSegments:1,bevelSize:.017,bevelThickness:.016,curveSegments:3,
  })
  const finish=lit?new T.MeshLambertMaterial({color:leather,emissive:leather,emissiveIntensity:.52}):leather
  m.add(body,finish,0,0,-.076,1,1,1)
  for(const s of sides){
    strut(m,edge,0,-.003,s*.087,-.019,0,.033)
    strut(m,edge,s*.087,-.019,s*.122,-.071,0,.032)
    strut(m,edge,s*.122,-.071,s*.14,top,0,.033)
    m.box(gold,.14*s,top+.008,0,.059,.052,.059)
    m.box(edge,.14*s,top-.01,.073,.045,.086,.059)
    m.box(thread,s*.14,top-.026,.106,.021,.021,.012)
  }
  m.box(edge,0,top+.003,0,2*lip+.02,.026,.161)
  if(index===1||index===3){
    // Narrow travel pouch and striped carry-all.
    for(const s of sides)m.box(edge,s*.139,-.399,.101,.041,.37,.026)
    m.box(light,0,-.445,.108,.293,.19,.041)
    m.box(edge,0,-.365,.138,.312,.034,.02)
    m.box(gold,.089,-.395,.157,.029,.071,.019,0,0,-.39)
    if(index===3)for(let k=0;k<3;k++)m.box(thread,0,-.44-.039*k,.136,.276,.017,.015)
    else m.box(thread,-.086,-.474,.134,.074,.037,.016)
  }else{
    m.box(light,0,-.282,.099,.436,.141,.038)
    for(const s of sides) {
      strut(m,light,s*.2,-.32,0,-.392,.105,.065)
      strut(m,edge,s*.215,-.341,0,-.422,.133,.019)
      for(let k=0;k<4;k++)m.box(thread,s*(.062+.036*k),-.377+.014*k,.133,.018,.012,.017)
    }
    m.box(edge,0,-.421,.11,.102,.111,.041)
    m.box(gold,0,-.401,.154,.084,.065,.022)
    m.box(thread,0,-.39,.17,.052,.019,.014)
    if(index===2){
      for(const s of sides)m.box(edge,s*.161,-.498,.098,.034,.116,.028)
      m.box(gold,.226,-.329,.11,.024,.209,.022,0,0,-.18)
    }
  }
  const group=m.finish(parent,'Tung Choi · bag '+index)
  if(lit)for(const mesh of group.children){
    if(mesh instanceof T.InstancedMesh&&mesh.geometry.type==='BoxGeometry'){
      mesh.material=underLamp
      mesh.castShadow=false
    }
  }
  return group
}

const drainX=-1.71
function pitch(parent:T.Object3D){
  const m=new Module()
  // Worn corners left visible when the vendors roll the cabinets away.
  for(const s of sides)for(const k of sides){
    m.box('#cea75a',s*1.602,.225,-.127+k*.828,.446,.009,.05)
    m.box('#bd934a',s*1.797,.226,-.127+k*.681,.051,.009,.326)
    m.box('#71615b',s*1.797,.228,-.127+k*.759,.04,.01,.04)
  }
  m.box('#82796b',drainX,.225,.99,.379,.01,.412)
  m.box('#332e34',drainX,.232,.99,.315,.008,.369)
  for(let j=-3;j<=3;j++)m.box('#756e6b',drainX,.239,.99+j*.052,.291,.012,.024)
  m.box(shade,drainX,.241,.99,.025,.014,.35)
  m.finish(parent,'Tung Choi · pitch')
}

function cabinets(parent:T.Object3D){
  const base=new Module(),shut=new Module(),open=new Module()
  for(const side of sides){
    const x=side*.83,colour=side<0?'#246d78':'#406585'
    base.box(shade,x,.418,-.119,1.61,.071,1.266)
    base.box(colour,x,.685,-.157,1.551,.499,1.129)
    base.box('#252431',x,.672,.399,1.412,.43,.056)
    base.box(rim,x,.942,-.104,1.645,.09,1.33)
    base.box('#83533d',x,.897,.559,1.652,.054,.048)
    for(const s of sides){
      for(const b of sides){
        base.pipe('#2c2834',x+.648*s,.311,-.142+b*.489,.182,.08,Math.PI/2)
        base.box(steel,x+.648*s,.375,-.142+b*.517,.084,.123,.049)
        base.box(steel,x+.775*s,.666,-.142+b*.553,.054,.452,.057)
      }
      base.box(colour,x+.751*s,.67,.512,.092,.458,.107)
    }
    // Sliding slats on a mobile locker, recessed pockets behind them.
    for(let j=0;j<10;j++){
      const m=j>6?base:shut
      m.box(j%2?'#809397':'#869b9e',x,.478+j*.043,.52,1.407,.039,.05)
      m.box(steel,x,.491+j*.043,.552,1.402,.009,.019)
    }
    shut.box('#2f3d47',x,.517,.571,.322,.067,.047)
    shut.box(steel,x,.518,.593,.2,.023,.029)
    shut.box(gold,x,.462,.581,.052,.067,.035)
    for(let j=0;j<8;j++){
      const u=x-.579+j*.164,h=.189+(j%3)*.032
      open.box(['#bc8c5c','#406c79','#6c4653','#b55444'][j%4],u,.468+h/2,.475,.144,h,.123)
      open.box('#d6bd97',u,.547,.54,.058,.039,.014)
    }
    for(const s of sides)shut.box('#ad5434',x+.504*s,1.112,-.162,.061,.276,.895)
    shut.box('#7693a7',x,1.102,-.162,1.54,.235,.86)
    for(let j=0;j<4;j++)shut.box(j%2?rim:steel,x,1.104+j*.027,.277,1.49,.017,.016)
  }
  // Red extinguisher clipped to the aisle end of the first trolley.
  base.box(shade,-1.642,.612,.211,.128,.114,.083)
  base.pipe('#aa352a',-1.702,.602,.214,.131,.332)
  base.pipe('#db5741',-1.702,.781,.214,.095,.049)
  base.pipe(shade,-1.702,.827,.214,.044,.055)
  base.box(shade,-1.683,.864,.214,.151,.035,.04)
  base.box(rim,-1.702,.623,.278,.086,.092,.009)
  base.box(shade,-1.786,.686,.214,.021,.274,.027,0,0,-.103)
  for(let j=0;j<4;j++)shut.pipe(j%2?steel:shade,0,1.016,-.731+.064*j,.058,3.42,0,Math.PI/2)
  trays(open)
  return {
    base:base.finish(parent,'Tung Choi · mobile counters'),
    shut:shut.finish(parent,'Tung Choi · packed rails'),
    open:open.finish(parent,'Tung Choi · locker pockets'),
  }
}

const wallets=['#b86d45','#837995','#3e7892','#d9ab60','#903e41','#46786e','#e0bb9e','#614051']

function rack(parent:T.Object3D) {
  const m=new Module()
  // Recessed wire wall behind the hooks. The two shelf ends turn forward.
  m.box('#3a4855',0,1.723,-.784,3.34,1.557,.061)
  for(let i=-12;i<=12;i++)m.box('#526477',i*.13,1.737,-.736,.018,1.479,.018)
  for(let i=0;i<11;i++)m.box('#4b6271',0,1.033+i*.139,-.718,3.266,.017,.018)
  for(const s of sides) {
    for(const v of [-.813,.39]){
      const h=v<0?2.408:2.208
      m.box(shade,s*1.705,.22+h/2,v,.064,h,.063)
      m.box(steel,s*1.702,.22+h/2,v+.029,.032,h,.021)
      m.box(shade,s*1.705,.24,v,.153,.04,.167)
      for(const y of [.831,2.19,2.413])m.box('#a46442',s*1.706,y,v,.089,.051,.082)
    }
    m.box(shade,s*1.701,2.344,-.118,.063,.064,1.421)
    m.box('#255173',s*1.673,1.679,-.227,.041,1.447,1.08)
    for(let h=0;h<5;h++){
      const y=1.063+h*.236
      m.box(steel,s*1.576,y,-.166,.192,.04,1.036)
      for(let i=0;i<4;i++){
        const z=.216-.25*i
        m.box(wallets[(h*3+i)%8],s*1.571,y+.119,z,.164,.172,.226)
        m.box(gold,s*1.482,y+.145,z,.017,.025,.167)
      }
    }
    // Triangular braces and the drop fittings of the light strip.
    strut(m,steel,s*1.707,2.051,s*1.414,2.34,.387,.047)
  }
  m.box(shade,0,2.342,.177,3.455,.082,.061)
  m.box(steel,0,2.329,.198,3.395,.033,.049)
  m.box('#444757',0,2.312,.446,2.552,.072,.126)
  m.box('!#ffe8b9',0,2.282,.462,2.448,.046,.118)
  for(const s of sides)m.box(shade,s*1.108,2.343,.314,.046,.047,.319)
  for(const hook of stallHooks){
    const x=hook.x-cx
    m.box(steel,x,2.22,.177,.037,.25,.046)
    m.box(steel,x,2.084,.258,.032,.033,.211)
    m.box(gold,x,2.104,.356,.039,.067,.037)
    m.box('#e6c19c',x,2.208,.217,.087,.046,.027)
  }
  m.finish(parent,'Tung Choi · hanging rail')
}

// Fixed trays remain visible on a foreground cutaway. They never hold an
// extra copy of any of the bags transferred from the trolley.
function trays(m:Module){
  const rand=seeded(296)
  for(let tier=0;tier<2;tier++){
    const y=1.007+.216*tier
    m.box('#372b34',0,y,-.31,2.93,.052,.427)
    m.box('#b07f5c',0,y+.006,-.092,2.931,.036,.032)
    if(tier)for(const s of sides)m.box('#784536',s*1.447,1.113,-.312,.035,.219,.416)
    for(let i=0;i<14;i++){
      const x=(i-6.5)*.203,h=.144+.043*rand()
      m.box(wallets[(i+6*tier)%8],x,y+h*.5+.027,-.221,.188,h,.228,-.049)
      m.box('#e7bb80',x,y+h*.671,-.102,.075,.015,.019)
    }
  }
  for(const s of sides){
    const x=s*.787
    m.box('#673d35',x,1.021,.322,1.458,.082,.439)
    for(let i=0;i<2;i++)for(let j=0;j<6;j++){
      const u=x+.229*(j-2.5),v=.424-.199*i,y=1.102+i*.039
      m.box((i===0?'!':'')+wallets[(3*j+5*i+(s>0?0:2))%8],u,y,v,.217,.098,.183,.151)
      m.box(rim,u,y+.025,v+.09,.162,.017,.019,.151)
    }
    m.box('#ad6248',x,1.063,.541,1.483,.068,.037)
  }
  for(const s of sides){
    const card=new T.MeshBasicMaterial({map:paint(76,46,c=>{
      c.fillStyle=s<0?'#c14d36':'#efbe5b';c.fillRect(0,0,76,46)
      c.strokeStyle=s<0?'#f2bf68':'#ac422e';c.lineWidth=2;c.strokeRect(3,3,70,40)
      c.fillStyle=s<0?'#fff0ba':'#692333';c.font='900 35px sans-serif';c.fillText(s<0?'$38':'$88',7,36,63)
    })})
    const x=s<0?-1.356:1.201
    m.box(shade,x,1.14,.551,.052,.187,.042)
    m.box('#763b31',x,1.202,.551,.344,.21,.042)
    m.panel(card,x,1.203,.575,.339,.203)
  }
}

// Blue and white striped fly with a rolled hem and two drop corners.
function canvas(parent:T.Object3D){
  const map=paint(288,160,c=>{
    const rand=seeded(84)
    for(let i=0;i<36;i++){
      const x=i*8
      c.fillStyle=i%2?'#dce1cf':'#3486b0'
      c.fillRect(x,0,8,160)
      c.fillStyle=i%2?'#45608437':'#21466884'
      c.fillRect(x,0,1,160)
      for(let j=0;j<160;j+=4){
        c.fillStyle=rand()>.5?'#31396811':'#fbecca24'
        c.fillRect(x+Math.floor(rand()*5),j,3,2)
      }
    }
    for(const y of [1,57,125,153]){
      c.fillStyle='#21375473';c.fillRect(0,y,288,2)
      c.fillStyle='#faf5d974';c.fillRect(0,y+2,288,1)
    }
    for(let i=0;i<12;i++){
      c.fillStyle='#244465';c.fillRect(i*24+4,155,4,4)
      c.fillStyle='#e4b477';c.fillRect(i*24+5,156,2,2)
    }
  })
  const cloth=new T.MeshLambertMaterial({map,side:T.DoubleSide})
  const top=new Module()
  const canvas=new T.PlaneGeometry(3.636,1.986,32,6)
  const pos=canvas.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getY(i)
    pos.setZ(i,.012-Math.abs(Math.sin(x*1.844))*(.069-.052*z*z)+Math.sin(14*x)*.007)
  }
  canvas.computeVertexNormals()
  top.add(canvas,cloth,0,.008,.943,1,1,1,-Math.PI/2)
  for(const x of [-1.702,0,1.702]){
    top.box(steel,x,-.035,.938,.052,.047,1.985)
    top.box('#cad6cf',x,.034,.938,.026,.017,1.982)
  }
  // The leading edge doubles as a shallow channel pitched towards one spout.
  strut(top,shade,-1.781,-.064,1.787,-.018,1.939,.072)
  strut(top,steel,-1.781,-.029,1.787,.017,1.98,.026)
  top.box('#677c84',drainX,-.095,1.952,.101,.093,.131)
  top.box(shade,drainX,-.151,1.952,.065,.044,.074)
  for(let i=-5;i<=5;i++)top.box(rim,.33*i,-.044,1.922,.024,.075,.124)
  for(const s of sides){
    top.box(shade,.641*s,-.093,1.913,.992,.07,.075)
    top.box('!#ffda8c',.641*s,-.13,1.933,.914,.043,.045)
  }
  const roof=top.finish(parent,'Tung Choi · rain fly',0,-.953)
  roof.position.y=2.655
  const skirt=new Module(),stays=new Module()
  for(const s of sides){
    skirt.box(cloth,s*1.642,-.5,1.901,.342,1,.029)
    skirt.box('#2d6082',s*1.642,-.966,1.903,.349,.069,.036)
    stays.box(steel,s*1.705,.5,0,.041,1,.041)
  }
  const hem=skirt.finish(roof,'Tung Choi · corners')
  const props=stays.finish(parent,'Tung Choi · canopy stays',0,.39)
  props.position.y=2.405
  return {roof,hem,props}
}


function runoff(parent:T.Object3D) {
  // The spout revolves with the fly, the grate does not. Moving drops and
  // splashes share one draw and follow the absolute clock across reloads.
  const water=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:'#a4d1e3'}),18)
  water.name='Tung Choi · runoff'
  water.frustumCulled=false
  water.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(water)
  const matrix=new T.Matrix4()
  return (time:number,rain:number,angle:number)=>{
    water.visible=rain>.02&&parent.visible
    if(!water.visible)return
    const c=Math.cos(angle),s=Math.sin(angle)
    const y=2.655-.173*c-1.952*s,z=-.953-.173*s+1.952*c
    water.count=6+Math.round(12*rain)
    for(let i=0;i<water.count;i++){
      const t=(time*1.37+i*.618034)%1,side=(i%3-1)*.013
      if(t<.885){
        const a=t/.885
        const h=.023+.079*a*rain
        matrix.makeScale(.017,h,.016).setPosition(drainX+side,y-a*a*(y-.256-h/2)-h/2,z)
      }else{
        const a=(t-.885)/.115
        matrix.makeScale(.029,.016,.028).setPosition(
          drainX+Math.cos(9*i)*a*.164,.258+.319*a*(1-a),z+Math.sin(9*i)*a*.137)
      }
      water.setMatrixAt(i,matrix)
    }
    water.instanceMatrix.needsUpdate=true
  }
}

// The caller owns the schedule and stock ledger. Passing the same snapshot
// must reproduce the same stall immediately, even after leaving Mong Kok.
export function marketStall(parent:T.Object3D) {
  const root=new T.Group()
  root.name='Tung Choi · east bag stall'
  root.position.set(cx,0,cz)
  parent.add(root)
  pitch(root)
  const lockers=cabinets(root)
  const display=new T.Group()
  display.name='Tung Choi · assembled stall'
  root.add(display)
  rack(display)
  const {roof,hem,props}=canvas(display)
  const drain=runoff(display)
  const goods=stallHooks.map(({x,y,z},i)=>{
    const bag=marketBag(display,i,true)
    bag.position.set(x-cx,y,z-cz)
    return bag
  })
  return (p:{x:number,z:number,y?:number},yaw:number,time:number,open:boolean,rain:number,
          stock:number,packing=false)=>{
    const x=cx-p.x,z=cz-p.z
    root.visible=x*x+z*z<24*24
    if(!root.visible)return
    lockers.base.visible=open||packing
    lockers.open.visible=open
    lockers.shut.visible=!open&&packing
    // From the outer pavement cut only the tall display crossing the camera
    // ray. The low cabinet is still visible, as it is on the adjacent stalls.
    const s=Math.sin(yaw),c=Math.cos(yaw)
    const depth=x*s+z*c,side=Math.abs(x*c-z*s)
    display.visible=open&&!(depth>0&&depth<5.6&&side<2.56&&(p.y??.22)<2.2)
    const wet=Math.min(1,Math.max(0,rain))
    const angle=.027+.102*wet
    roof.rotation.x=angle
    props.scale.y=.218-1.343*Math.tan(angle)
    // Keep the seller's 1.99 m clearance at both ends of the counter.
    hem.scale.y=.057+.11*wet
    for(let i=0;i<goods.length;i++)goods[i].visible=open&&i<Math.floor(stock)
    drain(time,wet,angle)
  }
}
