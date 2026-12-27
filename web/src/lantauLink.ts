import * as T from 'three'
import type { Art } from './art'
import { linkKit } from './lantauLinkKit'
import { bridges } from './lantauLinkSpan'
import { terrain } from './lantauLinkTerrain'
import { channel } from './lantauLinkChannel'

export function lantauLink(scene:T.Object3D,art:Art) {
  const k=linkKit(scene,art,p=>p.x> -4000&&p.x<(p.z>5270?-1784:-2150)&&p.z>2240&&p.z<6130)
  bridges(k)
  terrain(k)
  channel(k)
  return k.update
}
