import * as T from 'three'
import { tunnelAmount } from './crossHarbourLayout.ts'
import { earlyStops } from './kowloonDriveLayout.ts'
import type { Vehicle } from './transit.ts'

// Cut a stippled window in foreground objects only when the actual hat/body would be hidden.
// Compute the mask in view space so it follows the feet through all three zoom settings.
export function keepHeroVisible(scene: T.Scene) {
  const riding={value:false}
  const center = new T.Vector3()
  const streetSide = new T.Vector3()
  const inBore = {value:false}
  const visited = new Set<T.Material>()
  scene.traverse(node => {
    if (!(node instanceof T.Mesh)) return
    const material = node.material as T.Material
    if (material.transparent || visited.has(material)) return
    visited.add(material)
    material.onBeforeCompile = shader => {
      shader.uniforms.riding=riding
      shader.uniforms.heroView = { value: center }
      shader.uniforms.streetSide = { value: streetSide }
      shader.uniforms.inBore = inBore
      shader.vertexShader = 'varying vec3 eyePoint;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', '#include <project_vertex>\n eyePoint=mvPosition.xyz;')
      shader.fragmentShader = 'varying vec3 eyePoint; uniform vec3 heroView, streetSide; uniform bool riding, inBore;\n' + shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          // Nathan Road's two frontages and paving can share a single mesh.
          // Section the camera side along the lane, preserving the road,
          // kerbs and the entire 2.5 m wide coach even while the view pans.
          vec3 offset = eyePoint - heroView;
          // In the submerged section cut the water outside the passing
          // lane. A small punched window would leave water on either side.
          if (riding && dot(offset, streetSide) > (inBore ? 6.1 : 2.25) &&
              dot(offset, viewMatrix[1].xyz) > (inBore ? -2.3 : -2.13)) discard;
          // Only cut nearer scenery. Leave the chassis, handrails and seats
          // alone even at an oblique angle around a bend.
          if(eyePoint.z > heroView.z + (riding?4.25:.52)){
            vec2 delta=eyePoint.xy*heroView.z/eyePoint.z-heroView.xy;
            float radius=length(delta/vec2(.82,1.28));
            float pattern=fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)));
            if(riding){
              vec2 edge=max(abs(delta)-vec2(5.42,1.82),vec2(0.));
              if(length(edge)<1.25+pattern*1.25)discard;
            }else if(radius<1. && pattern>=.25) discard;
          }`)
    }
  })
  return (camera: T.Camera, x: number, y: number, z: number, coach=false, bus?: Pick<Vehicle, 'code'|'index'|'yaw'>) => {
    riding.value=coach
    camera.updateMatrixWorld()
    center.set(x, y, z).applyMatrix4(camera.matrixWorldInverse)
    // Continue through the flyover across the Hong Kong exit ramp.
    const exitRamp=x>850 && x<906 && z< -475 && z> -536
    inBore.value=coach && (bus?.code==='H2'||bus?.code==='H2K') && (tunnelAmount(x,z)>.5 || exitRamp)
    if (coach && bus && (inBore.value || bus.code === 'H2' && bus.index < earlyStops.length)) {
      streetSide.set(Math.sin(bus.yaw), 0, Math.cos(bus.yaw)).transformDirection(camera.matrixWorldInverse)
    } else streetSide.set(0, 0, 0)
  }
}
