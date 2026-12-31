import * as T from 'three'
import {Module,paint,repeated,seeded,type Art} from './art'
import {islandIllumination} from './islandIllumination'
import {frontGlass} from './facade'
import {expoPaths} from './expoLayout'
import {gap,local} from './road'
import {nightfall} from './solar'
import type {Game} from './journey'

const half=Math.PI/2,cream='#d5cbb9',grey='#748181',ink='#303942'
const fine=new T.IcosahedronGeometry(.5,0)
const round=new T.CylinderGeometry(.5,.5,1,24)
const pair=[-1,1]

function materials(art:Art){
  const foyer=islandIllumination()
  const lamp=new T.MeshBasicMaterial(),room=new T.MeshLambertMaterial({color:'#859599',emissive:'#e6b376'})
  const tile=new T.MeshLambertMaterial({map:repeated(art.paving,5,3),color:'#b2b6ad'})
  const glass=frontGlass('#89c5ce')
  const update=(h:number,wet:number)=>{
    const t=nightfall(h)
    foyer.update(t)
    lamp.color.set('#ffdfa4').multiplyScalar(.65+.84*t+.15*wet)
    room.emissiveIntensity=.07+t*.75
  }
  return {lamp,room,tile,glass,update,foyer}
}
type Finish=ReturnType<typeof materials>
type Part=(m:Module,name:string,range?:number,cut?:boolean)=>void

// Rounded mosaic bench around each planter. Branches and flowers share two
// low-poly meshes with the pergola and the edges of the podium.
function tree(m:Module,x:number,y:number,z:number,palm=false){
  for(const [dy,d,h,c] of [[.16,1.56,.32,grey],[.38,2.63,.17,'#b5b2a6'],
    [.53,1.84,.25,'#dbd9c9'],[.68,1.69,.13,'#3c5b35']] as const)m.add(round,c,x,y+dy,z,d,h,d)
  m.pipe('#755943',x,y+2.14,z,.24,3.1)
  for(let i=0;i<11;i++){
    const a=i*2.4,b=i%3
    const dx=Math.cos(a),dz=-Math.sin(a)
    m.add(fine,b===1?'#7f993c':'#547e45',x+dx*.61,y+.795,z+dz*.61,.56,.44,.52)
    m.add(fine,['#366b56','#578c56','#789842'][b],x+dx,y+3.57+b*.39,z+dz,
      palm?3.19:2.43,palm?.39:2.18,palm?.78:2.53,.12,a,palm?-.31+b*.21:0)
  }
}

// The western end of the old wing adjoins the existing Harbour Road entrance.
// The drive is set back under the upper floors, clear of the public path.
function oldWing(place:Part,f:Finish){
  const m=new Module(),tower=new Module(),glazing=new Module()
  m.box(f.tile,901.63,.086,-7.43,32.41,.211,22.79)
  m.box('#5f5a51',900.51,6.019,-7.45,29.78,12.04,22.89)
  m.box(ink,915.66,3.11,-7.36,.582,5.8,22.736)
  m.box(cream,916.68,6.163,-7.47,2.43,.729,22.92)
  for(const z of [-17.67,-12.48,-7.29,-2.1,3.017]){
    m.pipe('#b0a796',917.03,3.055,z,.813,5.781)
    m.pipe('#726d66',917.03,.55,z,.913,.704)
    m.pipe('#a4957d',917.03,5.472,z,1.494,.643)
    for(let k=0;k<3;k++)m.pipe(f.lamp,917.29,5.754,z-.89+k*.836,.146,.111)
  }
  for(let j=0;j<14;j++){
    const z=-18.08+1.555*j
    m.box('#835f4e',915.975,1.92,z,.16,3.38,1.499)
    m.box(j===11?f.room:'#42525a',916.014,2.49,z,.177,2.902,1.387)
    m.box('#977945',916.242,1.641,z+.48,.068,.92,.062)
    m.box('#aebfb9',916.103,4.956,z,.253,1.652,.07)
    m.box('#455655',916.041,.504,z,.177,.59,1.432)
    m.box(grey,916.151,3.73,z,.075,.117,1.505)
  }
  for(const z of [-14.32,-6.45,1.47])m.box(f.lamp,916.362,4.846,z,.18,.116,3.885)
  glazing.panel(f.glass,916.185,2.896,-7.52,21.869,5.374,0,half)
  // Blue-green suspended glazing across the restaurant, in front of a lit interior.
  m.box('#394e59',915.747,9.224,-7.444,1.12,5.627,22.878)
  for(let k=0;k<15;k++){
    const z=-18.145+1.522*k
    m.box(k%5<2?f.room:'#507581',916.352,9.339,z,.087,3.104,1.488)
    m.box('#263435',917.358,9.146,z-.751,.17,5.33,.066)
    m.box('#63898b',917.543,11.1,z,.393,1.448,1.407)
    m.box('#434643',916.79,7.614,z,.843,.112,.388)
    m.pipe('#90715b',916.77,7.31,z,.108,.56)
    m.pipe(f.lamp,916.929,10.64,z,.36,.21)
  }
  glazing.panel(f.glass,917.459,9.21,-7.484,22.841,5.575,0,half)
  for(const y of [6.708,10.338,11.878])m.box('#a5b4ab',917.358,y,-7.483,.61,.1,22.855)
  // Return facing the plaza, with a recessed and shaded entrance bay.
  m.box(ink,900.99,7.088,3.986,28.782,8.198,.072)
  for(let j=0;j<13;j++){
    const x=887.808+j*2.18
    m.box('#536e72',x,6.337,4.064,2.108,6.127,.106)
    m.box(cream,x-1.066,6.138,4.227,.154,5.514,.346)
    m.box(f.lamp,x,8.707,4.526,1.21,.053,.12)
  }
  m.box('#9d9281',900.96,9.021,4.114,28.77,.516,1.419)
  for(const x of [889.53,895.87,902.21,908.55,914.89])m.pipe('#c6bdad',x,5.965,4.467,.739,5.608)
  place(m,'港灣道 · 西翼')
  place(glazing,'港灣道 · glass',50)
  // The two stepped wings have separate rooflines over the common podium.
  const rand=seeded(280004)
  for(const [cx,cz,w,d,n] of [[901.222,-7.417,31.288,22.842,5],
    [911.824,-7.954,8.719,20.927,15],[894.339,-8.782,15.981,19.193,11]]){
    const y=n===5?11.963:26.763,h=2.966
    tower.box('#465c69',cx,y+n*h/2,cz,w,n*h,d)
    for(let i=0;i<n;i++){
      const level=y+i*h
      tower.box('#978f81',cx,level+.271,cz,w+.28,.61,d+.28)
      tower.box('#c7c2ae',cx,level+.608,cz,w+.315,.098,d+.315)
      if(i%3===1)tower.box('#607686',cx,level+1.86,cz,w+.016,2.263,d+.016)
      for(let j=0;j<8;j++)if(rand()<.26)tower.box(f.room,cx+w*(j-3.5)/8,level+1.754,cz+d/2,w/8-.067,1.983,.064)
      for(let j=0;j<10;j++)if(rand()<.2)tower.box(f.room,cx+w/2,level+1.809,cz+d*(j-4.5)/10,.071,2.061,d/10-.084)
    }
    for(let j=0;j<=10;j++){
      tower.box('#849396',cx+w/2,y+n*h/2,cz+d*(j-5)/10,.072,n*h,.058)
      tower.box('#839194',cx+w*(j-5)/10,y+n*h/2,cz+d/2,.05,n*h,.075)
    }
    tower.box('#bcb5a8',cx,y+n*h+.315,cz,w+.256,.748,d+.261)
  }
  place(tower,'會景閣 · 君悅',136)
}

// The deck narrows along the same control points as expoStreet. Its lip
// meets the public walk just inside the kerb, below its z-fighting margin.
function plaza(place:Part,f:Finish){
  const base=new Module(),p=expoPaths[6]
  base.box('#86887e',892.141,1.45,22.951,15.448,3.092,37.008)
  base.box('#719050',892.141,3.081,22.951,15.463,.308,37.031)
  p.slice(1).forEach((b,i)=>{
    const a=p[i],length=gap(a,b)
    if(Math.abs(a.z-b.z)<.1)return // The first short landing approaches from the road.
    const q={x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw:Math.atan2(a.z-b.z,b.x-a.x)}
    const v=local(q,0,10.586)
    base.box('#948c78',v.x,1.469,v.z,length+3.098,3.132,16.162,0,q.yaw)
    base.box(f.tile,v.x,3.187+i*.002,v.z,length+2.96,.104,16.159,0,q.yaw)
    const edge=local(q,0,3.832)
    base.box('#858577',edge.x,3.247+i*.002,edge.z,length,.009,.187,0,q.yaw)
  })
  base.box('#6d8655',900.08,3.101,11.26,16.05,.285,12.953)
  base.box('#b5ae9e',900.426,1.536,6.28,24.003,3.394,4.616)
  // End retaining wall and garage portal below the pedestrian plaza.
  base.box('#a89e8d',899.63,1.505,38.46,5.337,3.229,6.891)
  base.box('#232e33',902.336,1.413,38.372,.09,2.605,5.019)
  for(const z of [36.41,40.41]){
    base.pipe('#dfba52',902.593,.588,z,.206,1.083)
    base.pipe(ink,902.593,.751,z,.222,.232)
  }
  base.panel(f.lamp,902.453,2.554,38.38,4.033,.073,0,half)
  const parking=paint(64,80,c=>{
    c.fillStyle='#245992';c.fillRect(0,0,64,80)
    c.font='bold 68px sans-serif';c.fillStyle='#f6f8df';c.fillText('P',9,65)
  })
  base.panel(new T.MeshLambertMaterial({map:parking}),902.399,2.331,40.167,.57,.714,0,half)
  place(base,'港灣道 · 停車場上蓋',103,false)
  const m=new Module(),trellis=new Module()
  for(const [x,z] of [[897.17,10.41],[906.35,13.01],[904.02,17.11],[901.24,24.33],[898.95,33.477],[891.33,38.13]])tree(m,x,3.25,z,x>901)
  for(const [x,z,w,d] of [[894,18.1,12.8,13.1],[893.428,31.223,11.654,9.513]]){
    m.box('#b6aea1',x,3.27,z,w,.313,d)
    m.box('#648049',x,3.417,z,w-.402,.149,d-.371)
  }
  // Small waterfall behind the rockery, framed with ferns and palms.
  const rand=seeded(975)
  m.box('#50959a',895.352,3.534,19.891,5.47,.07,6.933)
  for(let i=0;i<29;i++){
    const a=i*.215
    m.add(fine,i%3?'#918570':'#756f61',895.383+Math.cos(a)*2.74,3.526,19.92+Math.sin(a)*3.565,
      .944+rand(),.77+Math.max(0,-Math.cos(a))*2.32,1.232,.28,a)
  }
  for(let j=0;j<13;j++){
    const dz=18.81+j*.185
    m.box(j%4?'#82b6b5':'#b6deda',893.689,4.171,dz,.135,1.356,.158,0,0,.249)
    m.box('#adddd9',894.1+rand()*1.139,3.595,dz,.375,.051,.08)
  }
  for(let i=0;i<5;i++){
    const z=14.84+i*4.2,x=902.129-1.235*i
    for(const v of [-1,1]){
      trellis.pipe('#b1aca1',x+v*1.221,4.823,z,.319,3.183)
      trellis.pipe('#7a7d6b',x+v*1.221,3.455,z,.377,.397)
      trellis.box('#5c6455',x+v*1.219,6.293,z,.152,.203,4.599,0,-.286)
    }
    trellis.box('#ac9b82',x,6.098,z,3.87,.257,.359,0,-.286)
    trellis.box(f.lamp,x,5.943,z,.868,.078,.191,0,-.286)
    for(let j=0;j<6;j++)trellis.box('#765d42',x+(j-2.5)*.21,6.458,z-(j-2.5)*.706,3.608,.138,.152,0,-.286)
    for(let j=0;j<23;j++){
      const u=x+(rand()-.5)*3.12,v=z+(rand()-.5)*4.19
      trellis.add(fine,j%3?'#355f43':'#608042',u,6.52+rand()*.399,v,1.41,.82,1.75)
      if(j%2)trellis.add(fine,j%4===1?'#d95789':'#aa264e',u+.415,6.682,v,.743,.51,.696)
    }
  }
  place(m,'花園廣場 · 水景')
  place(trellis,'花園廣場 · 花架')
}

// The plaque faces Fenwick Pier Street, beside the vehicle gate. Its three
// interlocking chevrons and bronze letters are separate from the stonework.
function academyPlaque(){
  const map=paint(736,224,c=>{
    c.fillStyle='#c9c7be'
    c.fillRect(0,0,736,224)
    c.fillStyle='#4d3025'
    c.textAlign='center'
    c.font='600 36px sans-serif'
    for(const [i,s] of ['The Hong Kong Academy','for','Performing Arts'].entries())c.fillText(s,365,47+i*45,374)
    c.font='bold 46px "PingFang HK",sans-serif'
    c.fillText('香港演藝學院',365,191,358)
    c.fillStyle='#25272a'
    c.font='bold 94px "Kaiti TC",KaiTi,serif'
    c.fillText('演',63,99)
    c.fillText('藝',118,181)
    c.fillStyle='#754131'
    for(const [u,v] of [[636,30],[594,106],[678,106]]){
      c.beginPath()
      for(const [x,y] of [[-43,76],[0,0],[44,76],[22,76],[0,38],[-22,76]])c.lineTo(u+x,v+y)
      c.fill()
    }
    c.beginPath();c.moveTo(613,108);c.lineTo(660,108);c.lineTo(636,151);c.fill()
  })
  return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:'#464039'})
}

function academy(place:Part,f:Finish){
  // +u towards Admiralty. The loading gate leads only to a shallow interior.
  const m=new Module(),white='#cbc9c0',lime='#dddacc',cinder='#7f7e78'
  m.box(f.tile,0,.028,-4.72,37.6,.298,16.851)
  m.box('#aca89d',0,8.147,-9.72,36.576,16.615,7.84)
  m.box(white,-14.71,7.327,-2.756,7.331,14.661,8.042)
  m.box(white,-3.116,11.557,-3.427,4.338,23.42,9.25)
  m.box(lime,-8.232,10.164,-3.318,6.01,9.764,8.165)
  m.box('#4d5054',-8.14,2.705,-5.674,5.736,5.274,.301)
  m.box('#7b7366',-8.131,.176,-.979,5.846,.064,8.918)
  for(let j=0;j<5;j++){
    m.box('#b3a99e',-14.705,1.194+2.767*j,1.286,7.352,.056,.064)
    m.box('#716e68',-3.117,1.168+4.759*j,1.194,4.254,.034,.065)
    m.box('#414545',-8.219,.626+j*.914,-5.514,5.499,.069,.111)
  }
  const emblem=academyPlaque()
  for(const [x,y,w] of [[-14.713,3.22,5.314],[-3.125,1.706,3.456]]){
    m.box('#7c7267',x,y-.076,1.361,w+.105,w*.31+.047,.116)
    m.panel(emblem,x,y,1.443,w,w*.305)
  }
  m.box('#999582',-14.653,1.394,1.306,2.365,.926,.121)
  for(let j=0;j<6;j++)m.box('#65625d',-14.653,1.622-j*.085,1.368,1.925-.322*(j%3),.027,.013)
  for(const side of pair){
    const x=-8.15+side*2.626
    m.box('#4b5454',x,.424,1.884,.624,.418,2.326)
    m.box('#e4ad54',x,1.172,2.324,.486,1.323,.483)
    m.box(ink,x,1.797,2.325,.5,.264,.518)
    m.box(f.lamp,x,1.896,2.339,.201,.113,.522)
    m.box('#d4cfb4',x,.228,-1.543,.081,.034,6.659)
    m.box('#edf0db',x-side*1.346,1.221,2.372,2.404,.136,.193)
    for(let j=0;j<3;j++)m.box('#b84637',x-side*(.579+j*.87),1.221,2.475,.359,.129,.038)
    m.box('#788180',x,4.49,-.987,.141,.315,7.623)
  }
  m.box('#414642',-8.112,4.823,-.063,6.245,.372,6.583)
  m.box('#929997',-8.166,5.037,3.121,6.322,.331,.354)
  for(let i=0;i<4;i++){
    m.box(f.lamp,-10.207+i*1.381,4.609,1.616,.114,.069,2.061)
    m.box('#3c4040',-8.199,6.19+i*.228,.768,5.773,.206,.046)
    m.box('#7a7d74',-8.199,6.157+i*.228,.866,5.731,.094,.162)
  }
  // The stepped fly tower and open truss wall read from the far pavement.
  m.box(white,8.858,9.903,-5.202,19.664,20.324,10.67)
  m.box('#b6b7b1',7.343,19.158,-6.953,14.932,6.43,11.15)
  for(let k=0;k<4;k++){
    const y=9.346+k*2.955
    m.box('#46505a',8.377,y,-.013,16.743,2.982,.554)
    m.box(lime,8.411,y+1.28,.426,17.447,.416,.578)
    for(let j=0;j<6;j++){
      const x=1.313+j*2.8
      m.box(lime,x-1.388,y,.474,.231,2.956,.508)
      if(!k)m.box(lime,x,y-.109,.465,3.755,.306,.437,0,0,j%2?.728:-.728)
      if(k>0&&(k+j)%4===0)m.box(f.room,x,y-.505,.264,2.438,.114,.113)
    }
  }
  m.box('#536069',8.458,3.325,.197,16.683,5.414,.346)
  for(let i=0;i<10;i++){
    const x=.641+1.741*i
    m.box(cinder,x,3.6,.419,.127,5.769,.245)
    if(i<9){
      m.panel(i%4===1?f.foyer.office:f.foyer.lobby,x+.872,3.16,.388,1.658,4.89)
      m.box(cinder,x+.872,4.06,.463,1.71,.106,.12)
    }
  }
  for(const x of [-8,3.5,10,15])m.panel(f.foyer.pool,x,.207,4.47,8,6.17,-half)
  m.box(f.foyer.strip,-8.166,4.902,3.308,6.278,.095,.057)
  m.panel(f.foyer.pool,-14.713,3.22,1.48,7.2,3.86)
  // A folded, concave canopy, returning on both ends.
  for(let i=-6;i<=6;i++){
    const x=8.475+1.309*i,y=5.773+.028*i*i
    m.box('#858982',x,y,.991,1.386,.283,4.488,0,0,.042*i)
    m.box('#e2ddce',x,y+.045,3.232,1.387,.334,.169,0,0,.042*i)
    m.box(f.lamp,x,y-.176,2.671,.994,.068,.138)
    m.box(f.foyer.strip,x,y-.063,3.322,1.331,.087,.08,0,0,.042*i)
  }
  for(const x of [1.263,6.245,11.201,16.178])m.pipe('#b9b6ab',x,3.031,2.151,.356,5.974)
  for(const x of [.105,17.114]){
    m.box('#978e84',x,.512,2.825,2.416,.653,1.145)
    for(let j=0;j<5;j++)m.add(fine,j%2?'#496344':'#778743',x-.937+j*.46,.996,2.854,.812,.697,.842)
  }
  place(m,'香港演藝學院 · 分域碼頭街',129)
}

// Shift back the temporary boundary, preserving the full approaches to the
// two side roads. No live concession, retail signs or dock access are assumed.
function fenwick(place:Part,f:Finish){
  const m=new Module(),wall=new Module()
  m.box('#a1aaa8',871.096,5.087,83.014,7.852,10.322,9.182)
  for(const h of [1.859,4.443,8.693]){
    m.box('#677475',871.12,h,83.029,8.042,.378,9.443)
    m.box('#d0d4ce',871.13,h+.263,83.014,8.077,.173,9.487)
  }
  for(const j of [0,1,2]){
    const z=80.241+j*2.764
    m.box(ink,875.044,6.584,z,.113,2.786,2.584)
    for(let i=0;i<9;i++)m.box('#859493',875.163,5.388+i*.304,z,.218,.091,2.473,0,0,.242)
  }
  m.box('#545e62',871.099,6.584,87.673,6.79,2.826,.129)
  for(let i=0;i<8;i++)m.box('#78868a',871.099,5.39+i*.346,87.801,6.76,.099,.211)
  m.box('#42545a',875.036,1.531,80.566,.268,2.96,2.857)
  m.box(f.lamp,875.218,3.127,80.529,.162,.131,2.743)
  for(const z of [79.222,80.587,81.952])m.box(grey,875.185,1.447,z,.056,2.824,.053)
  for(const [x,z] of [[874.2,73.9],[873.1,92.24],[868.091,70.22]])tree(m,x,.2,z,true)
  place(m,'分域碼頭街 · 南通風樓')
  for(const [x,z,n,a] of [[876.53,82.09,10,0],[870.328,119.72,10,-.113],[860.909,142.05,3,-.545]]){
    const face={x,z,yaw:half+a}
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*2.435,q=local(face,u,0)
      wall.box(i%4?'#73918b':'#98aead',q.x,1.014,q.z,2.42,2.022,.095,0,face.yaw)
      wall.box('#dad8b7',q.x,2.002,q.z,2.447,.101,.184,0,face.yaw)
      wall.box('#bdbbab',q.x,.205,q.z,2.44,.369,.287,0,face.yaw)
      const r=local(face,u+1.172,.038)
      wall.pipe('#475556',r.x,1.075,r.z,.095,2.125)
      if(i%4===0)wall.box('#ceb35a',r.x,1.875,r.z,.105,.274,.105)
    }
  }
  for(const [x,z,yaw] of [[864.27,113.24,.078],[854.14,120.197,.318],[860.494,126.27,.155]]){
    wall.box('#6d756d',x,.135,z,9.002,.256,8.187,0,yaw)
    for(let j=0;j<4;j++)for(const s of pair){
      const q=local({x,z,yaw},3.659*s,2.689-j*1.81)
      wall.box(j%2?'#d8c8a8':'#ae5040',q.x,.589,q.z,.505,.728,1.783,0,yaw)
    }
  }
  place(wall,'龍景街 · 圍板')
}

export function expoFront(parent:T.Group,art:Art){
  const group=new T.Group(),f=materials(art)
  parent.add(group)
  group.name='North shore · buildings'
  const sections:{body:T.Group,box:T.Box3,range:number,cut:boolean}[]=[]
  const place:Part=(m,name,range=96,cut=true)=>{
    const academy=name.startsWith('香港演藝學院')
    const body=m.finish(group,'North shore · '+name,academy?920:0,academy?112:0,academy?-half:0)
    for(const mesh of body.children)if(mesh instanceof T.InstancedMesh&&mesh.geometry===fine)mesh.castShadow=false
    const box=new T.Box3().setFromObject(body)
    sections.push({body,box,range,cut})
  }
  oldWing(place,f)
  plaza(place,f)
  academy(place,f)
  fenwick(place,f)
  const p=new T.Vector3(),toward=new T.Vector3(),mark=new T.Vector3()
  const ray=new T.Ray()
  return (g:Game,yaw:number,eye?:T.Vector3)=>{
    const {x,y,z}=g.p
    group.visible=!g.rail&&x>705&&x<1085&&z> -170&&z<279
    if(!group.visible)return
    f.update(g.hour,g.rainAmount)
    p.set(x,y+1.34,z)
    if(eye)toward.copy(eye)
    else toward.set(x+35*Math.sin(yaw),y+19,z+35*Math.cos(yaw))
    const len=toward.distanceToSquared(p)
    ray.direction.subVectors(toward,p).normalize()
    for(const {body,box,range,cut} of sections){
      body.visible=box.distanceToPoint(p)<range
      if(!body.visible||!cut)continue
      for(const du of [0,-2.7,2.7]){
        ray.origin.set(x+du*Math.cos(yaw),y+(du?.56:1.34),z-du*Math.sin(yaw))
        if(ray.intersectBox(box,mark)&&mark.distanceToSquared(ray.origin)<len+1){body.visible=false;break}
      }
    }
  }
}
