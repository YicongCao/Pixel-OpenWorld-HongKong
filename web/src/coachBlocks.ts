import * as T from 'three'
import { Module, paint, repeated, seeded, type Art } from './art'
import { gap, local, type Point, type Pose } from './road'

type Surface = string | T.Material
type Level = Point & { y:number }
const canopies = new T.IcosahedronGeometry(.5,0)
const surf = (map:T.Texture)=>new T.MeshLambertMaterial({map})
export const directions=[-1,1]
const colours=[
  ['#d8cfb6','#829088','#ece0c5'],['#c6c5ad','#516868','#f4e8d1'],
  ['#d7af91','#86584d','#eacdb3'],['#ccc8c1','#647488','#dedaD0'],
  ['#83a09a','#385664','#d3dddc'],['#b5b6a4','#69765c','#e2ded3'],
]

// Split by neighbourhood then batch the visible faces of adjacent parcels.
// All coordinates here are in world metres; the bus, side roads and existing
// walkable platforms can be surveyed together without another transform.
export class Blocks {
  private cells=new Map<string,Module>()
  asphalt:T.Material
  pavement:T.Material
  windows:T.Material[]
  constructor(art:Art) {
    this.asphalt=surf(repeated(art.asphalt,3,2))
    this.pavement=surf(repeated(art.paving,4,2))
    this.windows=['#346075','#5d757c','#485b67','#48716e'].map((shade,i)=>{
      const r=seeded(i+68)
      return surf(paint(96,24,c=>{
        c.fillStyle='#2f434d'
        c.fillRect(0,0,96,24)
        for(let j=0;j<6;j++){
          const x=j*16+1
          c.fillStyle=r()<.18?'#637976':shade
          c.fillRect(x,2,14,20)
          c.fillStyle='#9dacab'
          c.fillRect(x,2,1,20)
          c.fillRect(x,3,14,1)
          c.fillRect(x+7,1,1,22)
          if(r()<.57){
            c.fillStyle=['#aaac9a','#908b7e','#c2b69b'][j%3]
            c.fillRect(x+1,3,6,Math.floor(r()*11)+6)
          }
          c.fillStyle='#243b47'
          c.fillRect(x,15,14,2)
          c.fillStyle='#92a19f'
          c.fillRect(x,17,14,1)
        }
      }))
    })
  }
  at(name:string,x:number,z:number,size=80){
    const key=[name,Math.floor(x/size),Math.floor(z/size)].join(' · ')
    let m=this.cells.get(key)
    if(!m)this.cells.set(key,m=new Module())
    return m
  }
  finish(scene:T.Group){
    for(const [name,m] of this.cells)m.finish(scene,'Coach · '+name)
    this.cells.clear()
  }
  // The long face and both short returns are built around a continuous
  // recessed glass band. Front is +v. Keep the roof for the bridge views.
  building(name:string,p:Pose,width:number,depth:number,levels:number,style:number,base=0){
    const m=this.at(name,p.x,p.z,63),[face,trim,top]=colours[style%colours.length]
    const height=levels*3.18+.42,glass=this.windows[style%4]
    const cube=(s:Surface,u:number,y:number,v:number,w:number,h:number,d:number)=>{
      const q=local(p,u,v)
      m.box(s,q.x,base+y,q.z,w,h,d,0,p.yaw)
    }
    const rand=seeded(Math.round((p.x+1235)*349+p.z))
    const fronts=Math.max(1,Math.round(width/5.8)),edge=depth*.5
    const putty=style%4===0?'#77969a':face
    cube('#8c8b81',0,-(base+1)/2,0,width+.18,base+1.54,depth+.18)
    cube(face,0,height*.5,0,width-.32,height,depth-.34)
    for(let k=0;k<levels;k++){
      const h=k*3.18
      cube(putty,0,h+.44,0,width,.93,depth)
      cube(glass,0,h+1.94,0,width-.12,2.12,depth-.12)
      cube(k%3===0?top:putty,0,h+3.075,0,width+.14,.272,depth+.215)
      if(levels>1&&k>0&&k%2===style%2){
        const u=(rand()-.5)*width*.61
        cube('#b3b3a6',u,h+1.21,edge+.141,.826,.53,.405)
        cube('#455458',u,h+1.21,edge+.354,.607,.351,.022)
      }
    }
    for(let k=0;k<=fronts;k++){
      const w=k===0||k===fronts?.554:.344
      cube(k%2?top:face,(width-w)*(k/fronts-.5),height/2,0,w,height,depth+.153)
    }
    for(const s of directions){
      cube(trim,s*(width*.5-.246),height*.5,-depth*.19,.696,height,depth*.225)
      cube(face,s*(width*.5-.082),height*.5,depth*.132,.319,height,.434)
      cube(top,0,height+.234,s*(edge-.116),width,.576,.255)
    }
    if(style%3===0&&width>7){
      const side=style%2?1:-1
      const center=side*width*.23
      for(let i=1;i<Math.min(8,levels);i++){
        const y=i*3.18+.425
        cube(top,center,y,edge+.37,width*.408,.222,.946)
        cube(trim,center,y+.406,edge+.8,width*.408,.694,.102)
        cube(top,center,y+.797,edge+.797,width*.411,.077,.137)
      }
    }else{
      const u=width*(rand()-.5)*.53,w=width*.425
      cube(trim,u,2.791,edge+.293,w,.167,.81)
      cube(style%4===2?'#8b463b':top,u,2.706,edge+.703,w,.327,.121)
    }
    cube(trim,0,height+.022,0,width+.29,.211,depth+.293)
    cube('#a6a89a',.213*width,height+.926,-.141*depth,width*.32,1.865,depth*.331)
    cube(top,.213*width,height+1.895,-.141*depth,width*.34,.166,depth*.351)
    if(levels>5)cube('#87938a',-width*.227,height+.52,.141*depth,width*.199,1.12,depth*.229)
  }
}

export function beam(m:Module,a:Level,b:Level,colour:Surface,w:number,h:number,y=0){
  const d=gap(a,b)
  if(d<.001)return
  m.box(colour,(a.x+b.x)*.5,y+(a.y+b.y)*.5,(a.z+b.z)*.5,Math.hypot(d,b.y-a.y)+.014,h,w,
    0,Math.atan2(a.z-b.z,b.x-a.x),Math.atan2(b.y-a.y,d))
}

export function canopy(m:Module,p:Level,size:number,k:number,tree=true){
  const x=p.x,z=p.z,y=p.y
  if(tree)m.box('#675448',x,y+size*.31,z,size*.051,size*.654,size*.052)
  const h=tree?.69:.12
  for(let j=0;j<3;j++){
    const a=k+j*2.1
    m.add(canopies,['#355c44','#5b7a46','#7e924b'][j],x+Math.cos(a)*.194*size,
      y+(h+.082*j)*size,z+Math.sin(a)*.152*size,size*(.627-j*.046),size*.379,size*.514,.23,a,.104)
  }
}

// A walkable-looking visual service street. Connections to the public path
// network are intentionally created only by the corresponding layout module.
export function lane(b:Blocks,m:Module,p:Pose,length:number,width:number,y=0,walk=2.06){
  const z=width*.5
  const bar=(s:Surface,u:number,v:number,w:number,h:number,d:number,rise:number)=>{
    const q=local(p,u,v)
    m.box(s,q.x,y+rise,q.z,w,h,d,0,p.yaw)
  }
  bar(b.asphalt,0,0,length,.239,width,-.1195)
  const n=Math.floor(length/4.6)
  for(let i=0;i<n;i++)bar('#dddcc7',(i+.5-n*.5)*4.6,0,2.303,.012,.104,.013)
  for(const side of directions){
    if(walk>0){
      bar(b.pavement,0,side*(z+.5*walk),length,.37,walk,-.006)
      bar('#ccc7af',0,side*(z+.064),length,.217,.138,.101)
    }
    for(const a of [.185,.376])bar('#e3b756',0,side*(z-a),length,.013,.078,.012)
  }
}
