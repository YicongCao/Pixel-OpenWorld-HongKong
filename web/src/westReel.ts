import { actor } from './actor'
import { createTaxi } from './taxi'
import * as T from 'three'
import { type Art, label, Module, paint, print, repeated } from './art'
import { local, type Point } from './road'
import { austinRoad, museumDrive, westStop, westRing } from './westLayout'
import { kowloonLane } from './kowloonDriveLayout'

// This loop sees the same buildings from opposite sides. Section whole
// foreground buildings, not individual ribs of the flared museum cladding.
const solidFronts=new Set(['Hong Kong Palace Museum','Western crossing offices',
  'Conservation and Storage Facility','WKCDA Tower','M+ podium and tower','Museum Drive drop-off'])
export function westForeground(name:string,center:Point,viewer:Point,yaw:number){
  if(viewer.z<365 || viewer.z>580 || viewer.x< -303)return false
  if(name==='west · bridge · Nga Cheung Road')
    return viewer.x< -236 && viewer.z>361 && viewer.z<429
  if(!solidFronts.has(name.slice('west · '.length)))return false
  const dx=center.x-viewer.x, dz=center.z-viewer.z
  return dx*Math.sin(yaw)+dz*Math.cos(yaw)>0
}

const leaf=new T.IcosahedronGeometry(.5,1)
const pot='#918a7d', metal='#39484c'
const colors=['#c73146','#e57642','#f0bb52','#00a19e','#227cae','#de538e']
const glow='!#ffdf98'
const pole='#9baca3'
const lampForm=new T.SphereGeometry(.5,12,5,0,Math.PI*2,0,Math.PI/2)

function planter(m:Module,x:number,z:number,w:number){
  m.box(pot,x,.38,z,w,.77,1.38)
  m.box('#b9afa0',x,.79,z,w+.06,.09,1.44)
  m.box('#486744',x,.9,z,w-.14,.25,1.24)
  for(let i=0;i<w*2-1;i++){
    const u=x-w/2+.44+i*.5
    m.add(leaf,i%2?'#73974f':'#4e8445',u,1.13,z+.2*Math.cos(i),.87,.59+.29*Math.sin(i+2),1.05,0,i)
    if(i%3)m.add(leaf,i%2?'#ed9457':'#e8cf82',u,1.36,z+.34,.31,.26,.37,0,i)
  }
  m.box(glow,x,.67,z+.702,w-.4,.046,.04)
}

function approach(scene:T.Object3D,art:Art){
  const m=new Module()
  const stone=new T.MeshLambertMaterial({map:repeated(art.paving,7,4),color:'#cec6aa'})
  m.box(stone,0,.059,3.67,28,.23,16.54)
  // Museum Drive entrance. A deep recess behind the planted sign leaves
  // both the column spacing and the lamps legible in the side elevation.
  m.box('#2d373f',0,3.02,-4.58,26.7,6.09,.42)
  m.box('#83918a',0,6.51,-.24,27.4,.61,9.73)
  m.box('#4b5a64',0,5.17,-.18,27.48,1.98,9.71)
  m.box('#455652',0,6.87,-.01,27,.5,8.56)
  for(let j=-13;j<=13;j++){
    m.add(leaf,j%3?'#638246':'#7a994e',j,7.26,3.47,1.64,1.09+.31*Math.cos(j),1.62,.13,j)
    m.box('#889794',j,4.13,.21,.15,.17,8.52)
  }
  for(const x of [-12.86,-6.65,4.42,12.86]){
    m.box('#adb3a2',x,2.23,2.33,1.17,4.4,2.54)
    m.box('#68777a',x,.53,2.38,1.25,1.04,2.61)
    for(const side of [-1,1])m.box('#667677',x+side*.37,2.34,3.626,.044,3.48,.052)
  }
  for(const x of [-9.8,-4.2,-.94,2.32,7.18,10.45]){
    for(const sign of [-1,1])
      m.box('#c4c3ac',x+sign*.16,3.69,3.28,.039,.87,.045,0,0,-.38*sign)
    m.add(lampForm,'#dbccb0',x,3.17,3.28,1.14,.86,1.14)
    m.pipe('!#fff6c7',x,3.17,3.28,1.14,.13)
    m.box(glow,x,4,-.48,.22,.1,4.65)
    for(const d of [-1.3,1.3]){
      m.box('#637d83',x+d*.64,2,-4.19,1.59,3.81,.11)
      m.box('!#caa274',x+d*.64,3.72,-4.09,1.36,.13,.19)
    }
  }
  for(let i=0;i<12;i++){
    const x=-12.54+i*2.28
    for(const s of [-1,1]){
      const color=colors[(Math.floor((i+2)/2)+(s>0?2:0))%colors.length]
      m.box('!'+color,x,5.48+s*.58,4.73,2.29,1.17,.37)
    }
  }
  const title=print(label('M+','','#fffdfa','',161))
  m.panel(title,0,5.54,4.936,3.56,2.62)
  m.panel(print(label('視 覺 文 化 博 物 館','MUSEUM OF VISUAL CULTURE','#fffbea','',572)),7.06,5.56,4.937,7.42,1.55)
  m.panel(print(label('博 物 館 道','MUSEUM DRIVE','#fffae9','',458)),-7.58,5.55,4.937,5.89,1.47)
  for(const s of [-1,1]){
    planter(m,s*10.4,6.41,4.85)
    for(let i=0;i<4;i++){
      const x=s*(2.7+i*1.4)
      m.pipe(metal,x,.71,6.17,.17,1.22)
      m.pipe(glow,x,1.23,6.17,.19,.13)
    }
  }
  const taxi=createTaxi()
  taxi.position.set(-.75,.18,1.95)
  m.root.add(taxi)
  m.box('!#fff4ba',-.61,1.81,1.98,.48,.11,.45)
  for(const z of [1.32,2.58])m.box('!#ffe9b3',1.62,.86,z,.06,.15,.3)
  const p=local(westStop,-47.55,-11.58)
  m.finish(scene,'west · Museum Drive drop-off',p.x,p.z,westStop.yaw)
}

function artWalk(scene:T.Object3D,art:Art){
  const m=new Module()
  const stone=new T.MeshLambertMaterial({map:repeated(art.paving,9,2),color:'#dcc7a7'})
  m.box(stone,-7,.045,-14.3,48,.17,6.34)
  for(const u of [-27,-16,-2,6,15]){
    planter(m,u,-16,6.9)
    const v=-12.3
    m.pipe(metal,u,2.69,v,.136,5.52)
    m.pipe(pole,u,4.96,v,.221,.27)
    m.box(glow,u,5.27,v,.31,.47,.31)
    m.box(metal,u,5.58,v,.58,.14,.58)
    m.box(pole,u+1.04,4.83,v,2.29,.067,.069)
    const i=Math.round((u+27)/10)
    const banner=print(paint(80,160,c=>{
      c.fillStyle=colors[i];c.fillRect(0,0,80,160)
      c.fillStyle=colors[(i+2)%6];c.beginPath();c.arc(68,91,54,0,Math.PI*2);c.fill()
      c.fillStyle='#fae9bc';c.fillRect(0,25,27,91);c.fillRect(0,129,77,5)
      c.fillStyle=colors[(i+3)%6];c.fillRect(0,58,48,18)
    }))
    m.panel(banner,u+1.04,3.35,v,1.78,2.89)
  }
  m.box('#313f43',-8,2.23,-13.78,10.22,3.56,.43)
  m.box('#b23e36',-8,3.96,-13.78,10.27,.33,.47)
  m.panel(print(label('西 九 文 化 區','WEST KOWLOON CULTURAL DISTRICT','#fffadd','#94322f',647)),-8,3,-13.537,9.96,1.92)
  m.panel(print(label('藝術公園   Art Park    →','','#fff7e4','#263a3e',702)),-8,1.26,-13.536,8.85,1.14)
  m.finish(scene,'west · Art Park wayfinding',westStop.x,westStop.z,westStop.yaw)
}

export function westReel(scene:T.Object3D,art:Art){
  approach(scene,art)
  artWalk(scene,art)
  artistSquare(scene,art)
  courtyard(scene)
}

// Short spans of the white colonnade and the landscaped edge visible
// between the ICC and Museum Drive. Neither adds a crossing at road level.
const galleryWalk={x:-239.3,z:390.4,yaw:-1.18}
function artistSquare(scene:T.Object3D,art:Art){
  const m=new Module()
  const concrete=new T.MeshLambertMaterial({map:repeated(art.paving,8,3),color:'#c9bdb1'})
  m.box(concrete,0,.077,0,24,.22,8)
  m.box('#677a78',0,4.13,0,22,.26,4.64)
  m.box('#c3ccbf',0,4.39,0,22.24,.25,4.81)
  for(let j=-4;j<=4;j++){
    const x=j*2.65
    for(const s of [-1,1]){
      m.box('#dddace',x,2.16,s*2.1,.21,4.16,.24)
      m.box('#a1a79e',x,.4,s*2.1,.28,.54,.3)
    }
    m.box('#c5cbbf',x,3.95,0,.3,.22,4.55)
    m.box('!#fff4c7',x,3.86,0,.13,.09,3.82)
    if(Math.abs(j)>1)planter(m,x,2.8,2.59)
  }
  m.box('#36414c',0,3.36,2.26,7.79,1.04,.15)
  m.panel(print(label('藝術廣場天橋','ARTIST SQUARE BRIDGE','#fff9d8','#343e46',496)),0,3.36,2.35,7.4,.98)
  m.box(concrete,3,.016,.2,34,.1,17.6)
  for(let i=0;i<3;i++)planter(m,-9.64+7.36*i,6.83,6.83)
  for(const x of [-11.83,11.83]){
    m.pipe(metal,x,2.75,5.84,.117,5.54)
    m.box(glow,x,5.21,5.84,.52,.45,.52)
    m.box('#4d5554',x,5.51,5.84,.72,.15,.72)
  }
  m.finish(scene,'west · Artist Square walk',galleryWalk.x,galleryWalk.z,galleryWalk.yaw)

  // A row of low beds follows the sweep of the junction. Keep the
  // sightline to the elevated crossing and leave the ICC link open.
  const court=new Module()
  // A granite kerb and a run of lamps follow the raised garden beside
  // the mouth of the ICC slip. They do not straddle the merge.
  for(let j=0;j<8;j++){
    const z=358.4+2.52*j
    const x=-262-(z-358.4)*.29
    planter(court,x,z,2.59)
    if(j%3===1){
      court.pipe(metal,x,2.22,z,.17,4.52)
      court.pipe(glow,x,4.38,z,.47,.36)
      court.pipe('#7f8e83',x,4.6,z,.57,.09)
    }
  }
  for(let j=0;j<6;j++){
    const x=-287+j*5.7
    const z=423.9+Math.pow(j-3,2)*.33
    planter(court,x,z,5.61)
    if(!(j%2)){
      court.pipe(metal,x,2.79,z-.91,.14,5.72)
      court.box(metal,x,5.6,z-1.43,.26,.18,1.36)
      court.box(glow,x,5.49,z-1.72,.22,.08,.63)
    }
    for(let i=0;i<3;i++){
      const h=1.6+2.37*Math.cos(j*1.92+i*.32)**2
      court.add(leaf,i%2?'#335851':'#455e43',x+i*1.41-1.4,h*.44,z+2.4,3.72,h,3.69,0,i)
    }
  }
  const way=print(label('博物館道   Museum Drive','','#fff8dc','#20647c',836))
  const rail=print(label('九龍站   Kowloon Station','','#fff8dc','#226478',836))
  for(const i of [-1,1]){
    const z=425.5+.21*i
    court.panel(i<0?way:rail,-271,3.93,z,8.13,1.04,0,i<0?Math.PI:0)
    court.box(pole,-271+3.57*i,2.6,425.5,.14,4.7,.14)
  }
  court.box(metal,-271,3.93,425.5,8.34,1.22,.31)
  court.finish(scene,'west · Museum Drive planting')
}

function courtyard(scene:T.Object3D){
  const m=new Module()
  for(let j=0;j<13;j++) {
    const x=j*2.38-14.28
    m.box('#b2b4aa',x,2.11,0,2.34,3.92,4.26)
    m.box('#65726e',x,3.8,0,2.37,.39,4.41)
    for(const s of [-1,1]){
      m.box('#3b4e4c',x,2.17,s*2.15,2.09,2.54,.14)
      for(let k=-4;k<=4;k++)m.box('#91a6a0',x,2.14+.26*k,s*2.24,2.02,.09,.19)
      if(!(j%3))m.box(glow,x,3.71,s*2.25,1.41,.09,.19)
      planter(m,x,s*3.81,2.28)
    }
  }
  m.box('#546466',0,4.18,0,31.42,.38,5.28)
  m.box('#a6a79b',0,4.47,0,31.55,.23,5.51)
  m.box('#485c43',0,4.61,0,31.03,.24,5.32)
  for(let j=-22;j<=22;j++)m.add(leaf,j%2?'#3e6951':'#6c874b',j*.66,4.97,1.63*Math.sin(j),1.78,1.38,2.7,0,j)
  for(const x of [-14.2,-8,0,8,14.2]){
    for(const sign of [-1,1]) {
      m.box('#535853',x,.34,sign*5.85,.17,.86,.17)
      m.box(glow,x,.85,sign*5.85,.14,.21,.14)
    }
  }
  m.box('#a1977c',0,.014,0,33,.127,12.51)
  m.finish(scene,'west · Museum Drive service court',-217,517,-1.09)
}

// Pairs cross the colonnade and the recessed entrance. Wait for a photo at
// the museum mark, then turn together. Phases derive from the saved clock.
export function westVisit(time:number,index:number){
  const phase=(time+index*3.1)%40
  const t=phase<17?phase:phase<20?17:phase<37?37-phase:0
  return {u:(t-8.5)*(index===0?1.02:1.25),distance:(time-phase)*.85+(phase<20?t:34-t),
    moving:phase<17||phase>20&&phase<37,dir:phase<20?1:-1}
}

export function westEvening(scene:T.Object3D,art:Art){
  const g=new T.Group()
  g.name='west · Museum Drive evening'
  scene.add(g)
  const lights=new Module()
  const pool=new T.MeshBasicMaterial({map:paint(64,64,c=>{
    const gradient=c.createRadialGradient(32,32,0,32,32,32)
    gradient.addColorStop(0,'#ffc88165');gradient.addColorStop(1,'#fac47e00')
    c.fillStyle=gradient;c.fillRect(0,0,64,64)
  }),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const roadGlow=pool.clone()
  function add(p:Point,height:number,w:number,d:number,material=pool){
    lights.panel(material,p.x,height,p.z,w,d,-Math.PI/2)
  }
  // Layer light over the road texture without light sources in the
  // forward shader. Skip elevated spans: they have their own deck grade.
  for(const route of [austinRoad,museumDrive,westRing,kowloonLane]){
    let last=route[0]
    for(const p of route){
      if(p.x< -850 && p.z< -15 || p.z>158 && p.z<257 && p.x> -860 && p.x< -640)continue
      if(Math.hypot(p.x-last.x,p.z-last.z)<17)continue
      last=p
      add(local(p,0,route===kowloonLane?-.8:-2),.058,17,17,roadGlow)
    }
  }
  for(const u of [-57.4,-51.7,-44.7,-37.2])add(local(westStop,u,-8.37),.194,6.7,6.7)
  for(const u of [-26,-15,-2,6,16]){
    add(local(westStop,u,-12.63),.154,6.8,6.8)
    add(local(westStop,u,-4),.258,10.4,10.4)
  }
  for(const u of [-7,0,7])add(local(galleryWalk,u,0),.202,8,8)
  for(const u of [-12,0,12])add({x:-205+u,z:580.5},.256,9,9)
  lights.finish(g,'west · lamp pools')
  const casts=[galleryWalk, {...local(westStop,-47.55,-3.21),yaw:westStop.yaw},
    {x:-205,z:578.62,yaw:0}]
  const visitors=casts.map((p,i)=>{
    const pair=[0,1].map(j=>actor(g,art,(i+j)%4,1.64+.13*j))
    return {p,pair}
  })
  return (time:number,yaw:number,dusk:number,viewer?:Point)=>{
    g.visible=!!viewer && viewer.z> -35 && viewer.z<645 && viewer.x> -1100 && viewer.x< -94
    if(!g.visible)return
    pool.opacity=.04+.73*dusk
    roadGlow.opacity=pool.opacity*.41
    for(const [i,{p,pair}] of visitors.entries()){
      if(!viewer||Math.hypot(viewer.x-p.x,viewer.z-p.z)>89){
        for(const person of pair)person.hide()
        continue
      }
      const phase=westVisit(time,i)
      const face=phase.dir*Math.cos(yaw-p.yaw)
      for(const [j,person] of pair.entries()){
        const q=local(p,phase.u+(j-.5)*.94,j*.53-.21)
        person.mesh.material.emissiveIntensity=.21+.21*dusk
        person(q.x,q.z,(phase.moving?face:j-.5)>0?'right':'left',phase.distance+j*.3,
          phase.moving,i===2?.22:.18,yaw)
      }
    }
  }
}
