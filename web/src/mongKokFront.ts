import * as T from 'three'
import { Module,paint,seeded } from './art'
import { nightfall } from './solar'

// Shared by the Nelson Street fascia and the recessed upper arcade.
// Z is out towards the street. Every fitting uses its own floor as Y=0.
const grey='#69727b',dark='#3a3a47',silver='#b7b8af'
const half=Math.PI/2
const dripGeometry=new T.BoxGeometry()
const splashGeometry=new T.RingGeometry(.79,1,12)

export function reflectedLight(color:string,wet=false){
  const map=paint(96,144,c=>{
    const r=seeded(312)
    for(let y=0;y<144;y++){
      const centre=48+(wet?(r()-.5)*14:0)
      const power=wet?.19+.77*r():1
      for(let x=0;x<96;x++){
        const d=((x-centre)/48)**2+((y-72)/72)**2
        if(d>=1)continue
        c.globalAlpha=(1-d)**2*power
        c.fillStyle='#ffffff'
        c.fillRect(x,y,1,1)
      }
    }
  })
  return new T.MeshBasicMaterial({map,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
}

// The bottom rail lifts at full thickness. Draw the slats in order from
// the rail up so they roll into the headbox one at a time.
export function shutters(parent:T.Group,bays:number[][],h:number,z:number){
  const m=new Module(),n=Math.ceil(h/.105),step=h/n
  for(const [x,w] of bays){
    m.box(dark,x,.044,z+.031,w,.087,.077)
    m.box(grey,x,.076,z+.091,.176,.139,.044)
    m.box('#191c22',x,.089,z+.121,.048,.036,.025)
  }
  for(let i=0;i<n;i++)for(const [x,w] of bays){
    m.box('#8a8b91',x,(i+.5)*step,z,w,step+.001,.056)
    m.box('#66666d',x,(i+.5)*step,z+.038,w,.023,.035)
    m.box(silver,x,(i+.5)*step+.015,z+.043,w,.013,.033)
  }
  const gate=m.finish(parent,'Nelson · rolling shutters')
  const slats=gate.children[0] as T.InstancedMesh
  return (amount:number)=>{
    gate.visible=amount>.001
    slats.count=3*bays.length*(1+Math.ceil(n*amount))
    gate.position.y=h*(1-amount)
  }
}

// Gutters catch the projecting canopy. Only a few joints shed water onto
// the drain. Flight and ripple phase share game seconds, including on load.
export function canopy(m:Module,x:number,y:number,z:number,width:number,depth:number,down:number,ground=m) {
  const left=x-width/2,right=x+width/2
  const along=z-depth*.5,back=z-depth+.11
  m.box(grey,x,y,along,width,.092,depth,.035)
  m.box(dark,x,y-.014,z,width+.066,.126,.123)
  m.box(silver,x,y+.05,z+.047,width,.042,.036)
  for(const u of [left,right]){
    m.box(grey,u,y,along,.068,.126,depth,.035)
    m.box(dark,u,y-.197,back,.087,.48,.082)
    m.box(grey,u,y-.236,z-depth*.48,.091,.068,depth*.889,-.41)
  }
  m.pipe(grey,down,y/2,back,.103,y)
  for(const h of [.37,y*.47,y-.23])m.pipe(silver,down,h,back,.133,.067)
  m.pipe(grey,down,y-.131,along,.104,depth-.101,half-.11)
  m.box('#39343b',down,.028,z,.344,.017,.432)
  for(let j=-3;j<=3;j++)m.box('#838085',down,.042,z+.062*j,.323,.014,.014)

  const tint=new T.MeshBasicMaterial({color:'#b3e0fc',transparent:true,opacity:.61,depthWrite:false})
  const rain=new T.Group()
  rain.name='Nelson · gutter spray'
  const count=14
  const drops=new T.InstancedMesh(dripGeometry,tint,count)
  const rings=new T.InstancedMesh(splashGeometry,tint,count)
  drops.frustumCulled=rings.frustumCulled=false
  const axis=new T.Object3D()
  rain.add(drops,rings)
  m.root.add(rain)
  const glint=reflectedLight('#a7daf6',true)
  ground.panel(glint,down,.026,z+.063,.826,.857,-half)
  return (t:number,wet:boolean,hour:number)=>{
    glint.visible=wet
    glint.opacity=.19+.24*nightfall(hour)
    rain.visible=wet
    if(!wet)return
    for(let i=0;i<count;i++){
      const a=(t*(.76+.037*(i%4))+.381*i)%1
      const f=Math.min(1,a/.74),spread=Math.max(0,(a-.74)/.26)
      const u=i%3===1?down+.062*Math.cos(i):x+width*((i%9)/9-.43)
      const v=z+.038+.037*Math.sin(i*5)
      axis.rotation.x=0
      axis.position.set(u+.018*f,.101+(y-.224)*(1-f*f),v)
      axis.scale.set(.021,a<.74?.076+.09*f:.001,.022)
      axis.updateMatrix()
      drops.setMatrixAt(i,axis.matrix)
      axis.rotation.x=-half
      axis.scale.setScalar(spread?.036+.148*spread:.001)
      axis.position.y=.052
      axis.updateMatrix()
      rings.setMatrixAt(i,axis.matrix)
    }
    drops.instanceMatrix.needsUpdate=rings.instanceMatrix.needsUpdate=true
  }
}
