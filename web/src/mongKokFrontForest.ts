import * as T from 'three'
import { Module, label, paint, print, seeded } from './art'
import { frontGlass } from './facade'
import { canopy, reflectedLight, shutters } from './mongKokFront'
import { trainer } from './mongKokShops'
import { nightfall } from './solar'

const dark='#282831', bronze='#a17b54',silk='#d0b688',steel='#9b9892',half=Math.PI/2
const x0=-971.23,z0=-282.035,y0=3.82
const leaf=new T.IcosahedronGeometry(.5,0)
const sides=[-1,1]

// Both directories confirm the floor and suite numbers. The kiosk lists
// tenants without assigning each an unverified door on the open terrace.
function directory(){
  return print(paint(224,384,c=>{
    c.fillStyle='#282627'; c.fillRect(0,0,224,384)
    c.fillStyle='#f2d8ad';c.font='bold 28px Arial'
    c.fillText('THE FOREST',16,39,192)
    c.fillRect(16,52,192,3)
    c.font='bold 67px Arial';c.fillText('1/F',15,126)
    for(const [i,[n,name]] of [['101','ASICS'],['102–105','C.P.U.'],['109A','Crocs'],['110–111','Starbucks'],['112','MIZUNO'],['113','StockX']].entries()){
      const y=164+37*i
      c.fillStyle='#eccf98';c.font='18px Arial';c.fillText(n,18,y,71)
      c.fillStyle='#f6eee1';c.font='bold 21px Arial';c.fillText(name,102,y,108)
      c.fillStyle='#675848';c.fillRect(17,y+10,190,2)
    }
  }))
}

export function upperEntrance(scene:T.Object3D,oak:T.Material){
  const m=new Module(),random=seeded(1302)
  // Cut the wall back from the first-floor rail. Lower landing and glass
  // vestibule meet flush. The second escalator rises to the left.
  const light=new T.MeshBasicMaterial(),glass=frontGlass('#d4e3e2')
  const back=new T.MeshBasicMaterial()
  m.box(dark,0,-.132,-.547,5.973,.231,1.392)
  m.box(oak,0,-.027,-.573,5.936,.064,1.378)
  m.box('#3d3533',0,.012,-.023,1.81,.023,.939)
  for(let i=0;i<15;i++)m.box('#89786b',0,.027,-.403+i*.055,1.718,.009,.017)
  m.box(back,0,1.12,-1.044,5.971,2.223,.093)
  for(let i=0;i<19;i++)m.box('#695344',(i-9)*.309,1.027,-.973,.061,1.997,.057)
  for(const s of sides){
    const u=1.683*s
    m.box(bronze,2.87*s,1.158,-.506,.16,2.32,1.152)
    m.box(dark,u,1.057,-.617,1.694,2.11,.211)
    m.box(oak,u,1.096,-.488,1.572,1.791,.051)
    for(let j=0;j<4;j++){
      const y=.265+j*.435
      m.box('#bcac8e',u,y,-.288,1.588,.049,.383)
      m.box(light,u,y-.035,-.132,1.51,.021,.036)
      for(let k=-1;k<=1;k++)trainer(m,u+k*.504,y+.032,-.247,(j+k+2+s)%6,1.06)
    }
    m.panel(glass,u,1.014,-.05,1.65,1.988)
    for(const t of sides)m.box(bronze,u+t*.822,1.031,-.027,.077,2.064,.14)
    m.box(steel,s*.401,1.041,-.39,.037,2.052,.042)
    m.panel(glass,s*.402,1.041,-.412,.802,2.02)
    m.box(silk,s*.091,1.014,-.328,.035,.626,.051)
    for(const y of [.75,1.285])m.box(steel,s*.091,y,-.366,.035,.03,.091)
    m.box('#6c6358',s*.401,.821,-.384,.782,.061,.043)
    for(let i=0;i<3;i++)m.box(oak,s*(2.591+.101*i),1.119,-.016,.066,2.268,.13)
  }
  m.box(dark,0,2.136,-.227,5.95,.312,.655)
  m.box(light,0,1.967,-.081,5.77,.042,.1)
  m.box('#5b4030',0,2.32,-.17,5.927,.545,.495)
  for(let j=0;j<43;j++)m.box(oak,(j-21)*.136,2.328,.108,.096,.533,.116)
  m.box(dark,0,2.333,.164,3.891,.57,.09)
  m.panel(print(label('THE FOREST','','#f7e2b8','',624)),0,2.331,.223,3.678,.472)
  for(let i=-2;i<=2;i++){
    m.box(bronze,i*1.212,2.751,-.151,.081,.083,.949)
    m.box(steel,i*1.212,2.898,-.17,.056,.07,.921,.369)
    m.box(dark,i*1.212,2.738,.301,.261,.097,.123)
    m.box(light,i*1.212,2.673,.306,.239,.027,.089)
  }
  const runoff=canopy(m,0,3.152,.553,5.928,.968,2.83)
  const gate=shutters(m.root,[[0,1.697]],1.965,-.114)
  const board=directory()
  m.box(dark,2.434,1.017,.146,.808,1.749,.156)
  m.panel(board,2.434,1.053,.23,.762,1.485)
  for(const d of sides)m.box(silk,2.434+d*.418,1.015,.158,.032,1.774,.164)
  m.box(steel,2.434,.164,.158,.871,.124,.284)
  for(const [u,v] of [[-2.491,.249],[1.785,.227]]){
    m.pipe('#433733',u,.236,v,.408,.448)
    for(let i=0;i<15;i++){
      const a=i*2.39
      m.add(leaf,['#4a7851','#789d55','#416649'][i%3],u+.162*Math.cos(a),.613+.074*random(),v+.125*Math.sin(a),
        .185,.239+.369*random(),.135,.78*Math.sin(a),a,.176+.521*random())
    }
  }
  const wash=reflectedLight('#f6c486'),spec=reflectedLight('#a6d0e3',true)
  for(const d of [-1,0,1]){
    m.panel(wash,1.75*d,.043,.28,2.385,2.37,-half)
    m.panel(spec,1.53*d,.035,.932,1.367,2.873,-half)
  }
  // Keep lighting close to the sign and off the moving treads.
  m.finish(scene,'THE FOREST · first floor',x0,z0).position.y=y0
  return (hour:number,t:number,wet:boolean,visible:boolean)=>{
    if(!visible)return
    const open=T.MathUtils.smoothstep(hour,10.86,11)*(1-T.MathUtils.smoothstep(hour,21.01,21.16))
    const night=nightfall(hour)
    gate(1-open)
    back.color.set(open>.5?'#bc8454':'#33313d')
    light.color.set('#ffe9bd').multiplyScalar(.227+1.17*open)
    board.color.setScalar(.521+.48*open)
    wash.opacity=(.08+.352*night)*(.23+.77*open)
    spec.opacity=(.084+.225*night)*(.28+.72*open)
    spec.visible=wet
    runoff(t,wet,hour)
  }
}

// Light falls onto the garden side from the upper windows. Stagger occupied
// bays and give the warm interiors a rail, return and individual blind.
export function terraceWindows(m:Module){
  const slots=[0,1,2].map(()=>new T.MeshBasicMaterial())
  const shine=reflectedLight('#ffcb83'),drops=reflectedLight('#91b6d7',true)
  const pruned=new T.IcosahedronGeometry(.5)
  for(let i=0;i<5;i++){
    const x=-977.72+i*3.329
    for(let j=0;j<3;j++){
      const u=x+(j-1)*.914
      if((i+j)%4===2)continue
      m.box(slots[(i+j)%3],u,7.983,-288.171,.781,2.572,.053)
      m.box('#574839',u-.16,7.49,-288.061,.047,1.821,.058)
      m.box('#786659',u,8.117,-288.05,.796,.066,.09)
      for(let k=0;k<(j===1?7:2);k++)m.box(steel,u,9.191-k*.105,-288.066,.772,.062,.093,.287)
    }
    m.panel(shine,x,6.142,-285.424,3.573,3.787,-half)
    for(let j=0;j<5;j++){
      const u=x+(j-2)*.485
      m.panel(drops,u,6.156,-285.002,.489,2.988,-half)
      if(u>-974.3&&u< -966.42)m.add(pruned,j%2?'#86a86f':'#649456',u,7.26+.12*Math.sin(j*3+i),-287.516,.323,.237,.518,.478,j,.478)
    }
  }
  return (h:number,wet:boolean)=>{
    const night=nightfall(h)
    for(const [i,lamp] of slots.entries()){
      const lit=T.MathUtils.smoothstep(h,16.9+i*.73,17.26+i*.73)*(1-T.MathUtils.smoothstep(h,23.67-i*.97,23.93-i*.97))
      lamp.color.set('#343f45').lerp(bulbs[i],lit)
    }
    shine.opacity=.048+night*(h<7||h>23.45?.066:.184)
    drops.visible=wet
    drops.opacity=.11+.136*night
  }
}
const bulbs=['#b58258','#c8a472','#906757'].map(c=>new T.Color(c))

export function courtDetails(scene:T.Object3D,oak:T.Material){
  const m=new Module(),light=new T.MeshBasicMaterial(),board=directory()
  // Vertical wood piers and bronze sign carrier at the paired flights.
  m.box(dark,-960.894,2.767,-277.906,2.337,5.119,.346)
  for(let i=0;i<14;i++)m.box(oak,-961.916+.155*i,2.747,-277.695,.106,4.983,.105)
  m.box(dark,-961.106,1.686,-277.544,1.084,2.309,.157)
  m.panel(board,-961.106,1.679,-277.446,1.007,2.198)
  for(const s of sides)m.box(silk,-961.106+.554*s,1.673,-277.514,.037,2.316,.182)
  m.box(light,-961.106,2.869,-277.443,1.131,.043,.18)
  m.box(dark,-960.876,4.149,-277.633,2.311,.726,.358)
  m.panel(print(label('1/F · 2/F','THE FOREST','#f4eadb','',343)),-960.878,4.142,-277.436,2.131,.611)
  const halo=reflectedLight('#ffdc99'),wetGlow=reflectedLight('#9abac7',true)
  const ground=new Module()
  ground.panel(halo,-961.021,.275,-277.094,3.41,2.025,-half)
  ground.panel(wetGlow,-961.077,.269,-276.181,2.483,4.332,-half)
  ground.finish(scene,'THE FOREST · threshold')
  m.finish(scene,'THE FOREST · courtyard',0,-.592)
  return (hour:number,rain:boolean)=>{
    const dark=nightfall(hour),on=hour>8&&hour<23.24
    light.color.setScalar(on?1.18:.08)
    halo.opacity=(.09+.28*dark)*(on?1:.13)
    wetGlow.visible=rain
    wetGlow.opacity=.087+.14*dark
  }
}
