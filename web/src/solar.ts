import { Color, Vector3, MathUtils } from 'three'

// Artistic equinox-like cycle in the city frame (+X south, -Z east).
// Presentation uses the game's clock, never a browser or a service timetable.
const {smoothstep,lerp,clamp}=MathUtils
const clock=(h:number)=>((h%24)+24)%24
const orbit=(h:number)=>(clock(h)-6.25)*Math.PI/12
const height=Math.cos(25*Math.PI/180)
const south=Math.sin(25*Math.PI/180)
export const nightfall=(hour:number)=>1-smoothstep(Math.sin(orbit(hour))*height,-.20,.24)
const stops=[
 // hour, zenith, horizon, hemisphere, ground bounce, key, fill, sunlight, moonlight
 [0,   0x09152e,0x263853,0x829ee9,0xa7828e,0x9cbffa,1.08,0,.68],
 [4.8, 0x101b38,0x333e61,0x8aa5ec,0xab8490,0x9cbffa,1.09,0,.53],
 [5.6, 0x253d77,0x866582,0x95aff7,0xb699a0,0xb1c9fb,1.2,0,.21],
 [6.2, 0x496eae,0xffac83,0xb2beef,0xf5ad8c,0xff8f49,1.56,0,0],
 [6.8, 0x5e98bf,0xffd095,0xc6d9fa,0xf8b797,0xffab59,1.76,2.53,0],
 [8.6, 0x589ed3,0xcce0ea,0xc2ddff,0xeabfab,0xffe0a3,1.73,3.55,0],
 [12,  0x5096cc,0xb2d7ec,0xcfe5ff,0xf1d6bb,0xfff0db,1.72,4.25,0],
 [14,  0x569ecb,0xb4d5e1,0xc5dcff,0xebc3b6,0xffe8bf,1.65,3.95,0],
 [16.5,0x588ec2,0xecd5b8,0xc6d7fb,0xedb796,0xffc077,1.58,3.51,0],
 [17.7,0x5869ab,0xfda070,0xb4b7eb,0xe69c83,0xff9040,1.49,2.86,0],
 [18.3,0x35488b,0xee7c65,0x9ca7ec,0xd58587,0xff8042,1.42,0,0],
 [18.9,0x1b3063,0x704f72,0x8e9ceb,0xc57c85,0x9dbaf0,1.19,0,.32],
 [19.8,0x0d1b3d,0x374762,0x8da4e9,0xb18185,0xa5c4ff,1.12,0,.63],
 [24,  0x09152e,0x263853,0x829ee9,0xa7828e,0x9cbffa,1.08,0,.68],
].map(([hour,sky,haze,fill,ground,key,energy,sun,moon])=>({
  hour,sky:new Color(sky),haze:new Color(haze),fill:new Color(fill),ground:new Color(ground),
  key:new Color(key),energy,sun,moon,
}))
const cloud=new Color(0x7e95a8),cloudBase=new Color(0xa4b4bf),rainLight=new Color(0xcfdef1)
const rainNight=new Color(0x101930),rainMist=new Color(0x263754)
export class SolarLight {
  hour=0
  night=0
  twilight=0
  wet=0
  dir=new Vector3()
  shadowDir=new Vector3()
  sky=new Color()
  haze=new Color()
  fill=new Color()
  ground=new Color()
  key=new Color()
  energy=0
  direct=0
  private overcast=new Color()

  sample(hour:number,rain:number){
    const h=this.hour=clock(hour),wet=this.wet=clamp(rain,0,1)
    const a=orbit(h),s=Math.sin(a),elev=height*s
    const night=this.night=nightfall(h)
    this.twilight=1-smoothstep(Math.abs(elev),.005,.39)
    this.dir.set(south*s,elev,-Math.cos(a))
    let j=1
    while(h>stops[j].hour)j++
    const l=stops[j-1],r=stops[j]
    const t=smoothstep(h,l.hour,r.hour)
    this.sky.lerpColors(l.sky,r.sky,t).lerp(this.overcast.lerpColors(cloud,rainNight,night),wet*.93)
    this.haze.lerpColors(l.haze,r.haze,t).lerp(this.overcast.lerpColors(cloudBase,rainMist,night),wet*.78)
    this.fill.lerpColors(l.fill,r.fill,t).lerp(rainLight,wet*.34*(1-night))
    this.ground.lerpColors(l.ground,r.ground,t).lerp(this.fill,.35*wet)
    this.key.lerpColors(l.key,r.key,t).lerp(rainLight,.62*wet)
    this.energy=lerp(l.energy,r.energy,t)*(1+wet*(.13-.22*night))
    // Reverse the shadow caster only in the zero-energy interval at the horizon.
    // Keep shallow-angle shadows inside the local light frustum.
    const moon=elev<0
    const daylight=lerp(l.sun,r.sun,t)*smoothstep(elev,0,.095)
    const moonlight=lerp(l.moon,r.moon,t)*smoothstep(-elev,0,.12)
    this.direct=(daylight+moonlight)*(1-.87*wet)
    this.shadowDir.copy(this.dir).multiplyScalar(moon?-1:1)
    this.shadowDir.y=Math.max(.25,this.shadowDir.y)
    this.shadowDir.normalize()
    return this
  }
}
