import { keepHeroVisible } from './occlusion'
import * as T from 'three'
import { type Art } from './art'
import { buildings } from './shops'
import { street } from './street'
import { life } from './life'
import { ground } from './walk'
import { type Game, seats, isOpen } from './journey'
import { local, timetable, clamp } from './transit'
import { skyline } from './skyline'

export function view(canvas: HTMLCanvasElement, art: Art) {
  const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  scene.background = new T.Color('#adc8d4')
  const camera = new T.PerspectiveCamera(24, 1, 0.08, 180)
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
  const signal = street(scene, art)
  const start = scene.children.length
  buildings(scene, art)
  const blocks = scene.children.slice(start).map(obj => ({
    obj, bounds: new T.Box3().setFromObject(obj), bridge: obj.name.startsWith('Bridge ·'),
    west: obj.name.includes(' · W · '),
  }))
  const streetProps = scene.children.filter(o => o.name.startsWith('Avenue ·'))

  const animate = life(scene, art)
  const exposeHero = keepHeroVisible(scene)
  const fog = new T.Fog('#a8cddd')
  scene.fog = fog
  const sky = skyline(scene)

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
          float d=14.4/(180.-179.92*texture2D(depth,p).x);
          float blur=focal<0. ? smoothstep(38.,112.,d)*.67 : smoothstep(3.7,13.5,abs(focal-d));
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
  let zoom = 0, seatZoom = 0, lift = 0, seated = false
  let baseFov = 24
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
    baseFov = Math.min(24, 2 * Math.atan(0.46 / ratio) * 180 / Math.PI)
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  return {
    changeZoom() {
      if (seated) seatZoom = (seatZoom + 1) % 4
      else zoom = (zoom + 1) % 3
    },
    toggleEffect() { uniforms.effect.value = !uniforms.effect.value },
    render(g: Game, dt: number, orbit: number) {
      const { p, phase } = g
      const rate = 1 - Math.exp(-7 * dt)
      const indoors = phase === 'boarding' || phase === 'leaving'
      const jump = Math.hypot(p.x-focusX,p.z-focusZ)>20
      focusX += (p.x - focusX) * (jump ? 1 : rate)
      focusZ += (p.z - focusZ) * (jump ? 1 : rate)
      seated = phase === 'seated'
      const lower = seated && seatZoom === 2
      const close = seated && seatZoom !== 3
      const first = close && (seatZoom === 1 || lower)
      const bus = timetable(g.clock)[g.line]
      const targetLift = close ? 1 : 0
      // Ease up from the entrance cutaway to a stable over-the-shoulder view.
      lift += clamp(dt*1.65)*Math.sign(targetLift-lift)
      lift = clamp(lift)
      const blend = lift*lift*(3-2*lift)
      const desired = (indoors ? 16 : seated ? 25 : phase === 'queue' ? 25 : [41, 28, 49][zoom]) *
        Math.min(1.26, Math.max(1, .81 / camera.aspect))
      distance += (desired - distance) * (jump ? 1 : rate)
      rise += ((indoors ? .98 : [2.65, 1.62, 3][zoom]) - rise) * rate
      const room = T.MathUtils.smoothstep(focusZ, -6, -3)
      yaw += (orbit - yaw) * rate
      const footYaw = (g.west ? Math.PI : 0) + yaw * Math.PI / 9 * room
      const reach = Math.cos(angle) * distance
      const elevation = seated || indoors ? (indoors ? Math.min(p.y,2.46) : 2.46) : ground
      const streetX = focusX + Math.sin(footYaw)*reach
      const streetZ = focusZ + Math.cos(footYaw)*reach
      const streetY = elevation + rise + Math.sin(angle)*distance
      const seat = seats[g.seat]
      const side = Math.sign(seat.z)
      const seatYaw = bus.yaw - Math.PI/2 - (lower ? -1.13 : side*.25) - yaw*1.26
      const shoulder = lower ? local(bus, 2.31, -.16) :
        local(bus, seat.x-(first ? -.24 : 2.52), seat.z*(first ? 1 : .34))
      const eye = lower ? 1.83 : first ? 3.95 : isOpen(g) ? 4.73 : 4.24
      const mix = T.MathUtils.lerp
      camera.position.set(mix(streetX, shoulder.x, blend), mix(streetY, eye, blend), mix(streetZ, shoulder.z, blend))
      camera.rotation.y = mix(footYaw, seatYaw, blend)
      camera.rotation.x = mix(-angle, first ? -.012 : -.133, blend)
      camera.fov = mix(baseFov, Math.min(81, Math.max(62,64/camera.aspect)), blend)
      camera.updateProjectionMatrix()
      const hideEast = camera.position.z < -3
      const hideWest = camera.position.z > 15.8
      const radius = blend > 0 ? 130 : 46
      for (const { obj, bounds, west, bridge } of blocks) {
        const inRange = bounds.min.x < focusX+radius && bounds.max.x > focusX-radius
        obj.visible = inRange && (bridge ? blend > .8 || Math.abs(focusX-obj.position.x)>9 : west ? !hideWest : !hideEast)
      }
      for (const obj of streetProps) obj.visible = Math.abs(focusX - obj.position.x)<radius+12
      signal(g.phase === 'crossing' ? g.crossing : undefined)
      const stats = animate(g, camera.rotation.y, close, first, hideEast)
      exposeHero(camera, p.x, first ? 300 : p.y+.96, p.z)
      uniforms.focal.value = blend > .08 ? -1 : distance + .36
      fog.near = mix(distance + 12, 26, blend)
      fog.far = mix(distance + 44, 117, blend)
      sky(camera,0)
      const shadowX = Math.round(focusX / 8)*8
      const shadowZ = Math.round(focusZ / 8)*8
      sun.position.set(shadowX - 32, 47, shadowZ + 40)
      sun.target.position.set(shadowX, 0, shadowZ)
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      const calls = renderer.info.render.calls
      renderer.setRenderTarget(null)
      renderer.render(quad, screen)
      return { ...stats, yaw: camera.rotation.y, calls, lens: seated ? ['shoulder','eye','lower','follow'][seatZoom] : 'street' }
    },
  }
}
