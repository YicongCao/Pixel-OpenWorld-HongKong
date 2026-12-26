import { keepHeroVisible } from './occlusion'
import * as T from 'three'
import { type Art } from './art'
import { buildings } from './shops'
import { street } from './street'
import { life } from './life'
import { ground, spawn } from './walk'

export function view(canvas: HTMLCanvasElement, art: Art) {
  const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  scene.background = new T.Color('#adc8d4')
  const camera = new T.PerspectiveCamera(24, 1, 1, 105)
  const angle = 25 * Math.PI / 180
  camera.rotation.order = 'YXZ'
  camera.rotation.x = -angle
  const sun = new T.DirectionalLight('#ffe8bf', 3.95)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 23, bottom: -23, near: 1, far: 114 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.028
  sun.shadow.bias = -0.00018
  sun.shadow.radius = 2.1
  scene.add(sun, sun.target, new T.HemisphereLight('#c5dcff', '#ebc3b6', 1.65))
  street(scene, art)
  buildings(scene, art)
  const animate = life(scene, art)
  const exposeHero = keepHeroVisible(scene)
  const fog = new T.Fog('#a8cddd')
  scene.fog = fog

  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1), magFilter: T.NearestFilter, minFilter: T.NearestFilter,
  })
  // Fullscreen, depth-based selective focus. Preserve the central walking band.
  const screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    frame: { value: target.texture }, depth: { value: target.depthTexture },
    pixels: { value: new T.Vector2() }, focal: { value: 36 }, effect: { value: true },
  }
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 p;
      void main(){ p=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `varying vec2 p;
      uniform sampler2D frame,depth;
      uniform vec2 pixels;
      uniform float focal;
      uniform bool effect;
      void main() {
        vec3 color=texture2D(frame,p).rgb;
        if(effect){
          float d=105./(105.-104.*texture2D(depth,p).x);
          float blur=smoothstep(3.7,13.5,abs(focal-d));
          vec2 o=(.6+blur*2.1)*pixels;
          vec3 soft=vec3(0.);
          for(int i=0;i<8;i++){
            float t=float(i)*.785398;
            soft+=texture2D(frame,p+o*vec2(cos(t),sin(t))).rgb*.125;
          }
          color=mix(color,soft,blur*.92);
          color+=max(soft-.67,0.)*.21;
          color=pow(max(color,vec3(0.)),vec3(1.055))*vec3(1.065,1.025,1.012);
          color+=vec3(.004,.006,.013);
          color*=1.-.61*dot(p-.5,p-.5);
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  }))
  let zoom = 0
  let yaw = 0
  let distance = 41
  let rise = 2.65
  let focusX = -5
  let focusZ = -2
  function resize() {
    const ratio = innerWidth / innerHeight
    const w = Math.min(Math.round(innerWidth * devicePixelRatio), 1920)
    const h = Math.min(Math.round(innerHeight * devicePixelRatio), 1440)
    const scale = Math.min(w / innerWidth, h / innerHeight, 1100 / innerWidth, 780 / innerHeight)
    const width = Math.round(innerWidth * scale)
    const height = Math.round(innerHeight * scale)
    renderer.setSize(width, height, false)
    target.setSize(width, height)
    uniforms.pixels.value.set(1 / width, 1 / height)
    camera.aspect = ratio
    camera.fov = Math.min(24, 2 * Math.atan(0.46 / ratio) * 180 / Math.PI)
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  return {
    changeZoom() { zoom = (zoom + 1) % 3 },
    toggleEffect() { uniforms.effect.value = !uniforms.effect.value },
    render(p: ReturnType<typeof spawn>, time: number, dt: number, orbit: number) {
      animate(time, p)
      const rate = 1 - Math.exp(-7 * dt)
      focusX += (p.x - focusX) * rate
      focusZ += (p.z - focusZ) * rate
      const desired = [41, 28, 49][zoom] * Math.min(1.1, Math.max(1, 1.05 / camera.aspect))
      distance += (desired - distance) * rate
      rise += ([2.65, 1.62, 3][zoom] - rise) * rate
      // A side glance reveals the shop returns. The narrow branch needs a
      // front-facing view to keep the camera outside the corner buildings.
      const room = T.MathUtils.smoothstep(focusZ, -6, -3)
      yaw += (orbit * Math.PI / 9 - yaw) * rate
      camera.rotation.y = yaw * room
      const reach = Math.cos(angle) * distance
      camera.position.set(focusX + Math.sin(camera.rotation.y) * reach, ground + rise + Math.sin(angle) * distance,
        focusZ + Math.cos(camera.rotation.y) * reach)
      exposeHero(camera, p.x, ground + 0.96, p.z)
      uniforms.focal.value = distance + 0.36
      fog.near = distance + 12
      fog.far = distance + 44
      const shadowX = Math.round(focusX / 8) * 8
      sun.position.set(shadowX - 32, 47, 34)
      sun.target.position.set(shadowX, 0, -6)
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(quad, screen)
      return camera.rotation.y
    },
  }
}
