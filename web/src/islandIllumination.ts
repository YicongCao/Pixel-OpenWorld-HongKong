import * as T from 'three'
import { Module, paint, seeded } from './art'

// One small rear window per use, with the mullions, goods, awning and
// reflections still in front of it. Only the interiors emit light at dusk.
function room(usage:'office'|'display'|'lobby'|'samples'){
  const office=usage==='office',lobby=usage==='lobby'
  const map=paint(96,96,c=>{
    const r=seeded(512)
    function rect(tint:string,x:number,y:number,w:number,h:number){
      c.fillStyle=tint
      c.fillRect(x,y,w,h)
    }
    const gradient=c.createLinearGradient(0,0,0,96)
    gradient.addColorStop(0,office?'#66889e':'#7f5037')
    gradient.addColorStop(.24,office?'#e0edce':'#ffe5a6')
    gradient.addColorStop(.66,office?'#708890':'#c48863')
    gradient.addColorStop(1,'#394155')
    c.fillStyle=gradient
    c.fillRect(0,0,96,96)
    if(office){
      for(let i=0;i<3;i++){
        const x=8+i*29
        rect('#f9fadd',x,12,23,3)
        rect('#375466',x,51+i*2,19,13)
        rect('#243f4a',x+8,64,3,7)
        rect('#64716b',x-2,77,24,16)
      }
      rect('#44505b',0,68,96,4)
      for(let j=1;j<8;j++)rect('#344e605f',0,4+j*4,96,2)
    }else if(lobby){
      for(let i=0;i<5;i++){
        rect('#81533b',8+i*18,15,4,58)
        rect('#e3af73',9+i*18,15,2,57)
        rect('#fffbcd',i*18+6,9,9,2)
      }
      for(const x of [18,73]){
        rect('#69412d',x,0,1,25)
        for(let j=-3;j<4;j++)rect(j%2?'#ffedaa':'#ffffd0',x+j*2,22,2,17-3*Math.abs(j))
      }
      rect('#643c38',0,68,96,5)
      rect('#ffdc9c',0,73,96,2)
      rect('#624442',32,62,33,9)
      rect('#fff1c8',31,60,35,2)
    }else if(usage==='samples'){
      // The building-supply strip has tall panels and finish samples.
      rect('#754e34',0,17,96,73)
      for(const [i,color] of ['#d5c3aa','#80a59e','#a88676','#c8b699','#7a908f'].entries()){
        const left=4+18*i,top=22+i*4
        rect(color,left,top,17,83-top)
        for(let j=0;j<17;j++){
          rect('#f5eddb66',left+Math.floor(r()*15),top+Math.floor(r()*26),3,1)
        }
        rect('#fff6cf',left+2,top+3,7,2)
        rect('#423d37',left+2,top+6,4,1)
      }
      rect('#454445',0,78,96,5)
      for(let k=0;k<3;k++)rect('#fffacc',9+k*31,11,13,4)
    }else{
      for(let i=0;i<3;i++){
        rect('#674936',0,34+i*19,96,4)
        rect('#ffde8f',0,38+i*19,96,1)
        for(let j=1;j<10;j++){
          const h=6+Math.floor(r()*8)
          rect(['#a44736','#437f72','#d8b982','#eddcc4','#703e41'][Math.floor(r()*5)],j*9-2,34+i*19-h,7,h)
          rect('#f6dfac',j*9-2,36+i*19-h,7,1)
        }
      }
      for(let j=0;j<4;j++)rect('#ffffd8',6+23*j,9,12,4)
    }
    rect('#304052aa',0,0,96,4)
    rect('#272f38a9',0,86,96,10)
    for(const x of [2,93])rect('#252d3eb6',x,0,2,96)
  })
  const surface=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:'#ffffff'})
  surface.name='Island · '+usage
  return surface
}

// A perforated fine layer breaks up the silhouette of the solid crowns.
// The underlying volume still supplies depth, shadows and the broad colours.
function foliage(){
  const map=paint(72,72,c=>{
    const r=seeded(141)
    for(let i=0;i<86;i++){
      const a=i*2.4,d=28*Math.sqrt(r())
      const x=35+d*Math.cos(a),y=32+d*Math.sin(a)
      for(let j=0;j<13;j++){
        const u=Math.floor(x+11*r()-5),v=Math.floor(y+11*r()-5)
        c.fillStyle=['#a6bc58','#879b4e','#597b39','#49662f','#365635','#2b4937'][Math.max(0,Math.min(5,Math.floor((v+14*r()-6)/12)))]
        c.fillRect(u,v,2+Math.floor(3*r()),2+Math.floor(2*r()))
      }
    }
  })
  return new T.MeshLambertMaterial({map,alphaTest:.5,side:T.DoubleSide,emissiveMap:map,emissive:'#f1b573'})
}

export function islandIllumination(){
  const leaves=foliage(),samples=room('samples')
  const display=room('display'),office=room('office'),lobby=room('lobby')
  const brass=new T.MeshLambertMaterial({color:'#cc945a',emissive:'#ffc570'})
  const strip=new T.MeshLambertMaterial({color:'#ece4ca',emissive:'#ffe9a8'})
  const mask=paint(64,64,c=>{
    const gradient=c.createRadialGradient(32,32,0,32,32,32)
    gradient.addColorStop(0,'#fff9e7')
    gradient.addColorStop(.48,'#ffeab879')
    gradient.addColorStop(1,'#ffd6ab00')
    c.fillStyle=gradient
    c.fillRect(0,0,64,64)
  })
  const pool=new T.MeshBasicMaterial({map:mask,transparent:true,depthWrite:false,
    color:'#ffb765',blending:T.AdditiveBlending})
  pool.name='Island · paving light'
  const white=pool.clone()
  white.color.set('#e4efff')
  const update=(dusk:number)=>{
    leaves.emissiveIntensity=.016+.172*dusk
    samples.emissiveIntensity=.042+.77*dusk
    brass.emissiveIntensity=.055+.63*dusk
    strip.emissiveIntensity=.17+1.1*dusk
    display.emissiveIntensity=.073+.696*dusk
    office.emissiveIntensity=.024+.445*dusk
    lobby.emissiveIntensity=.095+.743*dusk
    pool.opacity=.295*dusk
    white.opacity=.218*dusk
  }
  update(0)
  return {lobby,office,display,samples,leaves,brass,strip,pool,white,update}
}
export type IslandLighting=ReturnType<typeof islandIllumination>

// Gold and silver mullions and a recessed warm lobby on Harbour Road.
// Keep the sign on a dark panel, ahead of the entrance's vertical strips.
export function plaza(m:Module,f:IslandLighting,w:number,columns:number){
  const span=w/columns
  for(let j=0;j<columns;j++){
    const x=span*(j+.5)-w/2
    m.panel(f.lobby,x,1.91,.115,span-.13,3.31)
    m.box('#97704d',x,1.92,.282,.072,3.29,.096)
    for(const side of [-1,1]){
      m.box(f.brass,x+side*.136,1.4,.327,.035,.74,.054)
      m.box(f.brass,x+side*.297,3.559,1.35,.49,.064,.24)
    }
    if(j%2===0)m.panel(f.pool,x,.212,2.24,7.43,5.1,-Math.PI/2)
    for(let k=0;k<4;k++){
      const y=5.73+k*3.33
      if((j+5*k)%7<3)m.panel(f.office,x,y,.17,span-.136,2.482)
      if(j%3===1){
        m.box(f.brass,x+span*.5,y,.321,.063,3.26,.051)
        m.box('#b4b5ae',x+span*.5-.087,y,.33,.034,3.26,.06)
      }
    }
    if(j%3===1){
      m.box('#b19778',x+span*.5,1.935,.875,.485,3.607,.516)
      m.box('#705143',x+span*.5,.45,.875,.611,.562,.641)
      m.box(f.brass,x+span*.5,3.242,.875,.632,.122,.662)
    }
  }
  m.box(f.brass,0,3.786,1.981,w+.07,.092,.12)
  m.box('#45362e',0,3.947,1.982,w+.09,.157,.111)
  m.box(f.brass,0,4.047,1.982,w+.08,.065,.118)
}
