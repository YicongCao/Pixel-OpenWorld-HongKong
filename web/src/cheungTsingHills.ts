import { nightfall } from './solar.ts'
import * as T from 'three'
import { Module, paint, repeated, seeded, type Art } from './art'
import { flyoverAt } from './flyoverLayout'
import { beam, mark, sides, type Position } from './lantauLinkKit'
import { clamp, local, type Point } from './road'

const white='#ded9cb', cement='#989992', iron='#57616a', charcoal='#37404a', steel='#929fa5'
const trees=['#416343','#527859','#2d5148','#6d853d','#657f56','#4a7340']
const crown=new T.IcosahedronGeometry(.5,0)
const rock=new T.OctahedronGeometry(.5)
const west=9714,east=10445
const depth=(s:number)=>Math.min(s-west,east-s)
const soft=(t:number)=>clamp(t)*clamp(t)*(3-2*clamp(t))

// A separate strip above the bores lets an exterior tracking camera cut away
// the cover without losing the wooded cuts or the stepped residential sites.
function profile(s:number,v:number){
  const p=mark(s,v),d=depth(s),a=Math.abs(v)
  const end=s>10180,far=soft((a-46)/112),north=v<0
  const peak=(x:number,z:number,r:number,h:number)=>h*Math.pow(clamp(1-((p.x-x)**2+(p.z-z)**2)/(r*r)),1.32)
  const ridge=Math.max(peak(-2828,2625,204,52),peak(-2841,2537,178,43),peak(-2770,2863,126,21))
  const edge=end?(north?31:35):29
  const level=(edge+ridge)*(1-.998*far)
  const crown=17.983+(.62+soft(d/45)*.38)*(level-17.983)
  const door=soft((d+2)/17),rockface=soft((a-13.5)/38)
  const approach=end?soft((d+2)/27):soft((d+67)/87)
  const rise=Math.max(door,approach*rockface)
  const grain=(Math.sin(p.x*.163+p.z*.094)*2.11+Math.cos(p.z*.119-p.x*.113)*1.604)
  const height=d>0&&d<17?Math.max(18.016*(1-far),crown*rise):level*rise
  p.y=-.71+Math.max(0,height+grain*rise*(.24+.77*far))*(end&&north?1-.82*soft((a-93)/36):1)
  // Both lower highway approaches land on the bench below the estate.
  if(end&&v>13.1)p.y-=Math.max(0,p.y-7.53)*soft((v-13)/6)*soft((43-d)/23)
  return p
}

function hills(parent:T.Group,map:T.Texture,side:number){
  const central=side===0
  const m=new Module(),rng=seeded(central?53:41+side)
  const xyz:number[]=[],rgb:number[]=[],uv:number[]=[]
  const rockColors=['#908b77','#a49886','#777a6e']
  function face(a:Position,b:Position,c:Position,stony:boolean){
    const palette=stony?rockColors:trees
    const tint=new T.Color(palette[Math.floor(rng()*palette.length)]).multiplyScalar(stony?.81:1.49)
    for(const p of [a,b,c]){
      xyz.push(p.x,p.y,p.z)
      rgb.push(tint.r,tint.g,tint.b)
      uv.push((p.x+p.y*.23)/29,(p.z+p.y*.68)/29)
    }
  }
  const grid=central?[-13.04,-6,0,6,13.04]:[13.04,17,22,27,34,44,56,72,91,111,135,163]
  const path=[9650,9669,9683,9694,9707,9714,9716,9719,9725,9731]
  for(let s=9739;s<10424;s+=10)path.push(s)
  path.push(10429,10435,10440,10443,10445,10446)
  const d=side||1
  for(let i=1;i<path.length;i++){
    const s=path[i-1],t=path[i]
    if(central&&(s<west||t>east))continue
    for(let j=1;j<grid.length;j++){
      const u=d*grid[j-1],v=d*grid[j]
      const a=profile(s,u),b=profile(t,u),c=profile(t,v),e=profile(s,v)
      if(central){
        for(const p of [a,b,c,e])p.y=Math.max(18.017,p.y)
      }else if(j===1){
        const g={...a,y:-1},h={...b,y:-1}
        face(a,g,h,true);face(a,h,b,true)
      }
      const slope=Math.abs(a.y-c.y)>9||Math.abs(a.y-b.y)>8
      face(a,c,b,slope);face(c,a,e,slope)
      if(a.y<2||Math.abs(v)>115||depth(s)<16&&(central||j<3)||rng()>.58)continue
      if(s>10228&&depth(s)>32&&Math.abs(v)>37)continue
      const x=(a.x+c.x)/2,y=(a.y+c.y)/2,z=(a.z+c.z)/2
      const r=3.11+rng()*4.13
      for(let j=0;j<3;j++){
        const type=j===0?crown:rock
        m.add(type,trees[Math.floor(rng()*trees.length)],x+(rng()-.5)*r,y+rng()*1.3,z+(rng()-.5)*r,
          r*(.78+rng()*.69),r*(.72+rng()*.59),r*1.18,rng(),rng())
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,map,side:T.DoubleSide}))
  m.root.add(mesh)
  const cell=m.finish(parent,'Cheung Tsing · '+(central?'ridge':'wooded cuts'))
  cell.traverse(o=>o.castShadow=false)
  return cell
}

function approaches(parent:T.Group,art:Art,d:number){
  const cuts=new T.Group(),r=seeded(937)
  const facing=new T.MeshLambertMaterial({map:repeated(art.paving,2,7),color:'#acb0ab'})
  cuts.name='Cheung Tsing · retaining walls'
  parent.add(cuts)
  for(const entry of [true,false]){
    const start=entry?west:east,dir=entry?1:-1,yaw=flyoverAt(start).yaw
    const wall=new Module()
    wall.box(cement,8.51*dir,.354,d*15.045,18.91,13.71,4.91)
    for(let n=0;n<8;n++){
      const u=dir*(1.34+n*2.134),h=8.977+n*.586
      wall.box(facing,u,h/2,d*14.352,2.101,h,3.902)
      wall.box(white,u,h,d*12.698,2.118,.162,1.272)
    }
    for(let i=0;i<12;i++){
      const v=d*(13.141+i*2.945),h=10.49+Math.sin(i*.517)*1.536
      const x=dir*(i*.621+1.384)
      wall.box('#797a74',x,(h-6)/2,v,3.365,h+6,3.33)
      wall.box(cement,x,h+.08,v,3.446,.39,3.51)
      wall.box(iron,x-dir*1.414,h+.857,v,.073,1.37,.075)
      wall.box(steel,x-dir*1.414,h+1.427,v,.084,.069,3.056,0,-d*dir*.219)
      for(let j=0;j<7;j++){
        wall.box('#666968',x-dir*1.693,h-.78-j*1.516,v,.149,.104,2.973)
        wall.box(iron,x-dir*1.778,h-.442-j*1.516,v,.135,.132,.266)
      }
      wall.add(crown,trees[Math.floor(r()*trees.length)],x+dir*1.509,h+1.024,v,4.92,2.31+r()*3,5.693,r(),r())
    }
    const p=mark(start)
    wall.finish(cuts,'Cheung Tsing · abutment',p.x,p.z,yaw).position.y=p.y
  }
  return cuts
}

// Join the two parallel viaducts modelled in flyoverCityPort at the low
// bench below Cheung Ching Estate. These are not interchangeable road links.
function landings(parent:T.Group){
  const m=new Module()
  for(const [x,z,yaw,w,top] of [[-2860,2117,1.692,5.6,8.56],[-2848,2110,1.707,11.6,10.1]]){
    const pose={x,z,yaw}
    const place=(u:number,v:number,y:number)=>({...local(pose,-140.5-u,v),y})
    const end=w<6?16.3:24.6
    const run=(ink:string,v:number,y:number,b:number,h:number)=>
      beam(m,ink,place(0,v,top+y),place(end,v,7.808+y),b,h)
    run('#55565d',0,-.201,w,.403)
    run(cement,0,-.99,w-.22,1.19)
    run(white,0,.018,.123,.027)
    const foot=place(end*.74,0,0)
    m.box(cement,foot.x,3.315,foot.z,end*.62,7.885,w+.076,0,yaw)
    for(const d of sides){
      const v=d*w*.467
      run(white,v,.241,.272,.493)
      run(iron,v,.727,.121,.096)
      for(let j=0;j<6;j++){
        const t=j/5,p=place(t*end,v,top+(7.808-top)*t+.461)
        m.box(steel,p.x,p.y,p.z,.083,.593,.095,0,yaw)
      }
      const p=place(3.83,v,0)
      m.box(steel,p.x,3.508,p.z,1.817,7.837,1.133,0,yaw)
    }
  }
  m.box('#69696b',-2834.281,7.428,2275.721,24.79,.682,9.43,0,.18)
  m.box(cement,-2834.281,3.08,2275.721,24.264,8.17,9.065,0,.18)
  m.box('#5e645e',-2833.48,7.801,2278.79,24.515,.109,3.134,0,.18)
  for(let i=0;i<9;i++)m.add(crown,trees[i%trees.length],-2844+i*2.66,8.394,2280.81-i*.485,3.616,2.749,2.394)
  return m.finish(parent,'Cheung Tsing · Kwai Tsing Road landings')
}

function estates(parent:T.Group){
  const random=seeded(296),ink=paint(144,192,c=>{
    c.fillStyle='#e2dfd5';c.fillRect(0,0,144,192)
    for(let i=0;i<6;i++)for(let j=0;j<8;j++){
      const x=i*24,y=j*24
      c.fillStyle='#c2bcb3';c.fillRect(x+1,y,22,21)
      c.fillStyle='#4e5969';c.fillRect(x+3,y+3,18,14)
      c.fillStyle=['#738492','#485b6a','#586d75','#9c9b94'][Math.floor(random()*4)]
      c.fillRect(x+4,y+5,17,12)
      c.fillStyle='#c7c5bd';c.fillRect(x+9,y+3,1,14);c.fillRect(x+16,y+3,1,14)
      c.fillRect(x+3,y+9,18,1)
      if(random()>.29){
        c.fillStyle='#8e9498';c.fillRect(x+13,y+14,9,6)
        c.fillStyle='#d4d2c2';c.fillRect(x+12,y+14,9,4)
        c.fillStyle='#6c7477';c.fillRect(x+15,y+15,5,2)
      }
      if(random()>.67){
        c.fillStyle=random()>.49?'#b58474':'#728797';c.fillRect(x+3,y+14,6,5)
      }
    }
  })
  const glow=paint(144,192,c=>{
    c.fillStyle='#000';c.fillRect(0,0,144,192)
    for(let x=0;x<144;x+=24)for(let y=0;y<192;y+=24)if(random()<.32){
      c.fillStyle=random()<.63?'#fed991':'#a6c5cb';c.fillRect(x+4,y+5,5,11)
      c.fillRect(x+10,y+5,6,11)
    }
  })
  // Long low slabs and the newer towers share the same geographic origin.
  // Vertical exaggeration preserves floor rhythm when viewed from the road.
  const blocks=[
    ['青荷樓',-2936.2,2407.04,.372,30.74,15.91,41,21.2,'#aaa497'],
    ['青蘭樓',-2808.01,2316.07,-1.37,23.85,13.33,41,34.7,'#99a3a3'],
    ['俊豪閣',-2772.96,2351.52,-.486,21.72,10.82,24,26.61,'#c3b6a0'],
    ['青葵樓',-2751.38,2341.91,1.893,50.34,5.96,13,17.44,'#aea9a2'],
    ['青桃樓',-2777.62,2316.04,-.221,31.41,6.95,13,22.89,'#aea9a2'],
  ] as const
  const materials:T.MeshLambertMaterial[]=[]
  for(const [name,x,z,yaw,w,d,floors,ground,accent] of blocks){
    const m=new Module(),h=floors*1.646
    const high=floors>20,units=Math.round(w/2.11),depth=high?.764:.873
    const facade=new T.MeshLambertMaterial({map:repeated(ink,units/6,floors/8),
      emissiveMap:repeated(glow,units/6,floors/8),emissive:0xffe6bb})
    materials.push(facade)
    m.box('#867f76',0,-(ground+1)/2,0,w+4.77,ground+1,d+4.73)
    m.box('#b8b7ad',0,-.333,0,w+4.991,.691,d+4.24)
    m.box(facade,0,h/2,0,w,h,d*depth)
    for(const s of sides){
      m.box(accent,0,h*.504,d*.374*s,w*.134,h*1.011,d*.244)
      m.box(white,0,h*.5,d*.467*s,w*.089,h*1.028,d*.106)
      m.box(accent,w*.474*s,h/2,0,w*.06,h,d*.93)
      for(let j=0;j<floors;j++){
        const y=(j+.532)*1.646
        m.box(j%13?'#535861':'#c6af85',w*.505*s,y,d*.181,.109,.76,d*.194)
        m.box(white,w*.505*s,y-.43,d*.181,.162,.114,d*.231)
        m.box('#5c696b',w*.505*s,y,-d*.322,.123,.819,d*.114)
      }
      m.box(white,w*.506*s,h/2,0,.227,h,.438)
      if(high)m.box(facade,w*.279*s,h/2,0,w*.349,h,d*.937)
      for(const q of sides)for(let n=0;n<units/2;n+=2){
        const u=(n+.526)*s*w/units
        m.box(white,u,h/2,d*(high?.465:.447)*q,.221,h,.35)
      }
      for(let j=0;j<floors;j+=high?4:2)
        m.box(white,0,j*1.646,d*.466*s,w+.096,.115,.243)
      m.box(white,0,h+.321,d*.479*s,w+.111,.637,.144)
      m.box('#b8b5a4',w*.259*s,h+.646,0,w*.297,1.493,d*.427)
    }
    m.box(iron,0,h+.089,0,w,.165,d*.954)
    m.box(accent,0,h+1.301,0,w*.176,2.391,d*.749)
    m.box(white,0,h+2.591,0,w*.193,.27,d*.781)
    m.pipe(charcoal,0,h+4.583,0,.11,5.707)
    m.pipe('!#ff6451',0,h+7.424,0,.276,.203)
    const group=m.finish(parent,'Cheung Tsing · '+name,x,z,yaw)
    group.position.y=ground
    group.traverse(o=>o.castShadow=false)
  }
  return (hour:number,rain:boolean)=>{
    const night=nightfall(hour)
    for(const material of materials)material.emissiveIntensity=.072+night*.961+(rain?.155:0)
  }
}

export function cheungHills(parent:T.Group,art:Art){
  const rng=seeded(339)
  const soil=paint(96,96,c=>{
    c.fillStyle='#e8e2d7';c.fillRect(0,0,96,96)
    for(let i=0;i<2048;i++){
      c.fillStyle=i%2?'#5e5d482d':'#fffdea60'
      c.fillRect(Math.floor(rng()*96),Math.floor(rng()*96),Math.floor(rng()*5)+1,Math.floor(rng()*3)+1)
    }
  })
  soil.wrapS=soil.wrapT=T.RepeatWrapping
  const cap=hills(parent,soil,0)
  const banks=sides.map(d=>[hills(parent,soil,d),approaches(parent,art,d)])
  banks[1].push(landings(parent))
  const lamps=estates(parent)
  return (p:Point,hour:number,rain:boolean,follow:boolean,rightSide:boolean)=>{
    const cut=follow&&p.z<3024&&p.z>2218
    cap.visible=!cut
    banks.forEach((objects,i)=>{
      for(const o of objects)o.visible=!(cut&&rightSide===(i===1))
    })
    lamps(hour,rain)
  }
}
