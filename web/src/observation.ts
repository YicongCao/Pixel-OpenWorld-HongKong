import * as T from 'three'
import { Module, print, label } from './art'

// The rim and cabins have independent transforms. The cabins remain upright
// around their hanging pivots as the two trusses and their lamps turn.
export function observationWheel(scene:T.Group) {
  const parent=new T.Group()
  const centre={x:584,z:405}
  parent.position.set(centre.x,0,centre.z)
  parent.rotation.y=-1.01
  parent.name='Central · observation wheel'
  scene.add(parent)
  const ivory='#e6e3db', stone='#8b8d88',red='#b72336'
  const base=new Module(),rim=new Module()
  const radius=23.4, n=42, angle=Math.PI*2/n, hubY=27.85
  const white='!#fff4cd', light='!#ffd0ab'
  base.box(stone,0,.19,0,38,.46,23)
  base.box('#97634f',0,.447,0,36,.07,19.9)
  for(let i=0;i<12;i++){
    const x=(i-5.5)*2.83
    base.box(i%3?'#906f56':'#b18b62',x,.504,0,2.8,.032,19.67)
  }
  for(const sign of [-1,1]) {
    for(const side of [-1,1]){
      const x=sign*9.7,z=side*4.8,dx=x/2
      base.pipe(ivory,dx,hubY/2,z,.93,Math.hypot(hubY,x),0,Math.atan2(x,hubY))
      base.pipe('#9ba8ac',x,.934,z,1.6,1.82)
      base.box(ivory,sign*3.52,7.45,z,7.23,.54,.54)
    }
    base.box('#dcd6c7',0,hubY,sign*4.8,4.85,.66,.78)
    base.pipe(ivory,0,hubY,sign*5,4.8,1.13,Math.PI/2)
    base.pipe(red,0,hubY,sign*5.6,3.64,.28,Math.PI/2)
    base.pipe(white,0,hubY,sign*5.8,1.51,.23,Math.PI/2)
    base.box('#ece2c8',sign*14.5,1.89,4,5.2,2.77,8.8)
    base.box('#ba3640',sign*14.5,3.42,4,5.58,.295,9.12)
    base.box('#436776',sign*14.5,2.32,8.42,4.8,1.395,.1)
    for(let j=0;j<9;j++)base.pipe(steel,sign*(j*1.1+.55),1.23,7,.06,1.4)
  }
  base.panel(print(label('香港摩天輪','HONG KONG OBSERVATION WHEEL','#fff8df','#a42435',640)),14.5,3.62,8.62,5.5,1.02)
  base.pipe('#9da6a5',0,hubY,0,1.76,11.24,Math.PI/2)
  base.finish(parent,'Central · wheel foundation')
  for(let i=0;i<n;i++) {
    const a=i*angle, b=a+angle/2
    const x=radius*Math.cos(a),y=radius*Math.sin(a)
    for(const side of [-1,1]) {
      const z=side*1.58
      rim.box(ivory,x/2,y/2,z,radius,.106,.111,0,0,a)
      rim.box(ivory,Math.cos(b)*radius*Math.cos(angle/2),Math.sin(b)*radius*Math.cos(angle/2),
        z,radius*2*Math.sin(angle/2)+.02,.249,.217,0,0,b+Math.PI/2)
      rim.box(i%3?white:light,x,y,z+side*.141,.356,.254,.17,0,0,a)
      rim.box(light,x*.72,y*.72,z+side*.07,.13,.13,.06)
    }
    rim.box(ivory,x,y,0,.213,.21,3.39,0,0,a)
  }
  const spoke=rim.finish(parent,'Central · wheel trusses')
  spoke.position.y=hubY
  const gondola=new Module()
  for(const i of [-1,1])gondola.box(steel,0,-.406,i*.93,.095,.82,.117)
  gondola.box(red,0,-1.99,0,2.15,.82,2.54)
  gondola.box('#22465a',0,-1.18,0,2.075,1.19,2.52)
  gondola.box(red,0,-.545,0,2.24,.22,2.62)
  for(const x of [-.985,0,.985])for(const z of [-1.245,1.245])
    gondola.box(ivory,x,-1.14,z,.072,1.08,.086)
  for(const x of [-1,1])gondola.box('#ffdab1',x,-1.038,0,.125,.266,1.24)
  const original=gondola.finish(new T.Group(),'Wheel · gondola')
  const templates=original.children as T.InstancedMesh[]
  const batches=templates.map(src=>{
    const mesh=new T.InstancedMesh(src.geometry,src.material,src.count*n)
    const tint=new T.Color()
    for(let j=0;j<n;j++)for(let i=0;i<src.count;i++){
      src.getColorAt(i,tint)
      mesh.setColorAt(j*src.count+i,tint)
    }
    mesh.frustumCulled=false
    mesh.castShadow=true
    parent.add(mesh)
    return mesh
  })
  const pivot=new T.Matrix4(),local=new T.Matrix4()
  return (x:number,z:number,time:number) => {
    parent.visible=Math.hypot(x-centre.x,z-centre.z)<177
    if(!parent.visible)return
    const spin=time*Math.PI/120
    spoke.rotation.z=spin
    for(let j=0;j<n;j++) {
      const a=spin+j*angle
      pivot.makeTranslation(radius*Math.cos(a),hubY+radius*Math.sin(a),0)
      for(const [k,src] of templates.entries())for(let i=0;i<src.count;i++){
        src.getMatrixAt(i,local)
        batches[k].setMatrixAt(j*src.count+i,local.premultiply(pivot))
      }
    }
    for(const mesh of batches)mesh.instanceMatrix.needsUpdate=true
  }
}
const steel='#77858d'
