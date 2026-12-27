import * as T from 'three'
import type { Art } from './art'
import { linkKit } from './lantauLinkKit'
import { bridges } from './lantauLinkSpan'
import { terrain } from './lantauLinkTerrain'
import { channel } from './lantauLinkChannel'

export function lantauLink(scene:T.Object3D,art:Art) {
  const k=linkKit(scene,art)
  bridges(k)
  terrain(k)
  channel(k)
  return k.update
}
