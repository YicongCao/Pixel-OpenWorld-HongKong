import * as T from 'three'

// A cylindrical strip in world bearings. +X faces the island, +Z faces west,
// and the wrap seam is north. Composed silhouettes only, no terrain or route data.
const width = 3072, height = 320, horizon = 32
const tau = Math.PI * 2

function panorama() {
  let seed = 1881
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  const data = new Uint8Array(width * height * 4)
  // One linear-data texture. R = atmospheric depth, G = window lights,
  // B = wispy cloud opacity, A = coverage of hills and buildings.
  const pixel = (x: number, y: number) => 4 * ((y + horizon) * width + (x + width) % width)
  function stroke(x: number, y: number, length: number, depth: number, lamp = 0) {
    let p = pixel(x, y)
    for (let i = 0; i < length; i++, p += 4 * width) {
      data[p] = depth
      data[p + 1] = lamp
      data[p + 3] = 255
    }
  }

  // The low cloud banks follow the camera bearing, never the screen.
  for (let i = 0; i < 61; i++) {
    const x = Math.floor(rand() * width), y = 76 + Math.floor(rand() * 164)
    for (let j = 0; j < 8; j++) {
      const w = 12 + Math.floor(rand() * 77), h = 2 + Math.floor(rand() * 14)
      const cx = x + j * 17, cy = y + Math.floor(rand() * 12)
      for (let t = -h; t <= h; t++) {
        const r = Math.floor(w * Math.sqrt(1 - (t / h) ** 2))
        const alpha = (t > 0 ? 68 : 37) + rand() * 17
        for (let u = -r; u < r; u++) {
          const p = pixel(cx + u, cy + t) + 2
          data[p] = Math.max(data[p], alpha)
        }
      }
    }
  }

  // Two depths of broken ridgeline. Periodic detail keeps the northern seam continuous.
  const ridges = [[-180, 87], [-171, 95], [-167, 114], [-162, 112], [-158, 86], [-139, 99],
    [-111, 58], [-79, 72], [-58, 30], [-42, 55], [-30, 76], [-6, 48], [14, 74], [29, 63],
    [47, 97], [62, 72], [73, 48], [88, 27], [110, 43], [138, 58], [165, 96], [180, 87]]
  for (let x = 0, j = 1; x < width; x++) {
    const deg = 360 * x / width - 180, a = tau * x / width
    while (deg > ridges[j][0]) j++
    const [from, low] = ridges[j - 1], [to, high] = ridges[j]
    const h = low + (high - low) * (deg - from) / (to - from)
      + 3.8 * Math.sin(a * 41) + 1.6 * Math.cos(a * 97) + rand() * 2
    stroke(x, -horizon, horizon + Math.round(h), 44)
    stroke(x, -horizon, horizon + Math.round(h * 0.71 + 5 * Math.sin(a * 28)), 78)
  }

  function tower(x: number, w: number, h: number, depth: number, crown = 'flat') {
    const litSide = Math.floor(w * (rand() * 0.34 + 0.24))
    const pitch = rand() > 0.6 ? 4 : 3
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
        const bright = i % 3 !== 0 && rand() < 0.24
        stroke(x + i, y, 1, shade + 13, bright ? 86 + Math.floor(rand() * 145) : 0)
      }
      if (crown === 'diagonal') {
        for (let y = 0; y < top; y++) {
          if (Math.abs(y % (2 * w) - w) === i) stroke(x + i, y, 1, 74, 151)
        }
      }
    }
    const mid = x + Math.floor(w / 2)
    if (crown === 'spire' || crown === 'diagonal') {
      const mast = crown === 'spire' ? mid : x + 2
      stroke(mast, h - 2, 18, depth)
      stroke(mast, h + 16, 1, 70, 226)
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
    strip: { value: panorama() }, dusk: { value: 0 }, urban: { value: true },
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
      uniform float dusk;
      uniform bool urban;
      uniform vec3 mist;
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
        if (!urban) {
          // Headlands, offshore islands and sheltered channels replace the
          // Victoria Harbour office towers, preserving the same cloud layer.
          float a = floor(turn * 1536.) * (6.28318530718/1536.);
          float ridge = .05 + .043*sin(3.*a+.6) + .037*cos(8.*a) + .017*sin(17.*a)
                      + .006*cos(43.*a) + .002*sin(99.*a);
          float nearRidge = .034 + .029*cos(5.*a) + .013*cos(13.*a+.7)
                         + .008*sin(29.*a) + .002*sin(82.*a);
          mask.a = step(elev,max(ridge,nearRidge));
          mask.r = mix(.264,.408,step(elev,nearRidge));
          mask.g = 0.;
        }
        vec3 haze = mix(vec3(.64,.75,.77), vec3(.77,.46,.31), dusk);
        vec3 blue = mix(vec3(.145,.392,.604), vec3(.177,.222,.413), dusk);
        vec3 sky = mix(haze, blue, smoothstep(-.06,.55,elev));
        sky = mix(sky, blue * .53, smoothstep(.47,1.35,elev));
        // Soft light from the west. The glow stays below paper white.
        vec3 sun = normalize(vec3(.24, mix(.69,.13,dusk), .97));
        float halo = smoothstep(.849,1.,dot(sun,dir));
        sky = mix(sky, vec3(.91,.666,.39), halo*halo*(.09+.48*dusk));
        sky = mix(sky, mix(vec3(.86,.867,.82),vec3(.86,.557,.42),dusk),mask.b);
        vec3 city = mix(haze, mix(vec3(.097,.215,.308),vec3(.046,.057,.126),dusk),mask.r);
        city = mix(city,vec3(.91,.656,.346),mask.g*(.048+.67*dusk*dusk));
        vec3 color = mix(sky,city,mask.a);
        // Continue the scene fog below the skyline, including the distant street ends.
        color = mix(mist,color,smoothstep(-.039,.047,elev));
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
  const sky = new T.Mesh(new T.BoxGeometry(2, 2, 2), material)
  sky.name = 'Skyline · Victoria Harbour / Kowloon'
  sky.frustumCulled = false
  sky.renderOrder = 1000
  scene.add(sky)
  return (camera: T.Camera, sunset: number, urban = camera.position.x <= 2300 && camera.position.z <= 5000) => {
    uniforms.urban.value = urban
    uniforms.dusk.value = T.MathUtils.clamp(sunset, 0, 1)
    if (scene.fog) uniforms.mist.value.copy(scene.fog.color)
  }
}
