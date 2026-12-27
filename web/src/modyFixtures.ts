import * as T from 'three'
import { Module, paint, print } from './art'
import { finish, frontGlass } from './facade'
import { nightfall } from './solar.ts'

export const brass='#bd8d54',steel='#a09a8b',iron='#2d3541',ivory='#dfcfb4'
export const sides=[-1,1]

// Independent textures keep the illustrated shop lettering separate from the
// shells. Draw only the words and shapes visible from this side of Mody Road.
type Line=[string,number,number,string?]
export function lettering(lines:Line[],bg='',ink='#fff6df') {
  return print(paint(512,128,c=>{
    if(bg){
      c.fillStyle=bg
      c.fillRect(0,0,512,128)
    }
    c.fillStyle=ink
    c.textAlign='center'
    c.textBaseline='middle'
    for(const [text,y,size,font] of lines){
      c.font='bold '+size+'px '+(font??'"PingFang HK", sans-serif')
      c.fillText(text,256,y,500)
    }
  }))
}

export function hotelPlaque(oval:boolean){
  return print(paint(480,240,c=>{
    c.fillStyle='#292124'
    if(oval){
      c.beginPath()
      c.ellipse(240,120,238,117,0,0,Math.PI*2)
      c.fill()
    }else c.fillRect(0,0,480,240)
    c.fillStyle='#ffcf79'
    c.beginPath()
    c.moveTo(240,15)
    c.bezierCurveTo(202,36,208,61,240,74)
    c.bezierCurveTo(272,61,278,36,240,15)
    c.fill()
    c.textAlign='center'
    c.fillStyle='#654321'
    c.font='bold 48px Georgia'
    c.fillText('I',240,61)
    c.fillStyle='#ffdf9e'
    c.font='bold 39px Georgia'
    c.fillText('INTERCONTINENTAL',240,114,422)
    c.font='bold 29px Georgia'
    c.fillText('GRAND STANFORD',240,150,342)
    c.font='bold 46px "Kaiti TC","PingFang HK",serif'
    c.fillText('海景嘉福酒店',240,202,306)
  }))
}

export function centerSign(){
  return print(paint(1024,96,c=>{
    c.fillStyle='#d75534'
    c.beginPath()
    c.arc(49,48,41,0,Math.PI*2)
    c.fill()
    c.fillStyle='#fffaea'
    c.font='bold italic 83px Georgia'
    c.fillText('S',22,78)
    c.font='bold 71px "PingFang HK", sans-serif'
    c.fillText('尖沙咀中心',109,72,358)
    c.font='bold 52px Arial'
    c.fillText('TSIM SHA TSUI CENTRE',483,68,532)
  }))
}

// Mottled granite, doors and fittings are shared by the two centres.
export function finishes(){
  const granite=finish('#dbbf99','#ffeabe24',874)
  const rose=finish('#a77c67','#ffeabe29',41)
  const lobby=finish('#aa8265','#ffc07232',31,32)
  lobby.emissive.set('#f6a359')
  granite.emissive.set('#ffb974')
  rose.emissive.set('#eb8558')
  const wash=new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    map:paint(96,96,c=>{
      const g=c.createRadialGradient(48,48,1,48,48,48)
      g.addColorStop(0,'#ffc780ef')
      g.addColorStop(.38,'#ffb56179')
      g.addColorStop(1,'#ff953200')
      c.fillStyle=g
      c.fillRect(0,0,96,96)
    }),
  })
  const glass=frontGlass('#7caeb5')
  const warm=new T.MeshLambertMaterial({color:'#ffd9a4',emissive:'#ffb768'})
  const cool=new T.MeshLambertMaterial({color:'#a5c1cd',emissive:'#c8e3ff'})
  const bronze=new T.MeshLambertMaterial({color:'#9b7146',emissive:'#ffa362'})
  const brassLight=new T.MeshBasicMaterial({color:'#ffe8ae'})
  function update(hour:number){
    const n=nightfall(hour)
    warm.emissiveIntensity=.19+.69*n
    cool.emissiveIntensity=.1+.31*n
    bronze.emissiveIntensity=.12+.37*n
    granite.emissiveIntensity=.026+.057*n
    rose.emissiveIntensity=.019+.05*n
    lobby.emissiveIntensity=.08+.14*n
    wash.opacity=.14+.39*n
    brassLight.color.set('#ffe8ae').multiplyScalar(.64+.68*n)
    glass.opacity=.91-.45*n
  }
  return {granite,rose,lobby,wash,glass,warm,cool,bronze,brassLight,update}
}
export type Finishes=ReturnType<typeof finishes>

const leaf=new T.IcosahedronGeometry(.5)
const pot=new T.CylinderGeometry(.5,.36,1,10)
export function palm(m:Module,x:number,z:number,h=1.6){
  m.add(pot,iron,x,.22+h*.15,z,.33*h,.3*h,.33*h)
  m.pipe(brass,x,.22+h*.29,z,.34*h,.026)
  for(let j=0;j<10;j++){
    const r=2.4*j,a=.24+(j%4)*.31,d=.14*Math.sin(a)*h
    m.add(leaf,['#315b3e','#75944a','#54855d'][j%3],x+d*Math.sin(r),.22+h*(.5+.16*Math.cos(a)),z+d*Math.cos(r),
      .115*h,.55*h,.09*h,a,r)
  }
}

// One instanced draw for soft spill, broken rain reflections and short ripples.
// The UV field is attached to the paving, never to the camera or the avatar.
export function streetLight(parent:T.Group) {
  const instances:{matrix:T.Matrix4,color:T.Color}[]=[]
  const uniforms={night:{value:0},wet:{value:0},time:{value:0}}
  const mat=new T.ShaderMaterial({
    name:'Mody · wet paving',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
    vertexShader:`
      varying vec3 ink;
      varying vec2 q,at;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        q=uv*2.-1.;
        at=p.xz;
        ink=instanceColor;
        gl_Position=projectionMatrix*modelViewMatrix*p;
      }`,
    fragmentShader:`
      uniform float night,wet,time;
      varying vec3 ink;
      varying vec2 q,at;
      float hash(vec2 p){
        vec2 a=fract(p*vec2(.217,.391));
        return fract(dot(a,a.yx+31.)*(a.x+a.y));
      }
      void main(){
        float cone=pow(max(0.,1.-dot(q,q)),2.);
        float grain=hash(floor(at*vec2(6.,19.)));
        float beam=exp(-8.*abs(q.x+.048*(grain-.5)))*(1.-smoothstep(-1.,.55,q.y));
        vec2 lane=at*1.83;
        float seed=hash(floor(lane));
        float phase=fract(time*1.38+seed);
        vec2 jitter=vec2(seed,hash(floor(lane)+.3))-.5;
        float ring=1.-smoothstep(.013,.07,abs(length(fract(lane)-.5+jitter*.36)-.36*phase));
        float exposed=step(-7.85,at.y);
        float rain=beam*(grain*1.5+.28)+ring*(1.-phase)*.24*exposed;
        gl_FragColor=vec4(ink*cone,.15*night+wet*(.08+.58*night)*rain);
      }`,
  })
  function pool(x:number,z:number,w:number,d:number,color:string,y=.239){
    const matrix=new T.Matrix4().makeRotationX(-Math.PI/2).scale(new T.Vector3(w,d,1)).setPosition(x,y,z)
    instances.push({matrix,color:new T.Color(color)})
  }
  for(const x of [-34,-18,-5,11,25,35]) {
    pool(x,-5.2,8,10,'#ffdcab')
    pool(x,2.33,4.86,4.39,'#7b6e54',.056)
  }
  for(const x of [-27.6,-24,-20.4,17.8,21.5,24.8,29,33,36])
    pool(x,-9.45,5.6,6.8,x>20&&x<31?'#acdfff':'#ffbd70')
  for(const x of [-28.2,-19.8,-10.2,5.9,15,24.85,33.2])
    pool(x,-3.89,3.2,7.15,'#9cbdf6')
  for(let i=0;i<10;i++)pool(53.45+i*4.9,-28.85,5.52,5.85,i%3?'#ebb980':'#afd9ec')
  for(let i=0;i<5;i++)pool(52.42,-8.35-i*4.78,5.19,6.35,'#ebc38a')
  const light=new T.InstancedMesh(new T.PlaneGeometry(),mat,instances.length)
  light.name='Mody · light'
  instances.forEach(({matrix,color},i)=>{light.setMatrixAt(i,matrix);light.setColorAt(i,color)})
  parent.add(light)
  return (hour:number,wet:number,time:number)=>{
    uniforms.night.value=nightfall(hour)
    uniforms.wet.value=wet
    uniforms.time.value=time
    light.visible=wet>0||uniforms.night.value>0
  }
}
