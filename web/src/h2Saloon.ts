import * as T from 'three'

// The H2 shell is batched by deck, not by paint. Its opaque pieces have vertex
// colours and unused UVs, so each original face can pick one tiny emission swatch
// without splitting the meshes, adding lights or touching the occlusion shader.
const chips = new Map([
  [0xffbd21, 0x895115], // diffuse bounce on paint and handrails
  [0xe38a18, 0xac5f17], // side markers
  [0x135996, 0x123661], // blue livery
  [0x49bad9, 0x3b8091],
  [0xadc4c9, 0x85735d], // rails
  [0xfff9da, 0x9e896e],
  [0xffad32, 0xffbb4a], // existing route display
  [0xc52024, 0xf52a17], // tail lenses, brake overlay stays independent
  [0x494f59, 0x58432d], // upper floor
  [0x606b77, 0x705239], // stair treads
])
const strip = 0xffdd98
const nosing = 0xffb341

function panelReflection() {
  // Soft maximum just below the ceiling. Keep the lower glass dark enough
  // to see the passengers and leave the front windscreens entirely unlit.
  const n = 32, data = new Uint8Array(n * 4)
  for (let i = 0; i < n; i++) {
    const y = i / (n - 1)
    const level = .16 + .35 * y + .49 * Math.exp(-65 * (y - .86) ** 2)
    data.set([level * 255, level * 194, level * 130, 255], i * 4)
  }
  const map = new T.DataTexture(data, 1, n)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export function h2Saloon(bus: T.Group, seats: T.MeshStandardMaterial, glass: T.MeshPhongMaterial) {
  const palette = [0, ...chips.values(), strip, nosing]
  const bytes = new Uint8Array(palette.length * 4)
  palette.forEach((rgb, i) => bytes.set([rgb >> 16, rgb >> 8 & 255, rgb & 255, 255], i * 4))
  const map = new T.DataTexture(bytes, palette.length, 1)
  map.colorSpace = T.SRGBColorSpace
  map.needsUpdate = true
  const paint = new T.MeshStandardMaterial({
    vertexColors: true, roughness: .56, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0,
  })
  const color = new T.Color()
  for (const name of ['Offside', 'Kerbside', 'Upper right', 'Upper left', 'Lower cabin', 'Mezzanine', 'Stairs', 'canopy']) {
    const mesh = bus.getObjectByName(name) as T.Mesh
    const {color: tint, uv, normal} = mesh.geometry.attributes
    for (let i = 0; i < tint.count; i++) {
      const rgb = color.fromBufferAttribute(tint, i).getHex()
      let light = chips.get(rgb) ?? 0
      if (rgb === 0xfff9da && (name === 'Mezzanine' || name === 'canopy' || name === 'Lower cabin')) light = strip
      // Only upward-facing yellow edges catch the step lights. The sloping handrail stays dim.
      if (rgb === 0xffbd21 && name === 'Stairs' && normal.getY(i) > .999) light = nosing
      uv.setXY(i, (palette.indexOf(light) + .5) / palette.length, .5)
    }
    mesh.material = paint
  }
  glass.emissiveMap = panelReflection()
  return (light: number, inside: boolean) => {
    const level = Math.sqrt(light) // lift twilight without introducing a switch at sunset
    paint.emissiveIntensity = level * (inside ? .38 : .76)
    seats.color.setRGB(1 + level * 2.2, 1 + level * 1.42, 1 + level * 1.13)
    seats.emissiveIntensity = .039 * level
    glass.emissiveIntensity = (inside ? .013 : .61) * level
  }
}
