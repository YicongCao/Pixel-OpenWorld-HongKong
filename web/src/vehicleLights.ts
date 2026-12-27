import * as T from 'three'
import { clamp, type Pose, type Point } from './road.ts'
import { type Vehicle, type Line, vehicleAt, afterRun } from './transit.ts'
import { nightfall } from './solar.ts'
import { cutCover } from './flyoverSection.ts'
import { flyoverHeight } from './flyoverLayout.ts'
import { resortPoint } from './resortDriveLayout.ts'
import { crossHeight, tunnelAmount } from './crossHarbourLayout.ts'
import { driveHeight } from './kowloonDriveLayout.ts'
import { southHeight } from './southLayout.ts'
import { eastHeight } from './eastLinksLayout.ts'

// One transparent draw for all nearby vehicles, with no additional shadow
// maps or scene lights. These are the local lens centres on the actual shells.
// +X forward, +Z offside. Lengths below are full widths and heights.
type Lamp=[number,number,number,number,number]
type Lights={head:Lamp[],tail:Lamp[]}
const bus:Lights={head:[[5.78,.71,.95,.35,.18]],tail:[[-5.775,.78,1.15,.18,.39]]}
const airport:Lights={head:[[5.848,.649,.95,.106,.106],[5.848,.841,1.018,.106,.106]],
  tail:[[-5.801,.641,1.142,.202,.109],[-5.801,.935,1.142,.202,.109]]}
const shuttle:Lights={head:[[5.862,.648,1.043,.096,.096],[5.862,.825,.999,.096,.096]],
  tail:[[-5.838,.701,1.131,.122,.122],[-5.838,1.334,1.131,.122,.122]]}
const cab:Lights={head:[[2.286,.69,.58,.36,.166]],tail:[[-2.282,.671,.661,.366,.099]]}

export function motorwayLamps(length:number,w:number,r:number):Lights {
  return {head:[[length+.058,r+.349,w*.764,.367,.143]],tail:[[-length-.065,r+.272,w*.796,.328,.184]]}
}

type Car=Pose & {y?:number,pitch?:number,s?:number,dir?:number,speed?:number}
function level(v:Car,d:number,code:string){
  if(v.s!==undefined)return code.startsWith('R8')?resortPoint(v.s+d).y:flyoverHeight(v.s+(v.dir??1)*d)
  const x=v.x+Math.cos(v.yaw)*d,z=v.z-Math.sin(v.yaw)*d
  if(code==='H3'||code==='H4')return southHeight(x,z,v.yaw)
  if(code==='H1')return eastHeight(x,z,v.yaw)
  if(code==='H2'||code==='H2K')return crossHeight(x,z,v.yaw)+driveHeight(x,z,v.yaw)
  return v.y??0
}

const vertexShader=`
attribute vec3 origin,axis,energy;
attribute vec4 style;
attribute vec2 grade;
varying vec3 light,at;
varying vec2 q,eye;
varying vec4 spec;
void main(){
  vec3 side=normalize(cross(axis,vec3(0,1,0)));
  vec3 view=cameraPosition-origin;
  float range=length(view);
  vec3 dir=view/max(.01,range);
  spec=style;
  vec3 p;
  q=position.xy;
  light=energy*(1.-smoothstep(52.,95.,range));
  if(style.z<1.5){
    // Lens and narrow halo are on the outward face, never over a seat.
    p=origin+(side*q.x*style.x+cross(side,axis)*q.y*style.y)*1.8;
    light*=smoothstep(-.02,.48,dot(dir,axis));
    eye=vec2(0.);
  }else{
    // Follow the grade with three road samples per pool. Fade the far end
    // before reaching a kerb on the outside of a tight corner.
    float t=.5+.5*q.y;
    q=vec2(q.x*style.x,t*style.y);
    p=origin+axis*q.y+side*q.x;
    p.y+=t*grade.x+4.*t*(1.-t)*grade.y;
    eye=vec2(dot(dir,side),dot(dir,axis));
  }
  at=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`

const fragmentShader=`
varying vec3 light,at;
varying vec2 q,eye;
varying vec4 spec;
void main(){
  float a;
  if(spec.z<1.5){
    vec2 d=abs(q);
    float shape=spec.z<.5 ? max(d.x,d.y) : length(q);
    a=(1.-smoothstep(.217,.31,shape))+.27*exp(-5.6*dot(q,q));
  }else{
    float t=q.y/spec.y;
    float w=spec.x*(.27+.73*t);
    float spread=q.x/w;
    a=smoothstep(0.,.15,t)*pow(1.-t,1.65)*exp(-1.37*spread*spread);
    // The wet glint runs towards the eye. Break it into short, stationary
    // asphalt flecks rather than attaching a moving noise texture to a bus.
    if(spec.w>.001){
      float off=abs(q.x*eye.y-q.y*eye.x);
      vec2 tile=fract(floor(at.xz*vec2(14.,19.))*vec2(.1031,.1137));
      float grain=fract((tile.x+tile.y)*(tile.x*5.27+tile.y*9.82));
      float wet=exp(-off*5.1)*smoothstep(-.14,.39,dot(q,eye));
      a+=spec.w*wet*(.44+1.86*grain)*(1.-smoothstep(.18,1.,t));
    }
    a*=1.-smoothstep(.73,1.,abs(q.x)/spec.x);
  }
  gl_FragColor=vec4(light,a);
}`

const warm=new T.Color(0xffe2ac),white=new T.Color(0xfff4d8)
const red=new T.Color(0xff3532),amber=new T.Color(0xff972e)
const sides=[-1,1]

export function vehicleLights(scene:T.Object3D) {
  const limit=512,geometry=new T.InstancedBufferGeometry()
  const plane=new T.PlaneGeometry(2,2,1,4)
  geometry.setIndex(plane.index)
  geometry.setAttribute('position',plane.getAttribute('position'))
  function buffer(name:string,size:number) {
    const a=new T.InstancedBufferAttribute(new Float32Array(limit*size),size).setUsage(T.DynamicDrawUsage)
    geometry.setAttribute(name,a)
    return a
  }
  const origin=buffer('origin',3),axis=buffer('axis',3),energy=buffer('energy',3)
  const style=buffer('style',4),grade=buffer('grade',2)
  const material=new T.ShaderMaterial({vertexShader,fragmentShader,blending:T.AdditiveBlending,
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Traffic · lamps and road pools'
  mesh.visible=mesh.frustumCulled=false
  mesh.raycast=()=>{}
  scene.add(mesh)
  let count=0,night=0,rain=0,eye:Point
  function begin(p:Point,hour:number,wet:number) {
    eye=p
    night=nightfall(hour)
    rain=wet
    count=0
  }
  function emit(v:Car,kit:Lights,code:string,brake:number,cover:number) {
    const on=Math.max(night,cover,rain*.36)
    const dist=Math.hypot(v.x-eye.x,v.z-eye.z)
    if(dist>=86 || on+brake<.004)return
    const gain=1-T.MathUtils.smoothstep(dist,62,86)
    const edge=1-T.MathUtils.smoothstep(dist,43,56)
    const c=Math.cos(v.yaw),s=Math.sin(v.yaw),cos=Math.cos(v.pitch??0),sin=Math.sin(v.pitch??0)
    function part(x:number,y:number,z:number,w:number,h:number,mode:number,
      color:T.Color,power:number,side=0,rise=0,bend=0) {
      if(power<.003||count>=limit)return
      const road=mode===2,dir=Math.sign(x)
      const dx=road?x:cos*x-sin*y,dy=road?y:(v.y??0)+sin*x+cos*y
      origin.setXYZ(count,v.x+c*dx+s*z,dy,v.z-s*dx+c*z)
      if(side)axis.setXYZ(count,s*side,0,c*side)
      else axis.setXYZ(count,c*dir*(road?1:cos),road?0:sin*dir,-s*dir*(road?1:cos))
      style.setXYZW(count,w,h,mode,road?rain*(1-cover):0)
      grade.setXY(count,rise,bend)
      const value=(side?edge:gain)*power
      energy.setXYZ(count++,color.r*value,color.g*value,color.b*value)
    }
    const head=kit===cab||kit===bus?warm:white
    for(const front of [true,false]){
      const bank=front?kit.head:kit.tail,color=front?head:red
      const power=front?on*.93:on*.36+brake*.63
      if(power<.003)continue
      const [x,,z]=bank[0]
      for(const side of sides)for(const [l,y,u,w,h] of bank){
        part(l,y,u*side,w,h,w===h?1:0,color,power)
      }
      if(dist>=62)continue
      const fast=T.MathUtils.smoothstep(v.speed??0,7.8,17)
      const length=front?(kit===cab?6.3:8.7+fast*(code?10:4)):2.83,width=front?2.3+fast*.56:1.39
      const offset=Math.sign(x)*length
      const y=level(v,x,code),end=level(v,x+offset,code),mid=level(v,x+offset*.5,code)
      const pool=on*(front?.174:.027+.093*brake)*(1-T.MathUtils.smoothstep(dist,43,62))
      for(const side of sides)part(x,y+.033,z*side,width,length,2,color,pool,0,end-y,mid-(end+y)*.5)
    }
    if(dist>=56)return
    for(const side of sides){
      if(kit===cab){
        part(2.16,.69,.867*side,.197,.133,0,amber,.58*on,side)
        part(-2.206,.671,.865*side,.131,.096,0,red,.31*on+.61*brake,side)
        part(-.1,1.68,.157*side,.587,.195,0,warm,.42*on,side)
      }else if(code){
        for(const x of [-5.04,-1.67,kit===shuttle&&side>0?2.42:1.97,4.75]){
          if(x<4||side>0)part(x,.62,1.261*side,.187,.082,0,amber,.47*on,side)
        }
        if(kit===bus)part(-5.714,.78,1.246*side,.102,.37,0,red,.29*on+.59*brake,side)
      }
    }
  }
  function coach(line:Line,v:Vehicle,clock:number){
    const distance=Math.hypot(v.x-eye.x,v.z-eye.z)
    if(afterRun(v)||distance>86)return 0
    const r8=line==='r8a'||line==='r8b'
    const cover=line==='a21'?cutCover(v.s!):line==='h2'||line==='h2k'?tunnelAmount(v.x,v.z):0
    const brake=v.parked||v.eta<.18?1:clamp((v.speed-vehicleAt(line,clock+.18).speed)*4)
    emit(v,line==='a21'?airport:r8?shuttle:bus,v.code,brake,cover)
    return Math.max(night,cover,rain*.3)*(1-T.MathUtils.smoothstep(distance,62,86))
  }
  function finish(){
    geometry.instanceCount=count
    mesh.visible=count>0
    if(count)for(const a of [origin,axis,energy,style,grade]){
      a.clearUpdateRanges()
      a.addUpdateRange(0,count*a.itemSize)
      a.needsUpdate=true
    }
  }
  return {begin,coach,finish,taxi:(p:Pose)=>emit(p,cab,'',0,0),
    motorway:(v:Car & {s:number},kit:Lights)=>emit(v,kit,'',0,cutCover(v.s))}
}
