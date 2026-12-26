import { marketLife } from './wanMarketLife'
import { streetLight } from './wanMarketLights'
import * as T from 'three'
import type { Art } from './art'
import type { Point } from './road'
import { marketKit, type Frame } from './wanMarketKit'
import { marketStreet } from './wanMarketStreet'
import { marketTraffic } from './wanMarketTraffic'
import { marketStalls } from './wanMarketStalls'
import { oldQuarter } from './wanMarketHouses'
import { wetQuarter } from './wanMarketWet'
import { blueQuarter } from './wanMarketBlue'
import { gallery } from './wanMarketGallery'
import { leeQuarter } from './wanMarketLee'
import { queenQuarter } from './wanMarketQueen'

export function wanMarket(scene:T.Object3D,art:Art) {
  const world=new T.Group()
  world.name='WAC · Johnston Road to Blue House'
  scene.add(world)
  const kit=marketKit(world,art)
  marketStreet(kit)
  const traffic=marketTraffic(kit,art)
  const shops=marketStalls(kit)
  const street=oldQuarter(kit,shops)
  const hall=wetQuarter(kit,shops)
  blueQuarter(kit)
  const passage=gallery(kit)
  const lights=leeQuarter(kit)
  queenQuarter(kit)
  const people=marketLife(kit,art,shops.stalls)
  const glow=streetLight(kit)
  world.visible=false
  return (p:Point & {y?:number},yaw:number,clock=0,hour=14,rain:number|boolean=0,day=0,activeCrossing?:number):number=>{
    world.visible=p.x>1103&&p.x<1319&&p.z> -99&&p.z<97
    if(!world.visible)return 0
    const {x,z}=p,y=p.y??.22
    const f:Frame={x,z,y,angle:yaw,time:clock,hour,rain:Number(rain),day,
      lower:y<.11&&x<1184&&z>10,indoors:y>.62&&y<2.05&&x>1190&&x<1241,active:activeCrossing}
    kit.show(f)
    traffic(f)
    street(f)
    hall(f)
    passage(f)
    lights(f)
    shops.update(f)
    glow(f)
    return people(f)
  }
}
