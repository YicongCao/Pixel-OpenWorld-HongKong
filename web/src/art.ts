import * as T from 'three'
import wizard from '../../assets/blocks/tst-nathan-haiphong/generated/hero/white-hat-sheet-v1.png'
import people from '../../assets/blocks/tst-canton-demo/generated/polish-v1/pedestrians.png'
import props from '../../assets/blocks/tst-canton-demo/generated/polish-v1/street-props.png'
import display from '../../assets/blocks/tst-canton-demo/generated/apple-bay-v1/material-atlas.png'
import atlas from '../../assets/blocks/tst-canton-demo/generated/polish-v1/material-atlas.png'
import apple from '../../assets/blocks/tst-canton-demo/generated/brands-v1/apple-sign.png'
import sasa from '../../assets/blocks/tst-canton-demo/authored/brands-v1/sasa-official.png'

export function seeded(seed: number) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
}

export async function loadArt() {
  const loader = new T.TextureLoader()
  const [hero, npc, items, tiles, fruit, cosmetics, interior] = await Promise.all(
    [wizard, people, props, atlas, apple, sasa, display].map(async url => {
      const map = await loader.loadAsync(url)
      map.colorSpace = T.SRGBColorSpace
      map.magFilter = T.NearestFilter
      map.minFilter = T.LinearMipmapLinearFilter
      return map
    })
  )
  // Coordinates from the two archived independent shop signs.
  fruit.repeat.set(0.6816451, 0.8981636)
  fruit.offset.set(0.156892613, 0.037562605)
  cosmetics.repeat.set(0.8222222, 0.625)
  cosmetics.offset.set(0.0888889, 0.3409091)
  return {
    hero, npc, items, fruit, cosmetics,
    oak: tile(interior, 0, 0), accessories: tile(interior, 0, 1), screen: tile(interior, 1, 1),
    paving: tile(tiles, 0, 0), mosaic: tile(tiles, 1, 0),
    shop: tile(tiles, 0, 1), window: tile(tiles, 1, 1),
    asphalt: paint(192, 192, ctx => {
      const rand = seeded(12)
      for (let i = 0; i < 192 * 192; i++) {
        const n = Math.round(59 + rand() * 16)
        ctx.fillStyle = 'rgb(' + n + ',' + (n + 2) + ',' + (n + 9) + ')'
        ctx.fillRect(i % 192, Math.floor(i / 192), 1, 1)
      }
    }),
    contact: paint(64, 64, ctx => {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
      g.addColorStop(0, '#231325b0')
      g.addColorStop(1, '#23132500')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 64, 64)
    }),
  }
}
export type Art = Awaited<ReturnType<typeof loadArt>>

export function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.NearestFilter
  return map
}

// Only sample a tile from the atlas. Independent mip chains prevent cross-cell bleeding.
function tile(source: T.Texture, x: number, y: number) {
  const image = source.image as HTMLImageElement
  const size = image.width / 2
  return paint(192, 192, ctx => ctx.drawImage(image, x * size + 2, y * size + 2,
    size - 4, size - 4, 0, 0, 192, 192))
}

export function label(top: string, lower = '', ink = '#fff8dc', background = '', w = 384) {
  return paint(w, 128, ctx => {
    if (background) {
      ctx.fillStyle = background
      ctx.fillRect(0, 0, w, 128)
    }
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold ' + (lower ? 62 : 86) + 'px "PingFang HK", sans-serif'
    ctx.fillText(top, w / 2, lower ? 42 : 69, w - 14)
    if (lower) {
      ctx.font = '600 32px sans-serif'
      ctx.fillText(lower, w / 2, 104, w - 12)
    }
  })
}

export function repeated(source: T.Texture, u: number, v: number) {
  const map = source.clone()
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(u, v)
  return map
}

// Material/geometry batches in local module space. Transforms stay editable at the call site.
const block = new T.BoxGeometry()
const post = new T.CylinderGeometry(0.5, 0.5, 1, 12)
const plane = new T.PlaneGeometry()
const stone = new T.MeshLambertMaterial()
const luminous = new T.MeshBasicMaterial()
type Sample = { matrix: T.Matrix4, color: T.Color }
type Paint = string | T.Material
export class Module {
  root = new T.Group()
  batches = new Map<T.BufferGeometry, Map<T.Material, Sample[]>>()
  add(form: T.BufferGeometry, surface: Paint, x: number, y: number, z: number,
    w: number, h: number, d: number, pitch = 0, yaw = 0, roll = 0) {
    const material = typeof surface === 'string' ? (surface.startsWith('!') ? luminous : stone) : surface
    const color = new T.Color(typeof surface === 'string' ? surface.replace('!', '') : '#ffffff')
    const matrix = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, roll, 'YXZ'))
    matrix.scale(new T.Vector3(w, h, d))
    matrix.setPosition(x, y, z)
    if (!this.batches.has(form)) this.batches.set(form, new Map())
    const batch = this.batches.get(form)!
    if (!batch.has(material)) batch.set(material, [])
    batch.get(material)!.push({ matrix, color })
  }
  box(surface: Paint, x: number, y: number, z: number, w: number, h: number, d: number,
    pitch = 0, yaw = 0, roll = 0) {
    this.add(block, surface, x, y, z, w, h, d, pitch, yaw, roll)
  }
  pipe(surface: Paint, x: number, y: number, z: number, diam: number, h: number, pitch = 0, roll = 0) {
    this.add(post, surface, x, y, z, diam, h, diam, pitch, 0, roll)
  }
  panel(surface: Paint, x: number, y: number, z: number, w: number, h: number, pitch = 0, yaw = 0) {
    this.add(plane, surface, x, y, z, w, h, 1, pitch, yaw)
  }
  finish(parent: T.Object3D, name: string, x = 0, z = 0, yaw = 0) {
    for (const [geom, groups] of this.batches) {
      for (const [material, samples] of groups) {
        const mesh = new T.InstancedMesh(geom, material, samples.length)
        samples.forEach(({ matrix, color }, i) => {
          mesh.setMatrixAt(i, matrix)
          mesh.setColorAt(i, color)
        })
        mesh.castShadow = !material.transparent && material.type !== 'MeshBasicMaterial'
        mesh.receiveShadow = true
        this.root.add(mesh)
      }
    }
    this.root.name = name
    this.root.position.set(x, 0, z)
    this.root.rotation.y = yaw
    parent.add(this.root)
    return this.root
  }
}

export function print(map: T.Texture, color = '#ffffff') {
  return new T.MeshBasicMaterial({ map, color, alphaTest: 0.42, side: T.DoubleSide })
}

export function shade(map: T.Texture) {
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}
