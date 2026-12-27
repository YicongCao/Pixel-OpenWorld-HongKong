import * as T from 'three'
import type { SolarLight } from './solar'

// A cylindrical strip in world bearings. +X faces the island, +Z faces west,
// and the wrap seam is north. Composed silhouettes only, no terrain or route data.
const width = 3072, height = 320, horizon = 32
const tau = Math.PI * 2

function panorama() {
  let seed = 1881
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  const data = new Uint8Array(width * height * 4)
  // Linear data. R = urban depth, G = windows or stars above the ridges,
  // B = cloud relief, A = island depth. Zero depth leaves the sky visible.
  const pixel = (x: number, y: number) => 4 * ((y + horizon) * width + (x + width) % width)
  function stroke(x: number, y: number, length: number, depth: number, lamp = 0) {
    let p = pixel(x, y)
    for (let i = 0; i < length; i++, p += 4 * width) {
      data[p] = depth
      data[p + 1] = lamp
    }
  }

  // Three overlapping ridgelines. Periodic detail keeps the northern seam continuous.
  const ridges = [[-180, 87], [-171, 95], [-167, 114], [-162, 112], [-158, 86], [-139, 99],
    [-111, 58], [-79, 72], [-58, 30], [-42, 55], [-30, 76], [-6, 48], [14, 74], [29, 63],
    [47, 97], [62, 72], [73, 48], [88, 27], [110, 43], [138, 58], [165, 96], [180, 87]]
  for (let x = 0, j = 1; x < width; x++) {
    const deg = 360 * x / width - 180, a = tau * x / width
    while (deg > ridges[j][0]) j++
    const [from, low] = ridges[j - 1], [to, high] = ridges[j]
    const h = low + (high - low) * (deg - from) / (to - from)
      + 3.8 * Math.sin(a * 41) + 1.6 * Math.cos(a * 97) + rand() * 2
    stroke(x, -horizon, horizon + Math.round(h * 1.21 + 8 * Math.cos(a * 11)), 34)
    stroke(x, -horizon, horizon + Math.round(h), 61)
    stroke(x, -horizon, horizon + Math.round(h * .71 + 5 * Math.sin(a * 28)), 92)
    // Separate headlands for Lantau. Leave wide gaps for offshore channels.
    const b = a - Math.PI, grit = 1.4 * Math.sin(a * 99) + rand() * 1.6
    const far = 48 + 33 * Math.sin(3*b+.9) + 29 * Math.cos(8*b) + 9 * Math.sin(27*b)
    const mid = 28 + 21 * Math.sin(3*b+.6) + 18 * Math.cos(8*b) + 8 * Math.sin(17*b)
    const near = 16 + 14 * Math.cos(5*b) + 6 * Math.cos(13*b+.7) + 4 * Math.sin(29*b)
    const crest = Math.max(far, mid, near) + grit
    for (let y = -horizon; y < crest; y++) {
      data[pixel(x, y) + 3] = y < near + grit ? 153 : y < mid + grit ? 88 : 48
    }
  }

  function tower(x: number, w: number, h: number, depth: number, crown = 'flat') {
    const litSide = Math.floor(w * (rand() * 0.34 + 0.24))
    const pitch = rand() > 0.6 ? 4 : 3
    // Reserve separate bands in G for warm, cool and neon. Use a consistent
    // light temperature for the whole footprint, including the rooftop.
    const cool = x % 3 === 0 || w >= 22 || crown === 'diagonal'
    const lit = (tone: number) => (cool ? 120 : 16) + tone
    for (let i = 0; i < w; i++) {
      const dx = Math.abs(i - (w - 1) / 2)
      let top = h
      if (crown === 'taper') top -= Math.floor((dx / (w / 2)) ** 3 * 21)
      if (crown === 'spire') top -= Math.floor(dx * 1.9)
      if (crown === 'diagonal') top -= i
      if (crown === 'stepped' && dx > w * 0.34) top -= 5
      const shade = depth - (i < litSide ? 30 : 0) + (i % 5 === 0 ? 6 : 0)
      stroke(x + i, 0, top, shade)
      for (let y = 3; y < top - 1; y += pitch) {
        const bright = i % 3 !== 0 && rand() < .36
        stroke(x + i, y, 1, shade + 13, bright ? lit(22 + Math.floor(rand() * 72)) : 0)
      }
      if (crown === 'diagonal') {
        for (let y = 0; y < top; y++) {
          if (Math.abs(y % (2 * w) - w) === i) stroke(x + i, y, 1, 104, lit(98))
        }
      }
      if (crown === 'taper' && (i % 4 === 1 || dx >= w/2 - 1)) {
        stroke(x + i, top - 19, 19, depth, lit(64))
      }
      if (crown === 'spire' || w >= 24) stroke(x + i, top - 3, 2, depth, lit(95))
      if (w >= 24 && i % 4 === 0) stroke(x + i, top - 37, 29, depth, lit(72))
      if (crown === 'stepped' && h > 37 && x % 3 === 0) stroke(x + i, top - 2, 1, depth, 255)
    }
    const mid = x + Math.floor(w / 2)
    if (crown === 'spire' || crown === 'diagonal') {
      const mast = crown === 'spire' ? mid : x + 2
      stroke(mast, h - 2, 18, depth)
      stroke(mast, h + 16, 1, 126, 255)
      if (crown === 'diagonal') stroke(mast + 3, h - 5, 18, depth)
    } else if (crown === 'taper') {
      for (const i of [-4, -2, 2, 4]) stroke(mid + i, h - 3, 6, depth)
    } else if (w > 6) {
      for (let i = -2; i <= 2; i++) stroke(mid + i, h, 2, depth)
    }
  }

  function blocks(near: boolean) {
    for (let x = 0; x < width;) {
      const w = Math.floor((near ? 7 : 4) + rand() * (near ? 13 : 9))
      const a = x / width * tau
      const cluster = 0.76 + Math.sin(a * 11) * 0.16 + Math.cos(a * 23) * 0.11
      const h = Math.floor((near ? 10 : 18) + cluster * rand() * (near ? 38 : 64))
      const depth = (near ? 170 : 105) + Math.floor(rand() * 48)
      tower(x, w, h, depth, rand() > 0.56 ? 'stepped' : 'flat')
      x += w + Math.floor(rand() * 3)
    }
  }
  blocks(false)
  // Wan Chai to Central, then the West Kowloon cluster. Bearings are staged around
  // the Canton Road sample. ICC and Cullinan footprints 25590249, 25608721, 200726114.
  const col = (angle: number) => Math.round((0.5 + angle / 360) * width)
  tower(col(-1), 17, 92, 154, 'spire')
  tower(col(31), 19, 102, 175, 'diagonal')
  tower(col(39), 22, 113, 161, 'taper')
  tower(col(44), 15, 73, 148, 'spire')
  tower(col(123), 17, 90, 155, 'stepped')
  tower(col(128), 30, 153, 183)
  tower(col(134), 18, 98, 171, 'stepped')
  tower(col(137), 18, 93, 160, 'stepped')
  blocks(true)
  // Cumulus banks. Overlapping lobes share a base and have narrow sunlit
  // rims above broad, stepped shadows. Paint once, then move by world bearing.
  for (let i = 0; i < 48; i++) {
    const x = Math.floor(rand() * width), base = 47 + Math.floor(rand() * 179)
    const span = 53 + Math.floor(rand() * 176), tall = i < 19 ? 20 + rand() * 35 : 3 + rand() * 10
    for (let j = 0; j < 11; j++) {
      const cx = x + Math.round((j / 10 - .5) * span)
      const w = 11 + Math.floor(rand() * span * .31)
      const h = tall * (.28 + rand() * .72) * (1.1 - Math.abs(j - 5) * .13)
      const cy = base + Math.round(rand() * tall * .26)
      for (let u = -w; u <= w; u++) {
        const curve = Math.sqrt(1 - (u / w) ** 2)
        const ripple = Math.sin((cx + u) * .19 + i) + .7 * Math.cos((cx + u) * .32)
        const top = Math.round(h * curve + ripple + rand())
        for (let v = -Math.round(h * curve * .23); v <= top; v++) {
          const p = pixel(cx + u, cy + v) + 2
          // Keep overlapping lobes in shadow. Only the outer edge is silver.
          const shade = v >= top - 1 ? 248 : v > top * .55 ? 195 : v > top * .18 ? 155 : 96
          data[p] = data[p] ? Math.min(data[p], shade) : shade
        }
      }
    }
  }
  for (let i = 0; i < 405; i++) {
    const x = Math.floor(rand() * width), y = 80 + Math.floor(rand() * 198)
    const p = pixel(x, y)
    if (data[p] || data[p + 3]) continue
    data[p + 1] = 52 + Math.floor(rand() * 184)
    if (i % 11 === 0) {
      for (const sign of [-1, 1]) {
        data[pixel(x + sign, y) + 1] = 49
        data[pixel(x, y + sign) + 1] = 49
      }
    }
  }
  const texture = new T.DataTexture(data, width, height)
  texture.wrapS = T.RepeatWrapping
  texture.magFilter = T.NearestFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

export function skyline(scene: T.Scene) {
  const uniforms = {
    strip: { value: panorama() }, urban: { value: true },
    night: { value: 0 }, twilight: { value: 0 }, wet: { value: 0 }, drift: { value: 0 },
    sun: { value: new T.Vector3() }, zenith: { value: new T.Color() }, haze: { value: new T.Color() },
    mist: { value: new T.Color('#a8cddd') },
  }
  const material = new T.ShaderMaterial({
    uniforms, side: T.BackSide, depthWrite: false, depthFunc: T.LessEqualDepth, toneMapped: false,
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        // Ignore camera translation. Every fragment lies on the far clip plane.
        vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
        gl_Position = clip.xyww;
      }`,
    fragmentShader: `
      uniform sampler2D strip;
      uniform float night, twilight, wet, drift;
      uniform bool urban;
      uniform vec3 mist, haze, zenith, sun;
      varying vec3 ray;
      void main() {
        vec3 dir = normalize(ray);
        float elev = asin(clamp(dir.y, -1., 1.));
        float turn = atan(dir.z, dir.x) / 6.28318530718;
        vec2 uv = vec2(turn + .5, (${horizon}. + elev * ${width}. / 6.28318530718) / ${height}.);
        // Use the short distance across the ±π seam when choosing a mip level.
        vec2 dx = dFdx(uv), dy = dFdy(uv);
        dx.x -= floor(dx.x + .5);
        dy.x -= floor(dy.x + .5);
        vec4 mask = textureGrad(strip, uv, dx, dy);

        float clear = 1. - wet;
        float toward = dot(dir,sun);
        float day = smoothstep(-.16,.09,sun.y);
        float west = smoothstep(-.5,.5,sun.z);
        float glow = smoothstep(.02,1.,toward);
        float low = 1. - smoothstep(.04,.56,elev);
        float warm = twilight * clear;
        vec3 amber = mix(vec3(1.,.52,.20), vec3(1.,.29,.09), west);
        vec3 sky = mix(zenith,haze,low);
        // Peach near sunrise and a cooler violet band opposite the setting sun.
        sky = mix(sky,zenith,low * warm * (1.-glow) * .54);
        sky = mix(sky,amber,glow * low * warm * .49);
        sky += vec3(.049,.012,.021) * low * night * float(urban);
        vec3 fog = mix(haze,sky,.29);

        // Stars and the moon sit behind the moving cloud layer. The full moon
        // follows the reverse of the artistic solar orbit used for shadows.
        float stars = step(mask.r+mask.a,.001) * mask.g * night * night * clear;
        sky += vec3(.53,.71,1.) * stars * smoothstep(.18,.42,elev);
        float chord2 = max(0.,2.-2.*abs(toward));
        float disc = 1. - smoothstep(.00029,.00044,chord2);
        float halo = .003/(.003 + chord2);
        vec3 solar = mix(vec3(1.,.95,.65),amber,twilight);
        vec3 lunar = vec3(.35,.57,1.);
        float visible = clear * (toward > 0. ? day : night);
        sky += mix(lunar,solar,day) * visible * (halo*.72 + .18*smoothstep(.69,1.,abs(toward)));
        sky = mix(sky,mix(vec3(.78,.89,1.),vec3(1.,.98,.81),day),visible * disc);

        float clouds = textureGrad(strip,uv+vec2(drift,0.),dx,dy).b;
        float front = textureGrad(strip,uv+vec2(.43-drift,.13),dx,dy).b;
        float bank = mix(clouds,max(clouds*.46,front),wet);
        vec3 shadow = mix(zenith,haze,.42) * mix(.86,.53,wet);
        vec3 rim = mix(vec3(.98,.96,.87),vec3(.08,.11,.18),night);
        rim = mix(rim,mix(amber,vec3(1.,.78,.44),glow),warm);
        rim = mix(rim,haze*.81,wet);
        vec3 cloud = mix(shadow,rim,smoothstep(.25,.97,bank));
        sky = mix(sky,cloud,smoothstep(.0,.39,bank)*(.59+.21*wet-.29*night));

        // Aerial perspective keeps the farther mountain fold pale. At night,
        // a warm lower band separates the towers from the dark blue ridges.
        float depth = urban ? mask.r : mask.a;
        vec3 ink = mix(vec3(.045,.131,.188),vec3(.004,.008,.031),night);
        ink = mix(ink,vec3(.078,.048,.115),warm*.77);
        vec3 city = mix(fog,ink,pow(depth,.64)*(1.-.52*wet));
        float cool = smoothstep(.45,.52,mask.g);
        vec3 lamp = mix(vec3(1.,.54,.18),vec3(.25,.79,1.),cool);
        lamp = mix(lamp,vec3(1.,.13,.39),smoothstep(.87,.97,mask.g));
        float power = clamp((mask.g - .408 * cool) * 2.08,0.,1.);
        float lights = float(urban) * smoothstep(.28,.42,depth) * power;
        city += lamp * lights * (.88-.51*wet) * smoothstep(.02,.86,night+.31*twilight);
        vec3 color = mix(sky,city,smoothstep(0.,.126,depth));
        // Continue the scene fog below the skyline, including distant street ends.
        color = mix(mist,color,smoothstep(-.023,.042,elev));
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
  const sky = new T.Mesh(new T.BoxGeometry(2, 2, 2), material)
  sky.name = 'Skyline · Victoria Harbour / Kowloon'
  sky.frustumCulled = false
  sky.renderOrder = 1000
  scene.add(sky)
  return (camera: T.Camera, night: number, urban = camera.position.x <= 2300 && camera.position.z <= 5000, light: SolarLight) => {
    uniforms.urban.value = urban
    uniforms.night.value = T.MathUtils.clamp(night, 0, 1)
    uniforms.twilight.value = light.twilight
    uniforms.wet.value = light.wet
    uniforms.drift.value = .037 * Math.sin(light.hour * tau / 24)
    uniforms.sun.value.copy(light.dir)
    uniforms.zenith.value.copy(light.sky)
    uniforms.haze.value.copy(light.haze)
    uniforms.mist.value.copy(scene.fog?.color ?? light.haze)
  }
}
