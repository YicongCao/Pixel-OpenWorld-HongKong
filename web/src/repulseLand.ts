import * as T from 'three'
import {clamp,local} from './road'
import {southStops} from './southLayout'

// The existing coast datum is a design plane. The Repulse Bay trough
// lowers the water as well as the local ground, including the moving wash.
// Fold back to the ordinary water level offshore and behind the headlands.
export const repulseCut=[[-62,46],[-62,16.94],[64,16.94],[64,48]].map(([u,v])=>{
  const {x,z}=local(southStops[2],u,v)
  return [x,z]
})

const xs=[1970,3065,3110,3155,3344,3400,3458,4980]
const zs=[-2118,-865,-820,-782,-637,-610,-564,832]
export function repulseLevel(x:number,z:number){
  return -5.92*clamp(Math.min((x-3065)/90,(3458-x)/114,(z+865)/83,(-564-z)/73))
}
export function repulseSea(){
  const surface=new T.PlaneGeometry(3010,2950,xs.length-1,zs.length-1)
  const {position,uv}=surface.attributes
  for(const [j,z] of zs.entries())for(const [i,x] of xs.entries()){
    const index=i+j*xs.length
    position.setXYZ(index,x-3475,-643-z,repulseLevel(x,z))
    uv.setXY(index,(x-1970)/3010,(832-z)/2950)
  }
  surface.computeVertexNormals()
  return surface
}
