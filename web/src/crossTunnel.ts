import * as T from 'three'
import { type Module, label, paint, print, repeated } from './art'
import { local, type Pose } from './road'

// The far wall and the over-ceiling service space stay in the broadside
// section. The close camera sees the continuous soffit below the ducts.
export function tunnelMaterials(){
  // One pair of lights over four panels. Bake falloff into the wall rather
  // than drawing hundreds of overlapping point lights in the submerged bore.
  function enamel(top:boolean){
    const face=paint(256,128,c=>{
      const ramp=c.createLinearGradient(0,0,0,128)
      ramp.addColorStop(0,top?'#706154':'#beab85')
      ramp.addColorStop(.38,top?'#c6af83':'#afa180')
      ramp.addColorStop(.83,top?'#bca47c':'#94896e')
      ramp.addColorStop(1,top?'#ab946f':'#504840')
      c.fillStyle=ramp;c.fillRect(0,0,256,128)
      for(const x of [64,192]){
        const light=c.createRadialGradient(x,top?24:0,0,x,top?24:0,top?98:84)
        light.addColorStop(0,top?'#fff9baac':'#ffde8f5a')
        light.addColorStop(1,'#ffcc8200')
        c.fillStyle=light;c.fillRect(0,0,256,128)
      }
      for(let x=0;x<256;x+=64) {
        c.fillStyle='#392d244f';c.fillRect(x,0,2,128)
        c.fillStyle='#ffe6af60';c.fillRect(x+2,0,1,128)
        for(const y of [3,122]) c.fillRect(x+4,y,2,2)
      }
    })
    const height=top?3.18:2.14
    return new T.MeshBasicMaterial({map:repeated(face,1,6.38/height),side:T.DoubleSide})
  }
  const air=paint(256,128,c=>{
    const ramp=c.createLinearGradient(0,0,0,128)
    ramp.addColorStop(0,'#111621');ramp.addColorStop(.39,'#2e3d47')
    ramp.addColorStop(.86,'#344451');ramp.addColorStop(1,'#151d28')
    c.fillStyle=ramp;c.fillRect(0,0,256,128)
    for(let x=0;x<256;x+=32){
      c.fillStyle='#1b2633';c.fillRect(x,0,4,128)
      c.fillStyle='#475660';c.fillRect(x+4,0,2,128)
    }
  })
  const wash=paint(128,128,c=>{
    const light=c.createRadialGradient(64,64,2,64,64,63)
    light.addColorStop(0,'#f8bd6620');light.addColorStop(1,'#ef994600')
    c.fillStyle=light;c.fillRect(0,0,128,128)
  })
  const spill=new T.MeshBasicMaterial({map:repeated(wash,1,1),transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,side:T.DoubleSide})
  return {upper:enamel(true),lower:enamel(false),spill,
    vent:new T.MeshBasicMaterial({map:repeated(air,1,1),side:T.DoubleSide}),
    fire:print(label('消防','FIRE','#fff3d0','#b93d2e',192)),
    help:print(label('SOS','','#ffecca','#20697a',177))}
}

type Kit=ReturnType<typeof tunnelMaterials>
type Way=Pose & {y:number}

export function tunnelBay(body:Module,a:Way,n:number,kit:Kit) {
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string){
    const p=local(a,x,z)
    body.box('!'+color,p.x,a.y+y,p.z,w,h,d,0,a.yaw)
  }
  // Hangers cross the upper service chase, never the road clearance box.
  if(n%2===0){
    box(0,9.76,-5.38,.32,6.28,.43,'#25313c')
    box(0,9.76,-5.15,.12,6.28,.08,'#46535b')
    for(const y of [7.08,9.79,11.71]){
      box(0,y,-5.03,.55,.32,.83,'#14202c')
      box(0,y,-4.57,.24,.13,.13,'#839094')
    }
  }
  if(n%5===2){
    box(0,8.43,-5.02,3.04,1.69,.4,'#51616b')
    box(0,8.43,-4.78,2.82,1.52,.15,'#111824')
    for(let i=0;i<6;i++) box(0,7.83+i*.24,-4.67,2.71,.095,.2,'#3b4a54')
    box(-1.18,7.43,-4.74,.18,.08,.09,'#f6b663')
  }
  if(n%8!==4 || n%18===0 || a.x>812)return
  const fire=n%16===4
  box(0,1.89,-5.74,1.36,2.04,.46,'#423d38')
  box(0,1.9,-5.48,1.22,1.94,.11,fire?'#a0392c':'#b8a479')
  box(0,1.64,-5.41,1.06,1.17,.06,'#242b32')
  if(fire){
    for(const x of [-.27,.27]){
      box(x,1.55,-5.35,.33,.83,.08,'#cf4930')
      box(x,1.94,-5.29,.14,.2,.07,'#d9c5a2')
      box(x,1.5,-5.29,.28,.23,.05,'#e7e0ba')
    }
  }else{
    box(-.16,1.69,-5.36,.47,.85,.09,'#d7a63e')
    box(-.19,1.7,-5.29,.14,.62,.09,'#303435')
    box(.27,1.93,-5.34,.19,.12,.13,'#84e1e5')
  }
  box(0,3.17,-5.69,.52,.28,.48,'#453933')
  box(0,3.17,-5.42,.36,.16,.1,fire?'#ff694a':'#8bede5')
  const p=local(a,0,-5.38)
  body.panel(fire?kit.fire:kit.help,p.x,a.y+2.55,p.z,.97,.47,0,a.yaw)
}
