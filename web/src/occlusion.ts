import * as T from 'three'

// Cut a stippled window in foreground objects only when the actual hat/body would be hidden.
// Compute the mask in view space so it follows the feet through all three zoom settings.
export function keepHeroVisible(scene: T.Scene) {
  const center = new T.Vector3()
  const visited = new Set<T.Material>()
  scene.traverse(node => {
    if (!(node instanceof T.Mesh)) return
    const material = node.material as T.Material
    if (material.transparent || visited.has(material)) return
    visited.add(material)
    material.onBeforeCompile = shader => {
      shader.uniforms.heroView = { value: center }
      shader.vertexShader = 'varying vec3 eyePoint;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', '#include <project_vertex>\n eyePoint=mvPosition.xyz;')
      shader.fragmentShader = 'varying vec3 eyePoint; uniform vec3 heroView;\n' + shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          if(eyePoint.z > heroView.z + 0.52){
            vec2 delta=eyePoint.xy*heroView.z/eyePoint.z-heroView.xy;
            float radius=length(delta/vec2(.82,1.28));
            float pattern=fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)));
            if(radius<1. && pattern>=.25) discard;
          }`)
    }
  })
  return (camera: T.Camera, x: number, y: number, z: number) => {
    camera.updateMatrixWorld()
    center.set(x, y, z).applyMatrix4(camera.matrixWorldInverse)
  }
}
