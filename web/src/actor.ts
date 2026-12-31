import * as T from 'three'
import sheet from '../../assets/blocks/tst-nathan-haiphong/generated/hero/frames.json' with {type:'json'}
import { type Art, shade } from './art'
import { type Facing, ground } from './walk'

// Top-left alpha bounds of the adopted NPC atlas (the sheet is not an even grid).
const cuts = [
  [[158,16,153,283],[417,17,138,285],[704,17,153,282],[962,16,162,283]],
  [[133,315,184,295],[397,315,181,295],[685,315,182,296],[949,315,185,295]],
  [[127,633,183,281],[387,633,176,282],[683,633,173,281],[951,633,175,281]],
  [[129,930,191,309],[395,931,186,308],[684,931,188,308],[952,932,186,307]],
]
const heroFrames = sheet.frames.map(({rect: r}) => [r.x, sheet.height - r.y - r.height, r.width, r.height])
const unitPlane = new T.PlaneGeometry()
const facing: Facing[] = ['front', 'right', 'back', 'left']

export function actor(scene: T.Object3D, art: Art, row = -1, h = 1.79, floor = ground) {
  const hero = row === -1
  const map = (hero ? art.hero : art.npc).clone()
  const material = new T.MeshLambertMaterial({
    map, alphaTest: 0.5, side: T.DoubleSide, emissive: '#ffffff',
    emissiveMap: map, emissiveIntensity: hero ? 0.42 : 0.18,
  })
  const mesh = new T.Mesh(unitPlane, material)
  if(hero)mesh.name='White hat'
  mesh.castShadow = mesh.receiveShadow = true
  const contact = new T.Mesh(unitPlane, shade(art.contact))
  contact.rotation.x = -Math.PI / 2
  contact.scale.set(1.37, 0.68, 1)
  scene.add(mesh, contact)
  const pose = (x: number, z: number, dir: Facing, dist: number, moving: boolean, y = floor,
    rotation = 0, sit = false, showContact = true) => {
    mesh.visible = true
    contact.visible = showContact && !sit
    mesh.rotation.y = rotation
    const first = hero ? facing.indexOf(dir) * 7 : 0
    const stride = hero ? 6 : 4
    const index = moving ? Math.floor(dist / 1.45 * stride) % stride + Number(hero) : 0
    const frames = hero ? heroFrames : cuts[row]
    const [u, v, w, height] = frames[first + index]
    const unit = h / frames[first][3]
    const flip = !hero && dir === 'left'
    const iw = hero ? sheet.width : 1243
    const ih = hero ? sheet.height : 1265
    map.offset.set((u + (flip ? w : 0)) / iw, 1 - (v + height) / ih)
    map.repeat.set((flip ? -w : w) / iw, height / ih)
    // The seated image crops the walking legs below the coat at the seat.
    const crop = sit ? (hero ? 0.14 : 0.33) : 0
    const visible = height * unit * (1 - crop) * (sit && hero ? 0.84 : 1)
    map.offset.y += map.repeat.y * crop
    map.repeat.y *= 1 - crop
    mesh.scale.set(w * unit * (sit ? 0.83 : 1), visible, 1)
    mesh.position.set(x, y + visible / 2 + 0.015, z)
    contact.position.set(x, y + 0.023, z)
  }
  pose.shift = (index:number) => { if(!hero && cuts[index]) row=index }
  pose.hide = () => { mesh.visible = contact.visible = false }
  pose.mesh = mesh
  return pose
}
