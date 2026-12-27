import * as T from 'three'
import { Module, paint, seeded } from './art'
import { canopyLevel, columnLines, columnRows, pitch, roof, upper } from './hzmbLayout'
import { bar, blue, edge, half, ink, ivory, lamp, night, pearl, placard, sides, sign,
  steel, teal, type Frame, type PortKit, type XYZ } from './hzmbKit'

const glass=new T.MeshPhongMaterial({color:'#6aabc6',specular:'#bfd6df',transparent:true,opacity:.344,
  side:T.DoubleSide,depthWrite:false,shininess:37})
glass.forceSinglePass=true
const post=new T.CylinderGeometry(.428,.731,1,12)
const collar=new T.CylinderGeometry(.619,.452,1,12)
const bead=new T.SphereGeometry(.5,9,6)
const steelBlue='#617887'

// The roof has two curvatures. Its long section dips behind each projecting
// arch, and each short barrel meets its neighbour in a recessed dark gutter.
function skin(a:number,b:number,inner:boolean){
  const vertices:number[]=[],uv:number[]=[],triangles:number[]=[]
  const start=roof.start,span=roof.end-start
  const nu=120,nv=10
  for(let i=a;i<b;i++){
    const base=vertices.length/3
    for(let p=0;p<=nu;p++){
      const u=start+span*p/nu
      for(let q=0;q<=nv;q++){
        const v=roof.left+(i+q/nv)*pitch
        const y=canopyLevel(u,v)
        vertices.push(u,y+(inner?-.355:.088),v)
        uv.push((u-start)/7.14,(v-roof.left)/pitch)
        if(!p||!q)continue
        const index=base+p*(nv+1)+q
        const left=index-nv-1
        if(inner)triangles.push(left-1,index-1,index,left-1,index,left)
        else triangles.push(left-1,index,index-1,left-1,left,index)
      }
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  mesh.setIndex(triangles)
  mesh.computeVertexNormals()
  return mesh
}

function roofMaterial(internal:boolean) {
  const map=paint(128,192,c=>{
    c.fillStyle=internal?'#433e38':'#74818a'
    c.fillRect(0,0,128,192)
    const random=seeded(598)
    for(let j=0;j<32;j++){
      const y=j*6
      c.fillStyle=internal?['#cf8b40','#dda34e','#e6a950'][Math.floor(random()*3)]:'#d8d7cb'
      c.fillRect(0,y,128,internal?4:5)
      c.fillStyle=internal?'#f8cb7e':'#f5eed9';c.fillRect(0,y,128,1)
      c.fillStyle=internal?'#ad6427':'#a7acaa';c.fillRect(0,y+4,128,1)
    }
    c.fillStyle=internal?'#382f28':'#617380'
    c.fillRect(0,0,128,3)
    c.fillRect(0,189,128,3)
    if(!internal){
      c.fillStyle='#627785';c.fillRect(0,0,1,192)
      c.fillStyle='#9ca7a3';c.fillRect(62,0,1,192)
    }else{
      for(let j=0;j<4;j++)for(let i=0;i<2;i++){
        c.fillStyle='#fbeacf';c.fillRect(29+64*i,22+48*j,4,3)
      }
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  const mat=new T.MeshLambertMaterial({map,emissive:internal?'#ffce9b':'#bbd4e5',
    emissiveMap:map,emissiveIntensity:internal?.375:.095})
  return mat
}

function canopy(k:PortKit){
  const outside=roofMaterial(false),inside=roofMaterial(true)
  for(let i=0;i<roof.rows;i+=2){
    const m=new Module()
    m.add(skin(i,i+2,false),outside,0,0,0,1,1,1)
    m.add(skin(i,i+2,true),inside,0,0,0,1,1,1)
    k.place(m,'ribbed roof bays '+(i/2+1),760,'overhead')
  }
  // Light slots run over the curve at the cross frames. Larger ribs have a
  // darker lower chord and a bright narrow cap on the weather-facing edge.
  for(const [j,u] of [roof.start,...columnLines,roof.end].entries()){
    const section=new Module()
    const border=j===0||j===columnLines.length+1
    const n=border?12:7
    for(let i=0;i<roof.rows*n;i++){
      const a=roof.left+pitch*i/n,b=a+pitch/n
      const h=canopyLevel(u,a),l=canopyLevel(u,b)
      bar(section,ink,[u,h-.529,a],[u,l-.529,b],border?.729:.216,border?.386:.308)
      if(border){
        const x=u+(j===0?-.288:.288)
        bar(section,edge,[x,h-.141,a],[x,l-.141,b],.246,.581)
        bar(section,steelBlue,[x+(j===0?-.14:.14),h-.043,a],[x+(j===0?-.14:.14),l-.043,b],.031,.095)
        bar(section,pearl,[u,h+.124,a],[u,l+.124,b],.194,.203)
      }else{
        const glassSlot=(Math.floor(i/n)+j)%2===0
        if(glassSlot)bar(section,'#76919d',[u,h+.102,a],[u,l+.102,b],.976,.179)
        if(u<72&&i%2===0){
          section.box(lamp,u,h-.697,a,.126,.046,.155)
          if(glassSlot)bar(section,pearl,[u-.481,h+.199,a],[u-.481,l+.199,b],.026,.068)
        }
      }
    }
    k.place(section,'wave section '+j,border?574:287,'overhead')
  }
  for(let j=0;j<=roof.rows;j++){
    const m=new Module()
    const z=roof.left+pitch*j
    const side=j===0||j===roof.rows
    for(let i=0;i<80;i++){
      const u=roof.start+(roof.end-roof.start)*i/80,v=roof.start+(roof.end-roof.start)*(i+1)/80
      const a=canopyLevel(u,z),b=canopyLevel(v,z)
      bar(m,ink,[u,a-.31,z],[v,b-.31,z],.35,.764)
      bar(m,side?ivory:steel,[u,a+.113,z],[v,b+.113,z],.415,.135)
      if(!side){
        for(const s of sides)bar(m,pearl,[u,a+.112,z+.205*s],[v,b+.112,z+.205*s],.046,.046)
      }
    }
    k.place(m,'long roof gutter '+j,453,'overhead')
  }
  return (f:Frame)=>{
    inside.emissiveIntensity=.349+.579*f.dark
    inside.emissive.set(f.dark>.57?'#ffba8b':'#ffdaa8')
  }
}

function fork(m:Module,x:number,v:number){
  const pivot=10.862+.227*Math.cos(x*.4)
  m.add(post,pearl,x,pivot*.49,v,1,pivot*.98,1)
  m.add(collar,ink,x,pivot-.167,v,1,.799,1)
  m.add(bead,steelBlue,x,pivot+.17,v,.917,.787,.917)
  for(const s of sides)for(const q of sides){
    const u=x+q*(x<46?8.32:x>164&&q>0?3.781:5.883)
    const z=v+s*(Math.abs(v)>31?4.262:5.38)
    const top=canopyLevel(u,z)-.319
    const a:XYZ=[x,pivot+.151,v],b:XYZ=[u,top,z]
    bar(m,ink,a,b,.327,.327,true)
    bar(m,steelBlue,[x+(u-x)*.7,pivot+(top-pivot)*.7,v+(z-v)*.7],b,.228,.228,true)
    m.add(bead,edge,u,top,z,.424,.483,.426)
  }
}

function supports(k:PortKit){
  const inner=new Module()
  for(const [j,u] of columnLines.entries()){
    const row=new Module()
    for(let i=0;i<columnRows.length;i++){
      const m=j===0?new Module():j<3?row:inner
      fork(m,u,columnRows[i])
      if(j===0)k.place(m,'tree column '+j+'/'+i,341)
    }
    if(j>0&&j<3)k.place(row,'tree row '+j,239)
  }
  k.place(inner,'interior tree rows',136)
}


function arrivals(k:PortKit) {
  const shell=new Module(),tiles=new Module(),sun=new Module()
  const widths=[-39.04,-29.01,-11.99,10.46,31.43]
  const doors=[-34.78,-17.28,.856,21.291]
  const signs=[sign('入境大堂','Arrivals',teal),sign('出境大堂','Departures',blue)]
  const inner=sign('香港口岸','HONG KONG PORT',night,pearl,501)
  shell.box('#bbb7a6',97.33,.114,-3.813,91.36,.297,70.38)
  shell.box('#434850',97.33,upper-.31,-3.813,91.36,.682,70.38)
  shell.box('#535c5f',95.981,2.738,-4.13,66.291,5.926,70.89)
  shell.box('#455864',99.693,10.381,-4.13,72.871,5.223,70.931)
  // Stainless gates at ground level, with the upper departure hall aligned
  // to the four bridges from the drop-off deck. No public access is implied
  // behind the glass doors.
  for(const [i,v] of doors.entries()){
    const m=new Module()
    const x=51.37
    m.box(ink,x+.151,3.391,v,.489,6.19,7.061)
    for(const [j,floor] of [.254,upper].entries()){
      const y=floor+1.681
      m.box('#526975',x-.158,y+.122,v,.247,3.498,6.69)
      for(const a of sides){
        m.box('#956c42',x+.103,y,v+a*3.558,1.12,3.549,.487)
        m.box('#9dbcc4',x-.316,y,v+a*1.484,.066,2.899,2.872)
        m.box('#284e62',x-.356,y-.242,v+a*1.484,.036,2.118,2.783)
        for(const z of [1.372,2.989])m.box(steel,x-.389,y,v+a*z,.157,3.137,.103)
        for(const h of [.948,1.186])m.box(edge,x-.406,floor+h,v+a*1.508,.088,.045,2.814)
        m.box(lamp,x-.586,floor+3.226,v+a*1.513,.492,.059,2.741)
        m.box(pearl,x-.588,floor+.052,v+a*1.419,2.813,.109,2.807)
      }
      m.box(edge,x-.641,y+1.698,v,1.721,.201,7.426)
      placard(m,signs[j],x-1.347,floor+3.908,v,4.781,.927,-half,steel)
      m.box(glass,x-.437,y,v,.026,3.253,6.249)
    }
    for(const z of [v-3.632,v+3.632])m.box(steel,x+.061,7.251,z,.433,14.412,.306)
    k.place(m,'paired arrival / departure doors '+i,236)
    if(i===1){
      placard(sun,inner,50.731,12.914,v+8.237,7.965,1.374,-half,steel)
    }
  }
  for(const [i,v0] of widths.slice(0,-1).entries()){
    const hi=widths[i+1]
    const n=Math.ceil((hi-v0)/1.537),step=(hi-v0)/n
    for(let j=0;j<n;j++){
      const v=v0+(j+.5)*step,x=51.71
      const h=canopyLevel(x,v)-.746
      const isDoor=doors.some(z=>Math.abs(v-z)<3.18)
      tiles.box('#254658',58.332,h*.5,v,.169,h,step+.033)
      for(const y0 of [0,upper]){
        const tall=y0>0?h-y0:upper
        const y=y0+tall*.5
        tiles.box('#475c5d',57.551,y,v,.396,tall-.157,step-.035)
        if(j%3===1)tiles.box(lamp,57.122,y0+3.853,v,.074,.611,step-.17)
        else tiles.box('#be9963',57.091,y0+3.937,v,.103,1.101,step-.148)
        if(isDoor)continue
        tiles.box(glass,x,y,v,.071,tall-.01,step-.023)
        tiles.box(steel,x-.042,y,v-step*.5,.227,tall,.071)
        tiles.box('#b7c2c0',x-.073,y+.357,v,.113,.065,step)
        tiles.box('#44585c',x-.053,y0+.174,v,.092,.318,step)
        tiles.box('#7d9eac',x-.063,y+1.314,v,.062,.517,step)
      }
      const a=v-step*.5,b=v+step*.5
      const lo=canopyLevel(x,a)-.549,hi=canopyLevel(x,b)-.549
      bar(tiles,'#465666',[x-.115,lo-.25,a],[x-.115,hi-.25,b],.419,.843)
      bar(tiles,'#a4b3b3',[x-.367,lo-.568,a],[x-.367,hi-.568,b],.133,.066)
    }
  }
  // A continuous shadow band closes the gaps between the glazed wings,
  // the upper portals and the sloping soffit over the departures deck.
  for(const [i,z] of doors.entries()){
    const x=51.117
    const y=upper+4.865
    tiles.box('#394e60',x+.331,y+.941,z,.482,2.562,6.91)
    for(let j=-2;j<=2;j++){
      const v=z+j*1.351
      const h=canopyLevel(x,v)-.546-y
      tiles.box(i%2?'#556976':'#607482',x+.185,y+h*.5,v,.212,h,1.338)
      tiles.box(edge,x+.063,y+.412,v,.106,.058,1.342)
    }
  }
  for(const s of sides){
    const z=s<0?-39.417:31.385
    tiles.box('#557988',53.758,6.871,z,4.675,13.562,.19)
    for(let j=0;j<5;j++)tiles.box(edge,53.751,.717+j*2.712,z+.12*s,4.689,.081,.086)
  }
  for(let i=0;i<6;i++){
    const m=new Module()
    const x=63.14+i*14.569
    for(const s of sides){
      const z=s>0?31.416:-39.991
      const colour=['#6e8083','#768888','#829791'][i%3]
      m.box(colour,x,7.689,z,14.284,14.978,.153)
      for(let j=0;j<5;j++){
        const h=1.546+j*3.034
        m.box('#2c4b56',x,h,z+.142*s,14.271,2.673,.139)
        m.box('#6993a0',x,h+.711,z+.243*s,14.25,.881,.023)
        m.box('#9cb4bd',x,h+.911,z+.283*s,14.227,.044,.067)
        m.box(ink,x,h-1.184,z+.273*s,14.224,.268,.101)
      }
      for(let j=-4;j<=4;j++)m.box(steel,x+j*1.563,7.452,z+.347*s,.093,14.463,.148)
      if(i%2===0){
        const centre=z+s*4.27
        m.box('#637989',x+1.218,5.499,centre,12.511,10.883,8.46)
        for(const h of [2.387,5.394,8.428]){
          m.box('#3b5661',x+1.222,h,centre+4.137*s,12.446,2.186,.331)
          m.box('#93acaa',x+1.161,h+.241,centre+4.417*s,12.787,.094,.129)
          m.box('#5b7984',x-5.116,h,centre,.213,2.147,8.494)
          m.box(steel,x-5.246,h+.239,centre,.119,.087,8.554)
        }
      }
    }
    k.place(m,'glass annex '+i,463)
  }
  k.place(shell,'two hall floors',521)
  k.place(tiles,'unitised curtain wall',413)
  k.place(sun,'port identification',209)
}

function pedestrian(k:PortKit){
  // Glass lift towers and stairs are outside the travelling envelope,
  // with escape landings visible at the two ends of the drop-off viaduct.
  for(const [i,v] of [-48.778,40.579].entries()){
    const m=new Module()
    const s=2*i-1
    const x=43.438
    m.box('#49585b',x+1.874,5.638,v,3.511,11.162,4.371)
    m.box('#182b37',x+.091,5.317,v,.148,10.439,4.45)
    for(let j=-1;j<=1;j++)m.box(steel,x+.017,5.324,v+j*2.147,.173,10.486,.122)
    for(let j=0;j<8;j++)m.box(edge,x-.013,.351+j*1.456,v,.101,.123,4.447)
    m.box(glass,x-.11,5.303,v,.082,10.436,4.425)
    m.box(ink,x+1.764,11.214,v,4.893,.411,5.174)
    m.box('#b4bdb5',x+.087,upper-.256,v-2.497*s,4.735,.513,3.013)
    for(const side of sides){
      const u=48.147+side*.786
      const base=side<0?.177:upper*.5,d=s*-side
      for(let j=0;j<21;j++){
        const z=v+d*(j*.272-2.719)
        m.box(ivory,u,base+j*.183,z,1.406,.211,.334)
        if(j%4===0)m.box(ink,u+side*.658,base+j*.183+.588,z,.042,1.067,.047)
      }
      bar(m,edge,[u+.658*side,base+1.064,v-d*2.73],[u+.658*side,base+4.844,v+d*2.715],.063)
    }
    m.box('#bbc3c2',48.154,upper*.5-.204,v+3.544*s,3.291,.216,1.611)
    placard(m,sign('升降機','Lift',teal),x-.223,upper+.32,v,2.177,.801,-half)
    k.place(m,'lift and dogleg stair '+i,196)
  }
}

export function passengerHall(k:PortKit){
  const light=canopy(k)
  supports(k)
  arrivals(k)
  pedestrian(k)
  return light
}
