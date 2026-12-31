import { pierWalk } from './pierWalk'
import { harbourReflection, reflectionShader } from './harbourReflection'
import { miniatureFocus, miniatureShader } from './miniature'
import { airShelter } from './airportLayout'
import {urbanDetail} from './urbanDetail'
import {coachInfill} from './coachInfill'
import {starLens} from './starLens'
import {tramLens} from './tramLens'
import { westInterior } from './westWalkLayout'
import { westRooms } from './westInterior'
import { cantonLights } from './cantonLights'
import { SolarLight } from './solar'
import { afterglow } from './afterglow'
import { cutCover } from './flyoverSection'
import { inLeeGallery,pawnView } from './wanChaiLayout'
import { setback,aisleFraction } from './shoulder'
import { harbourDrive } from './harbourDrive'
import { austin } from './austin'
import { rainField } from './weather'
import { railPreview,stations,stopOnly } from './rail'
import { districts } from './districts'
import { railView } from './railView'
import { keepHeroVisible } from './occlusion'
import * as T from 'three'
import { type Art } from './art'
import { buildings } from './shops'
import { street } from './street'
import { life } from './life'
import { tunnelAmount } from './crossHarbourLayout'
import {bbiBelow} from './lantauBBILayout'
import { harbour,undergroundPassage } from './harbour'
import { streetYaw } from './harbourLayout'
import { type Game, seats, isOpen, lines } from './journey'
import { local, timetable, clamp, isExpress } from './transit'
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
  const ambient = new T.HemisphereLight('#c5dcff', '#ebc3b6', 1.65)
  scene.add(sun, sun.target, ambient)
  const top = new T.Group(), below = new T.Group()
  scene.add(top,below)
  const signal = street(top, art)
  const start = top.children.length
  buildings(top, art)
  austin(top, art)
  const blocks = top.children.slice(start).map(obj => ({
    obj, bounds: new T.Box3().setFromObject(obj), bridge: obj.name.startsWith('Bridge ·'),
    west: obj.name.includes(' · W · '),
  }))
  const streetProps = top.children.filter(o => o.name.startsWith('Avenue ·'))

  const nightStreet=cantonLights(top)
  const animate = life(top, art, scene)
  const coast = harbour(top, below, art)
  const neighbourhood=districts(top, art)
  const strait=harbourDrive(top,art)
  const coachEdges=coachInfill(top,art)
  const neighbourhoodLife=urbanDetail(top,art)
  const rooms=westRooms(scene,art)
  const galleryLight=new T.Color(0xfff2d9),galleryBounce=new T.Color(0xc3c6ce)
  const metro=new T.Scene()
  const rail=railView(metro,art)
  const pedestrian=scene.getObjectByName('White hat')!,commuter=metro.getObjectByName('White hat')!
  function heroTracked(g:Game){
    const body=g.rail?commuter:pedestrian
    const p=g.rail?.p??g.p
    const gap=Math.hypot(body.position.x-p.x,body.position.z-p.z,body.position.y-body.scale.y/2-.015-p.y)
    return body.visible&&gap<.01
  }
  let wasRail=false
  const shower=rainField(top)
  const exposeHero = keepHeroVisible(scene)
  const fog = new T.Fog('#a8cddd')
  scene.fog = fog
  const tubeLight=new T.Color('#ffe5bb'), tubeMist=new T.Color('#3a3938')
  const sky = skyline(scene)
  const skyObject=scene.getObjectByName('Skyline · Victoria Harbour / Kowloon')!
  const solar=new SolarLight()
  const underground=new T.Color('#14202a')
  const outside=scene.background

  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1), magFilter: T.NearestFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps:true,
  })
  // Fullscreen, depth-based selective focus. Preserve the central walking band.
  const screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const halo=afterglow(target.texture)
  const water=harbourReflection()
  const miniature=miniatureFocus()
  const uniforms = {
    ...water.uniforms, ...miniature.uniforms, tilt:{value:true},
    bloom:{value:halo.texture}, brilliance:{value:0},
    frame: { value: target.texture }, depth: { value: target.depthTexture },
    pixels: { value: new T.Vector2() }, horizon:{value:180}, effect: { value: true },
  }
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 p;
      void main(){ p=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `varying vec2 p;
      uniform sampler2D frame,depth,bloom;
      uniform float brilliance;
      uniform vec2 pixels;
      uniform float horizon;
      uniform bool tilt;
      ${miniatureShader}
      ${reflectionShader}
      uniform bool effect;
      void main() {
        vec3 color=texelFetch(frame,ivec2(gl_FragCoord.xy),0).rgb;
        if(effect){
          if(tilt)color=defocus(p,color);
          color=reflections(p,color);
          color+=max(color-.67,0.)*.125;
          if(brilliance>.001){
            vec3 glow=texture2D(bloom,p).rgb;
            color+=(1.-min(color,vec3(1.)))*glow*brilliance;
          }
          color=pow(max(color,vec3(0.)),vec3(1.055))*vec3(1.065,1.025,1.012);
          color+=vec3(.004,.006,.013);
          color*=1.-.61*dot(p-.5,p-.5);
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  }))
  // Warm one offscreen rail layer per idle turn, well before entering a station.
  // Use an independent camera and sample so the active save never advances.
  const probe = new T.PerspectiveCamera(24,16/9,.08,180)
  const tiny=new T.WebGLRenderTarget(48,27)
  const waiting=Object.keys(stations).filter(id=>!stopOnly.has(id)).flatMap(id=>
    (['hall','platform','seated'] as const).map(phase=>({id,phase})))
  let railReady=false
  function prepare(){
    const item=waiting.shift()
    if(!item){tiny.dispose();railReady=true;return}
    rail.prepare(item.id)
    const r=railPreview(item.id,item.phase)
    rail(r)
    probe.position.set(r.p.x,r.p.y+1.1+Math.sin(angle)*r.zoom,r.p.z+Math.cos(angle)*r.zoom)
    probe.rotation.set(-angle,0,0,'YXZ')
    renderer.setRenderTarget(tiny)
    renderer.render(metro,probe)
    renderer.setRenderTarget(null)
    rail(null)
    setTimeout(prepare,210)
  }
  setTimeout(prepare,800)
  let heading=0
  const sunRight=new T.Vector3(),sunUp=new T.Vector3(),center=new T.Vector3()
  const heroMaterial=(pedestrian as T.Mesh<T.PlaneGeometry,T.MeshLambertMaterial>).material
  let zoom = 0, seatZoom = 0, lift = 0, seated = false
  let baseFov = 24
  let yaw = 0
  let distance = 41
  let rise = 2.65
  let focusX = -5
  let focusZ = -2
  let lastGame: Game | undefined
  function resize() {
    const ratio = innerWidth / innerHeight
    const w = Math.min(Math.round(innerWidth * devicePixelRatio), 1920)
    const h = Math.min(Math.round(innerHeight * devicePixelRatio), 1440)
    const scale = Math.min(w / innerWidth, h / innerHeight, 1100 / innerWidth, 780 / innerHeight)
    const width = Math.round(innerWidth * scale)
    const height = Math.round(innerHeight * scale)
    renderer.setSize(width, height, false)
    target.setSize(width, height)
    halo.resize(width,height)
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
    toggleEffect() { uniforms.effect.value = !uniforms.effect.value; return uniforms.effect.value&&uniforms.tilt.value },
    toggleTilt() {
      if(!uniforms.effect.value){
        uniforms.effect.value=uniforms.tilt.value=true
      }else uniforms.tilt.value=!uniforms.tilt.value
      return uniforms.tilt.value
    },
    render(g: Game, dt: number, orbit: number) {
      const { p, phase } = g
      // Reset only transient camera easing on a new game or a restored save.
      // Never sweep through intervening city blocks behind the pause sheet.
      const loaded = lastGame!==g
      lastGame=g
      if (loaded) { yaw=0; seatZoom=g.autoPlay?3:0 }
      if (g.autoPlay&&phase==='seated'&&!seated)seatZoom=3
      const rate = 1 - Math.exp(-7 * dt * Math.sqrt(g.speed))
      const indoors = phase === 'boarding' || phase === 'leaving'
      const insideWest=!g.rail&&westInterior(p)
      const basement = insideWest||undergroundPassage(g)||inLeeGallery(p)||bbiBelow(p)
      const jump = loaded || wasRail || Math.hypot(p.x-focusX,p.z-focusZ)>20
      const shopping=phase==='market'
      focusX += (p.x + (shopping?1.89:0) - focusX) * (jump ? 1 : rate)
      focusZ += (p.z - focusZ) * (jump ? 1 : rate)
      seated = phase === 'seated'
      const profile = seated && seatZoom===3
      const lower = seated && seatZoom === 2
      const close = seated && seatZoom !== 3
      const first = close && (seatZoom === 1 || lower)
      const bus = timetable(g.clock)[g.line]
      const express=seated&&isExpress(g.line)
      const chainage=bus.s??0
      const shade=express?cutCover(chainage):
        seated&&(g.line==='h2'||g.line==='h2k')?tunnelAmount(p.x,p.z):0
      const longView=express?clamp((chainage-165)/133)*clamp((12910-chainage)/360)*(1-shade):0
      const targetLift = close ? 1 : 0
      // Ease up from the entrance cutaway to a stable over-the-shoulder view.
      lift += loaded ? targetLift-lift : clamp(dt*1.65)*Math.sign(targetLift-lift)
      lift = clamp(lift)
      const blend = lift*lift*(3-2*lift)
      const gallery=!seated&&!indoors&&p.x>50&&p.x<254&&p.z< -332&&p.z> -485
      const vista=gallery?T.MathUtils.smoothstep(p.y,3.8,6.42)*T.MathUtils.smoothstep(p.x,215,224)*(1-T.MathUtils.smoothstep(p.x,235,243)):0
      const heritage=seated||zoom===1?0:pawnView(p)
      const atrium=insideWest&&p.y< -8?clamp((p.z-91)/10)*clamp((162-p.z)/11):0
      // Fit the real 12 m coach on narrow phones as well as desktops.
      const broadside=Math.max(37,7.63/(camera.aspect*Math.tan(baseFov*Math.PI/360)))
      const pier=pierWalk(g,zoom)
      // Ease from an oblique street view into the side-on boarding shot.
      const arriving=g.autoPlay&&zoom===0&&g.line==='h2'&&(phase==='foot'||phase==='approach')&&
        Math.abs(p.z+1.8)<.45&&p.x>=-133.1&&p.x<=-116
      const opening=arriving?T.MathUtils.smoothstep(p.x,-133,-116):0
      const desired = profile?broadside:(shopping?[16.7,12.8,25][zoom]:insideWest?[28,20,38][zoom]+4*atrium:express? 28 : gallery?[29,21,36][zoom]: indoors ? 16 : basement ? 20 : !seated && (p.x>430 || p.z>5000 || (p.y>10&&p.z>295&&p.x< -285)) ? [30+5*heritage,22,38][zoom] : p.x<-180 && p.z<-140 ? [27,20,36][zoom] : seated ? 25 : phase === 'queue' ? 25 : p.z<-21 && p.x<85 ? [30,23,40][zoom] : [41, 28, 49][zoom]) *
        Math.min(1.26, Math.max(1, .81 / camera.aspect))
      const ramp=pier?.gallery??0, quay=pier?.plaza??0, sea=pier?.sea??0
      const framing=arriving?25+6*opening:desired-(ramp*19+quay*11+sea*13)
      distance += (framing - distance) * (jump ? 1 : rate)
      rise += ((profile?3.02:shopping?1.407:indoors || basement ? .98+2.52*atrium : [2.65, 1.62, 3][zoom]+heritage*1.773) - rise) * (jump ? 1 : rate)
      const room = p.x<85 && p.z>-21 ? T.MathUtils.smoothstep(focusZ, -6, -3) : 1
      yaw += (orbit - yaw) * rate
      const angleToStreet = pier?.turn ?? (seated || indoors ? bus.yaw : phase==='queue' ? lines[g.line].stops[g.from].yaw : streetYaw(p,g.west,g.bay))
      const diff = angleToStreet-heading
      heading += Math.atan2(Math.sin(diff),Math.cos(diff))*(jump || basement ? 1 : rate)
      if(Math.abs(heading-angleToStreet)<.0001) heading=angleToStreet
      const footYaw = heading + .36*opening + yaw * Math.PI / 9 * room
      const reach = Math.cos(angle) * distance
      const elevation = seated || indoors ? (indoors ? Math.min(p.y,2.46) : bus.y+2.46) : p.y
      // A small lead shows the road ahead. Anchor the camera on the
      // chassis, so the bus cannot slide out of frame on fast bends.
      const track=profile?local(bus,.94,0):express?bus:null
      const streetX = (track?.x??focusX) + Math.sin(footYaw)*reach
      const streetZ = (track?.z??focusZ) + Math.cos(footYaw)*reach
      const streetY = (express?bus.y+2.45:elevation+rise) + Math.sin(angle)*distance
      const seat = seats[g.seat]
      const side = Math.sign(seat.z)
      const glance=express&&first?(seat.x<0?1.06:.047):.25
      const seatYaw=bus.yaw-Math.PI/2-(lower?-1.13:side*glance)-yaw*1.26
      const forward=express&&first&&seat.x>0
      const along=lower?(express?3.52:2.31):seat.x+(first?(forward?.57:.24):-setback)
      const across=lower?(express?-.48:-.16):seat.z*(first?(forward?.85:1):aisleFraction)
      const shoulder=local(bus,along,across)
      const eye=bus.y+Math.sin(bus.pitch)*along+(lower?1.83:first?3.95:isOpen(g)?4.73:4.08)
      const mix = T.MathUtils.lerp
      camera.position.set(mix(streetX, shoulder.x, blend), mix(streetY, eye, blend), mix(streetZ, shoulder.z, blend))
      camera.rotation.y = footYaw + blend*Math.atan2(Math.sin(seatYaw-footYaw),Math.cos(seatYaw-footYaw))
      camera.rotation.x = mix(-angle, (first ? -.012 : -.133)+bus.pitch, blend)
      if(vista>0){
        // The game camera comes down to the rail as the walker reaches the
        // centre of the span. Keep the view parallel to the direction of travel
        // on the steps, then let the sea and moving traffic enter the frame.
        const turn=-.65+.56*yaw
        const d=zoom===1?5.9:zoom===2?11.2:7.9
        camera.position.x=mix(camera.position.x,focusX+Math.sin(turn)*d,vista)
        camera.position.z=mix(camera.position.z,focusZ+Math.cos(turn)*d,vista)
        camera.position.y=mix(camera.position.y,p.y+4.46,vista)
        camera.rotation.x=mix(camera.rotation.x,-.328,vista)
        camera.rotation.y=mix(camera.rotation.y,turn,vista)
      }
      uniforms.horizon.value=camera.far=180+720*longView
      camera.fov = mix(baseFov+vista*25, Math.min(81, Math.max(62,64/camera.aspect)), blend)
      if(ramp+quay+sea+opening>0){
        const pitch=angle-.152*opening-.176*ramp-.15*quay-.311*sea
        const reach=distance*Math.cos(pitch)
        camera.position.set(focusX+Math.sin(footYaw)*reach,
          elevation+rise-ramp*1.07+Math.sin(pitch)*distance,focusZ+Math.cos(footYaw)*reach)
        camera.rotation.x=-pitch
        camera.fov+=sea*14
        uniforms.horizon.value=camera.far=180+600*sea
      }
      // At the clock tower the normal walking frame only shows the
      // plinth. Open up along the plaza, before returning to street scale.
      const tower=g.autoPlay && phase==='approach' && zoom===0 ?
        T.MathUtils.smoothstep(focusX,247,263)*(1-T.MathUtils.smoothstep(focusX,274,282))*
        (1-T.MathUtils.smoothstep(Math.abs(focusZ-6),1,6)):0
      if(tower){
        const pitch=mix(-angle,.044,tower)
        camera.position.set(focusX+Math.sin(footYaw)*distance*Math.cos(pitch),
          mix(streetY,11.24,tower),focusZ+Math.cos(footYaw)*distance*Math.cos(pitch))
        camera.rotation.x=pitch
        camera.fov=mix(baseFov,63,tower)
        uniforms.horizon.value=camera.far=180+600*tower
      }
      const windowSeat=g.sail?starLens(camera,g,zoom,yaw):!!g.tram&&tramLens(camera,g.tram,g.clock,zoom,yaw)
      const aboard=!!g.sail&&g.sail.step==='seat'
      if(aboard)uniforms.horizon.value=camera.far=780
      camera.updateProjectionMatrix()
      const hideEast = camera.position.z < -3 && focusX<215 || focusZ<-23 && focusX<82
      const hideWest = camera.position.z > 15.8
      const radius = blend > 0 ? 130 : 46
      for (const { obj, bounds, west, bridge } of blocks) {
        const inRange = bounds.min.x < focusX+radius && bounds.max.x > focusX-radius &&
          bounds.min.z < focusZ+radius && bounds.max.z > focusZ-radius
        obj.visible = inRange && (bridge ? blend > .8 || Math.abs(focusX-obj.position.x)>9 : west ? !hideWest : !hideEast)
      }
      for (const obj of streetProps) obj.visible = Math.abs(focusX - obj.position.x)<radius+12 && Math.abs(focusZ)<radius+10 &&
        !((profile||arriving) && hideWest && obj.name.startsWith('Avenue · west trees'))
      signal(g.phase === 'crossing' ? g.crossing : undefined)
      const stats = animate(g, camera.rotation.y, close, first||windowSeat, hideEast)
      if(profile&&blend<.08)exposeHero(camera,bus.x,bus.y+2.36,bus.z,true,bus)
      else exposeHero(camera, p.x, windowSeat || express || blend>.72 || g.rail ? 300 : p.y+.96, p.z)
      fog.near = mix(distance + 12, 26+99*longView, blend)
      // Keep facade colours in the last visible city block. Previously
      // structures between 117 m and the far clip were solid haze against
      // the new skyline. Preserve highway visibility and tunnel adaptation.
      fog.far = mix(distance + 44, 117+563*longView+75*(1-longView)*(1-shade), blend)
      if(profile){
        fog.near+=9*(1-blend)*(1-shade)
        fog.far+=22*(1-blend)*(1-shade)
      }
      fog.far+=vista*108
      const light=solar.sample(g.hour,g.rainAmount)
      const dusk=light.night
      const terminal=g.rail?0:airShelter(p)
      const inside=basement?1:Math.max(terminal,shade)
      const outdoor=g.rail?0:1-inside
      nightStreet(p,g.hour,dusk*outdoor,g.rainAmount,g.time)
      // The hero has an emissive copy of its sprite. Lift its dark surroundings
      // gently, while retaining cloth colour and directional cast shadows.
      heroMaterial.emissiveIntensity=.42+.11*dusk-.04*light.twilight
      sun.color.copy(light.key)
      sun.intensity=light.direct*(1-inside)
      ambient.color.copy(light.fill).lerp(tubeLight,inside)
      ambient.groundColor.copy(light.ground).lerp(tubeLight,inside*.33)
      ambient.intensity=mix(light.energy,basement?1.33:.83+.13*Math.cos(p.x*.65),inside)
      fog.color.copy(light.haze).lerp(tubeMist,inside*.95)
      if(profile)fog.color.lerp(light.sky,.34*light.twilight*(1-blend)*(1-inside))
      if(terminal>0){
        ambient.color.lerp(galleryLight,terminal)
        ambient.groundColor.lerp(galleryBounce,terminal)
        ambient.intensity=mix(ambient.intensity,2.32,terminal)
        fog.color.lerp(galleryBounce,terminal)
      }
      skyObject.visible=!basement && (shade<.99 || !close)
      scene.background=basement ? underground : outside
      if(windowSeat){fog.near=32;fog.far=125}
      fog.far+=tower*482+sea*489
      if(aboard){fog.near=91;fog.far=621-g.rainAmount*140}
      fog.far-=g.rainAmount*(blend>.7?22:12)
      outside.copy(fog.color)
      uniforms.brilliance.value=outdoor*(.18*light.twilight+dusk*(.46+.12*light.wet))
      sky(camera,dusk,express?chainage>=10610:undefined,light)
      shower(g,bus)
      const port = coast(g,camera.rotation.y,radius,blend>.15,dusk,camera.position)
      const visitors=neighbourhood(g,camera.rotation.y,dusk,radius,blend>.76)
      coachEdges(g,camera.rotation.y,camera.position,blend>.76)
      const urbanCrowd=neighbourhoodLife(g,camera.rotation.y,camera.position)
      const otherShore=strait(g,camera.rotation.y,dusk,radius,blend>.76,camera.position,windowSeat)
      const westVisitors=rooms(g,camera.rotation.y)
      if(insideWest){
        top.visible=below.visible=false
        ambient.color.copy(galleryLight)
        ambient.groundColor.copy(galleryBounce)
        ambient.intensity=2.38
        heroMaterial.emissiveIntensity=.41
        fog.color.copy(galleryBounce)
        fog.near=42
        fog.far=83
        scene.background=galleryBounce
      }
      // Snap in light-space, so a moving vehicle does not pull the shadow
      // grid through storefronts or jump the entire frustum every eight metres.
      const {shadowDir}=light
      sunRight.set(shadowDir.z,0,-shadowDir.x).normalize()
      sunUp.crossVectors(shadowDir,sunRight)
      center.set(focusX,express?bus.y:Math.max(0,p.y-1.8),focusZ)
      const u=center.dot(sunRight),v=center.dot(sunUp)
      center.addScaledVector(sunRight,Math.round(u*2048/60)*60/2048-u)
      center.addScaledVector(sunUp,Math.round(v*2048/46)*46/2048-v)
      sun.target.position.copy(center)
      sun.position.copy(center).addScaledVector(shadowDir,72)
      rail(g.rail,light)
      wasRail=!!g.rail
      if(g.rail) {
        const r=g.rail
        const d=r.zoom*Math.min(1.3, Math.max(1,.84/camera.aspect))
        camera.position.set(r.p.x,r.p.y+1.1+Math.sin(angle)*d,r.p.z+Math.cos(angle)*d)
        camera.rotation.set(-angle,0,0,'YXZ')
        camera.fov=baseFov
        camera.updateProjectionMatrix()
      }
      const wideLens=sea>.02||tower>.02||!!g.sail||!!g.tram||blend>.08
      miniature.track(camera,profile?bus:g.rail?.p??p,profile?2.45:.94,wideLens,profile,target.width,target.height)
      const tilt=uniforms.tilt.value&&uniforms.effect.value
      water.track(camera,light,g.time,aboard?1:sea)
      renderer.setRenderTarget(target)
      renderer.render(g.rail ? metro : scene, camera)
      let calls=renderer.info.render.calls
      if(uniforms.effect.value&&uniforms.brilliance.value>.001){
        halo.render(renderer)
        calls+=3
      }
      renderer.setRenderTarget(null)
      renderer.render(quad, screen)
      return { zoom,tilt,insideWest,westVisitors,light:{night:dusk,twilight:light.twilight,key:sun.intensity,sky:light.sky.getHex(),
        fog:fog.color.getHex(),elevation:light.dir.y,bloom:uniforms.effect.value?uniforms.brilliance.value:0,
        indoor:1-outdoor},urbanCrowd,railReady,heroTracked:first||windowSeat||heroTracked(g),gpu:{...renderer.info.memory},...visitors,...otherShore,...port, ...stats, yaw: camera.rotation.y, calls, lens:g.sail?windowSeat?'ferry window':g.sail.step:g.tram?windowSeat?'tram window':g.tram.step:seated ? ['shoulder','eye','lower','follow'][seatZoom] : 'street' }
    },
  }
}
