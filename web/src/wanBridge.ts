import * as T from 'three'
import { label,Module,paint,print,repeated,type Art } from './art'
import { frontGlass } from './facade'
import { roundel } from './railModels'
import type { Node } from './network'
import { wacA3,wanLift,wanRamps } from './wanChaiLayout'

const pi=Math.PI,steel='#b9bcbc',edge='#678288',dark='#343441',stone='#c1bcb2'
const gold='#d6a152',lit='!#fff7df',sides=[-1,1]
function exit(scene:T.Object3D,tile:T.Material) {
  const m=new Module(),logo=roundel()
  const name=print(label('灣 仔 站','Wan Chai Station','#ffffff','#142136'))
  const exitName=print(label('A₃','','#ffffff','#142135',162))
  m.box('#353841',0,1.914,-3.885,4.377,3.485,.154)
  m.box(tile,0,3.891,-1.915,4.391,.214,4.005)
  m.box('#75807c',0,4.167,-1.941,4.231,.389,3.759)
  m.box('#506d44',0,4.431,-1.884,3.989,.238,3.476)
  const shrub=new T.IcosahedronGeometry(.51,0)
  for(let j=0;j<9;j++){
    const x=1.703-j*.428
    m.add(shrub,j%2?'#709551':'#435d43',x,4.657,-.457,.633,.775+.151*(j%4),.841)
    m.box('#59686a',x,4.589,-.116,.027,1.128,.057)
  }
  m.box(steel,0,5.127,-.109,3.53,.053,.065)
  m.box('#303441',0,3.578,-.041,4.264,.492,.266)
  m.box(steel,0,3.298,.065,4.213,.061,.096)
  m.panel(name,.172,3.574,.101,1.841,.409)
  m.panel(logo,-.967,3.571,.103,.331,.331)
  for(let j=0;j<4;j++){
    const y=.25+j*.114
    m.box(stone,0,y,-.265-.293*j,4.153,.156,.295)
    m.box('#d6ac6d',0,y+.081,-.156-.293*j,3.834,.013,.065)
  }
  m.box('#9b9b91',0,.439,-2.408,4.153,.448,2.224)
  m.box(lit,0,2.206,-3.726,3.763,1.361,.042)
  m.box('#b6ba8b',0,1.106,-3.694,3.733,.893,.057)
  m.box('#454852',0,2.812,-3.518,3.674,.289,.097)
  for(const s of sides){
    m.box(tile,s*2.023,2.039,-2.053,.317,3.749,3.762)
    m.box('#767771',s*2.015,.713,-1.628,.377,1.107,3.133)
    m.panel(exitName,s*2.023,1.749,-.156,.304,.363)
    m.box('#f2ead8',s*2.018,2.434,-.171,.289,.502,.043)
    m.box(steel,s*1.734,1.297,-.732,.067,.068,1.389,.348)
    m.box(steel,s*1.734,1.513,-2.286,.067,.071,1.761)
    m.pipe(steel,s*1.729,.826,-.278,.063,.732)
    m.box('#676766',s*1.738,1.279,-3.239,.197,.717,.726)
    m.box(dark,s*1.738,1.671,-3.239,.211,.102,.782)
    for(let j=0;j<4;j++)m.pipe(lit,s*1.209,3.767,-.516-j*.869,.201,.061)
  }
  m.finish(scene,'WAC · A3',wacA3.x-.795,wacA3.z,pi/2)
}

function lift(scene:T.Group,tile:T.Material){
  const [base,top]=wanLift
  const m=new Module(),glass=frontGlass(),cab=new Module()
  // Two open sides meet the U1 landing and the pavement at right angles.
  // The rear and guide rails stay in place as the cabin changes height.
  m.box(tile,-1.326,5.113,0,.26,10.116,3.281)
  m.box(tile,0,5.098,1.448,2.723,10.162,.189)
  for(const s of sides) {
    m.box('#6f8086',s*1.255,5.07,1.277,.184,10.124,.167)
    m.box('#6f8086',s*1.261,4.986,-1.409,.156,9.995,.151)
    m.pipe(steel,-1.126,4.977,s*.916,.11,9.71)
    for(const y of [.22,6.6]){
      m.box(tile,s*1.171,y+1.643,-1.412,.51,3.276,.304)
      m.box(tile,0,y+2.941,-1.393,2.471,.76,.289)
      m.box('#332e2b',0,y+2.826,-1.584,.859,.342,.137)
      m.panel(print(label(y>1?'U1':'G','','#ffe375','#17282f',129)),0,y+2.844,-1.656,.513,.309,0,pi)
      m.box(dark,.975*s,y+1.611,-1.597,.188,.661,.121)
      m.box('!#ecb72f',.975*s,y+1.739,-1.663,.114,.125,.029)
      m.box('#c0363e',1.225*s,y+2.055,-1.568,.404,.271,.062)
    }
  }
  m.panel(glass,1.314,4.794,0,2.606,3.345,0,pi/2)
  m.box(steel,0,10.079,0,2.779,.308,3.319)
  m.box(steel,1.312,3.179,0,.226,.455,2.804)
  cab.box('#938b80',0,-.139,0,2.414,.274,2.639)
  cab.box(steel,-1.173,1.432,.05,.107,2.876,2.627)
  cab.box('#80888e',0,1.41,1.192,2.256,2.911,.107)
  for(let i=-4;i<=4;i++)cab.box(i%2?'#a5acac':'#acb7be',i*.245,1.288,1.129,.239,2.433,.052)
  cab.pipe(steel,-1.006,1.137,.021,.079,2.219,pi/2)
  cab.pipe('#dedccf',0,1.137,1.027,.079,2.057,0,pi/2)
  cab.box(lit,0,2.699,1.109,2.169,.146,.14)
  cab.box('#5f6268',-.837,1.686,1.082,.278,.902,.074)
  for(let i=0;i<4;i++)cab.box(i===1?'!#f8d189':'#ddd4bb',-.839,1.426+.146*i,1.038,.101,.087,.033)
  const direction=print(label('G ↕ U1','','#feedc8','#222736',378))
  cab.panel(direction,.207,2.236,1.018,.957,.316,0,pi)
  const cage=cab.finish(scene,'WAC · lift cabin',base.x,base.z)
  cage.position.y=.22
  const shaft=m.finish(scene,'WAC · lift',top.x,top.z)
  const spine=new Module()
  spine.box(tile,0,5.113,1.441,2.943,10.116,.261)
  spine.box(tile,-1.327,5.113,.064,.257,10.116,2.889)
  spine.box('#a49c8d',0,10.221,1.448,2.963,.253,.383)
  for(const s of sides){
    spine.pipe(steel,s*1.152,5.053,1.246,.101,9.899)
    spine.box(steel,-1.127,5.06,s*.984,.103,10.074,.117)
    for(let k=0;k<7;k++)spine.box('#645f5b',s*1.151,k*1.501+.384,1.266,.162,.107,.103)
  }
  const guide=spine.finish(scene,'WAC · guide rails',top.x,top.z)
  return (p:Node)=>{
    const near=Math.hypot(p.x-base.x,p.z-base.z)
    const y=p.y??.22
    cage.position.y=near<1.15?y:y>3.4?6.6:.22
    shaft.visible=shaft.visible&&near>2.69
    guide.visible=near<=2.69
    if(near<=1.79)cage.visible=true
  }
}

function flights(scene:T.Object3D,solid:T.Group) {
  const steps:((time:number)=>void)[]=[]
  for(const [i,[a,b]] of wanRamps.entries()){
    const m=new Module(),posts=new Module()
    const rise=a.y!-b.y!,len=b.x-a.x,angle=-Math.atan2(rise,len),l=Math.hypot(len,rise)
    const y=(a.y!+b.y!)/2,offset=i?1.064:1.257
    m.box(i?dark:stone,0,y-.363,0,l+.139,.535,2*offset,0,0,angle)
    const n=i?49:44
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,u=len*(t-.5),v=y-rise*(t-.5)
      m.box(i?'#4f5156':'#b1a99c',u,v-.118,0,len/n+.021,.229,2*offset-.033)
      if(!i||j===0||j===n-1)m.box(j%7===0||i?gold:'#dedacc',u+len/n*.39,v+.002,0,.049,.015,2*offset-.071)
    }
    if(i){
      // Narrow illuminated comb edges move with the uphill flight.
      const strip=new T.BoxGeometry(.043,.026,1.646)
      const edges=new T.InstancedMesh(strip,new T.MeshLambertMaterial({color:'#d8b75f'}),n)
      edges.name='WAC · moving combs'
      edges.frustumCulled=false
      m.root.add(edges)
      const mat=new T.Matrix4()
      steps.push((time:number)=>{
        for(let j=0;j<n;j++){
          const t=(j+1-(time*1.76%1))/n
          edges.setMatrixAt(j,mat.makeTranslation(len*(t-.5),y-rise*(t-.5)+.079,0))
        }
        edges.instanceMatrix.needsUpdate=true
      })
    }
    for(const s of sides){
      const z=s*offset
      m.box(i?'#597483':'#898276',0,y+.314,z,l,.793,.146,0,0,angle)
      m.box(i?dark:steel,0,y+1.099,z,l,.101,.121,0,0,angle)
      for(let k=0;k<9;k++){
        const t=k/8
        m.pipe(steel,len*(t-.5),y+.404-rise*(t-.5),z,.091,1.401)
        if(k%2===0){
          posts.pipe(edge,len*(t-.5),y+1.837-rise*(t-.5),z,.128,3.756)
          posts.box(lit,len*(t-.5),y+3.566-rise*(t-.5),z*.52,.194,.067,.714)
        }
      }
      posts.box('#7b9797',0,y+3.699,z*.582,l,.223,offset+.411,0,0,angle)
    }
    const x=(a.x+b.x)/2
    m.finish(scene,'WAC · stair surface '+i,x,b.z)
    posts.finish(solid,'WAC · stair canopy '+i,x,b.z)
  }
  return (clock:number)=>steps.forEach(update=>update(clock))
}

export function wanBridge(root:T.Group,solid:T.Group,art:Art){
  const tile=new T.MeshLambertMaterial({map:repeated(paint(128,128,c=>{
    c.fillStyle='#857d6f';c.fillRect(0,0,128,128)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      c.fillStyle=(i*9+j*11)%8===3?'#e0d1bb':'#cdc6b8';c.fillRect(i*16,j*16,15,15)
    }
  }),3,3)})
  const deck=new Module(),sign=new Module()
  const top=new T.MeshLambertMaterial({map:repeated(art.paving,3,7),color:'#b8a899'})
  deck.box(top,1091.462,6.323,-32.057,4.573,.544,14.141)
  for(const z of [-37.996,-34.802,-25.432]){
    deck.box(gold,1091.434,6.604,z,2.618,.024,.197)
  }
  for(const [x,z,w] of [[1089.238,-35.655,6.689],[1089.236,-24.126,3.037],[1093.63,-24.141,3.071],[1093.632,-32.423,1.035]]){
    deck.box(edge,x,7.074,z,.169,.978,w)
    deck.box(steel,x,7.668,z,.162,.115,w)
  }
  deck.box(edge,1091.513,7.071,-39.11,4.677,.998,.127)
  deck.box(steel,1091.513,7.67,-39.11,4.677,.112,.138)
  for(const z of [-37.61,-33.63]){
    deck.pipe('#a3a09a',1091.432,3.15,z,.544,5.981)
  }
  sign.box(dark,1092.696,9.42,-35.84,.145,.843,3.192)
  const plate=print(label('莊士敦道 ↓','Johnston Road','#fbe5b7','#183b52'))
  for(const s of sides)sign.panel(plate,1092.78+(s<0?-.171:0),9.418,-35.84,3.135,.766,0,s*pi/2)
  deck.finish(solid,'WAC · bridge extension')
  sign.finish(solid,'WAC · Johnston directions')
  const car=lift(solid,tile),motor=flights(root,solid)
  exit(solid,tile)
  return (p:Node,clock:number)=>{car(p);motor(clock)}
}
