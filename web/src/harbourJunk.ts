import * as T from 'three'
import { Pieces } from './starVesselGeometry'

// A scenic junk, +X towards the bow. Hull stations describe the upswept
// stern, pinched bow and the breadth of each strake at the gunwale.
const stations=[
  [-12.7,1.82,4.12],[-11.1,2.68,3.59],[-8.7,3.26,2.94],[-5,3.37,2.44],
  [0,3.32,2.23],[5,3.01,2.35],[8,2.48,2.6],[10.8,1.52,2.99],[13,.12,3.58],
]
const both=[-1,1],wood=0x753920,dark=0x311e21,trim=0xd59852,rope=0x351f20
const pi=Math.PI

function hull(body:Pieces,lamps:Pieces){
  const at=([x,w,h]:number[],v:number,s:number)=>
    [x*(.92+.08*v),-.8+(h+.8)*v,w*(.68+.32*Math.sqrt(v))*s]
  const tones=[0x201e23,0x993921,0x50251e,0x40242a,0x6a3424,0x4c251f,0x67301e,0x261c1d]
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    body.quad(wood,at(a,1,1),at(b,1,1),at(b,1,-1),at(a,1,-1))
    for(const s of both){
      tones.forEach((t,k)=>{
        const v=k/tones.length,u=(k+1)/tones.length
        body.quad(t,at(a,v,s),at(b,v,s),at(b,u,s),at(a,u,s))
      })
      const [x,y,z]=at(a,1,s),[u,v,w]=at(b,1,s)
      for(const h of [0,.8])body.rod(h?trim:dark,h?.11:.23,x,y+h,z,u,v+h,w)
      const n=Math.ceil(u-x)
      for(let j=0;j<n;j++){
        const r=j/n,ax=x+(u-x)*r,ay=y+(v-y)*r,az=z+(w-z)*r
        body.rod(wood,.092,ax,ay,az,ax,ay+.81,az)
        if(i<7&&j===0)body.ring(0x191721,ax,ay-.57,az,.94)
      }
    }
  }
  for(const row of [stations[0],stations.at(-1)!])
    body.quad(wood,at(row,0,-1),at(row,0,1),at(row,1,1),at(row,1,-1))
  body.box(wood,-2.9,3.21,0,14.29,2.14,4.76)
  body.box(0x332326,-2.89,4.47,0,15.05,.35,5.86)
  body.box(trim,-2.93,4.24,0,15.02,.12,5.87)
  for(const s of both){
    for(let j=0;j<12;j++){
      const x=-9.37+j*1.15
      body.box(dark,x,3.59,2.4*s,1.03,1.01,.11)
      lamps.box(j%4===0?0xc2692f:0xffca61,x,3.56,2.47*s,.88,.78,.03)
      body.box(wood,x,3.58,2.51*s,.07,.91,.076)
      body.box(wood,x,3.8,2.51*s,.93,.072,.076)
      if(j%2===0){
        body.rod(rope,.053,x,4.31,2.84*s,x,4,2.84*s)
        lamps.box(0xff5822,x,3.84,2.84*s,.32,.41,.32)
      }
    }
    for(let j=0;j<=10;j++)body.box(wood,-9.6+1.34*j,5.03,s*2.52,.105,.84,.105)
    body.box(trim,-2.86,5.42,2.52*s,13.71,.12,.13)
    body.rod(dark,.098,-10.19,5.3,2.4*s,-12.54,5.5,1.8*s)
    body.rod(wood,.154,-12.54,5.5,1.8*s,-12.54,4.12,1.8*s)
    body.rod(rope,.049,12.82,4.32,0,8.66,15.74,s*.19)
  }
  body.rod(wood,.19,10.1,3.1,0,14.63,4.27,0)
}

// Bamboo battens fan out towards the trailing edge. Each individual panel
// has camber across its width and a scallop between battens, so it reads
// from both sides and from the upper deck without an alpha cutout.
function rig(body:Pieces,cloth:Pieces,lamps:Pieces,x:number,base:number,width:number,height:number,n:number){
  const mast=base+.78*height
  body.rod(wood,.235,x,2.45,0,x,mast+.75,0)
  lamps.box(0xffdb80,x,mast+.79,0,.137,.163,.136)
  const tone=[0xb52319,0xd52a1d,0xe9351a,0xff4b21,0xfb371d,0xe12a18,0xb6221b]
  const at=(t:number,r:number)=>{
    const flank=.91+.18*Math.sin(pi*t)-.29*t*t
    const u=(.19-r)*width*flank
    const h=t*.73+(t*.21+.058)*r
    const billow=.12*width*Math.sin(pi*r)*(.86+.14*Math.sin(pi*t))
    return new T.Vector3(x+u-height*.055*t,base+h*height,.19+billow-.23*u)
  }
  for(let j=0;j<=n;j++){
    for(let k=0;k<7;k++){
      const a=at(j/n,k/7),b=at(j/n,(k+1)/7)
      body.rod(rope,j===n||j===0?.147:.083,a.x,a.y,a.z,b.x,b.y,b.z)
      if(j===n)continue
      const c=at((j+1)/n,(k+1)/7),d=at((j+1)/n,k/7)
      const mid=(p:T.Vector3,q:T.Vector3)=>p.clone().lerp(q,.5).add(new T.Vector3(0,0,.14))
      const left=mid(a,d),right=mid(b,c)
      cloth.quad(tone[k],a.toArray(),b.toArray(),right.toArray(),left.toArray())
      cloth.quad(tone[k],left.toArray(),right.toArray(),c.toArray(),d.toArray())
      if(!k||k===6){
        const near=k?b:a,far=k?c:d
        body.rod(wood,.085,near.x,near.y,near.z,far.x,far.y,far.z)
      }
    }
    if(!(j%2)){
      const p=at(j/n,1)
      body.rod(rope,.043,p.x,p.y,p.z,x-width*.8,base-.49,.83)
    }
  }
  const head=at(1,.12)
  body.rod(rope,.053,x,mast+.68,0,head.x,head.y,head.z)
  for(const side of both)body.rod(rope,.059,x,mast,0,x-2.4,3.3,side*2.27)
}

export function harbourJunk(root:T.Group){
  const ship=new T.Group()
  ship.name='Harbour · red sails'
  root.add(ship)
  const body=new Pieces(),cloth=new Pieces(),lamps=new Pieces()
  hull(body,lamps)
  rig(body,cloth,lamps,-7.26,6.11,6.18,10.3,7)
  rig(body,cloth,lamps,2.6,5.84,10.06,17.16,10)
  rig(body,cloth,lamps,9.61,5.17,6.88,11.42,7)
  const timber=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const silk=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const lit=new T.MeshBasicMaterial({vertexColors:true})
  body.finish(ship,'Timber, gunwales and running rigging',timber)
  cloth.finish(ship,'Three battened sails',silk)
  lamps.finish(ship,'Lanterns and cabin lights',lit)
  return {ship,light(dusk:number){
    silk.color.setRGB(1.16-.26*dusk,.88-.39*dusk,.69-.34*dusk)
    lit.color.setScalar(.34+1.72*dusk)
    timber.emissive.setRGB(.044*dusk,.011*dusk,.004*dusk)
  }}
}
