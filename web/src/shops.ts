import * as T from 'three'
import { type Art } from './art'
import { cantonNorth } from './cantonNorth'
import { cantonSouth } from './cantonSouth'
import { showroom } from './showroom'
import { manley } from './manley'
import { hanley } from './hanley'
import { plaza } from './plaza'
import { corners } from './corners'
import { north } from './north'

export function buildings(scene: T.Object3D, art: Art) {
  showroom(scene, art)
  north(scene, art)
  manley(scene, art)
  plaza(scene, art)
  hanley(scene, art)
  corners(scene)
  cantonNorth(scene, art)
  cantonSouth(scene, art)
}
