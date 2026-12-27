import * as T from 'three'
import { Module } from './art'
import { flyoverAt } from './flyoverLayout'
import { local } from './road'
import {
  type LinkKit, beam, mark, pi, sides, centre, iron, bright, concrete, stone, brass,
} from './lantauLinkKit'

const navy='#233744', blue='#3f6076', coal='#2b3540'
const cap=new T.CylinderGeometry(.5,.5,1,10,1,false,-pi/2,pi)
const landTower=7414.6, maStay=7599.3, maTower=8130.9, yiTower=8751.7
const end=8881
const along=(s:number)=>({...mark(s),yaw:flyoverAt(s).yaw})

function decks(k:LinkKit) {
  // The upper carriageway belongs to flyoverLayout. Profile, service decks
  // and edge pieces sample the identical arc-length and road elevation.
  for(let start=7020;start<9650;start+=88){
    const finish=Math.min(9650,start+88),n=Math.ceil((finish-start)/(start>=7334&&finish<8751?7.78:4.38))
    const m=new Module(),near=new Module(),rail=new Module()
    for(let i=0;i<n;i++){
      const s=start+(finish-start)*i/n,t=start+(finish-start)*(i+1)/n
      const double=s>=7302&&s<end, steel=s>7970&&s<yiTower
      const a=flyoverAt(s),b=flyoverAt(t)
      const point=(v:number,y:number,f=false)=>({...local(f?b:a,0,centre+v),y:(f?b:a).y+y})
      const run=(o:Module,c:string,v:number,y:number,w:number,h:number)=>beam(o,c,point(v,y),point(v,y,true),w,h)
      if(i%2===0) {
        const cross=double?-1.38:-1.46
        beam(near,stone,point(-11.94,cross),point(11.94,cross),.41,.711)
      }
      if(double) {
        run(m,steel?coal:stone,0,-5.091,23.33,.591)
        run(rail,'#59646b',0,-4.788,6.294,.092)
        for(const d of sides) {
          run(rail,navy,d*3.318,-2.904,.249,3.755)
          run(rail,coal,d*7.338,-4.775,6.422,.089)
          for(const v of [.846,2.281])run(rail,'#a49382',d*v,-4.627,.124,.136)
          run(rail,bright,d*4.855,-4.717,.101,.033)
          if(i%2===0) {
            beam(rail,'#69594f',point(.438*d,-4.703),point(2.695*d,-4.703),.19,.093)
            beam(rail,'#625b51',point(.438*d,-4.703,true),point(2.695*d,-4.703,true),.19,.093)
          }
        }
      }
      for(const d of sides){
        run(m,steel?blue:stone,d*11.605,-1.21,1.436,1.191)
        run(m,steel?'#46505a':'#9b9d97',d*11.59,double?-4.72:-1.68,1.134,.736)
        if(double){
          const v=11.49*d
          beam(rail,steel?blue:concrete,point(v,i%2?-1.559:-4.632),point(v,i%2?-4.632:-1.559,true),.213,.253)
          beam(rail,stone,point(v,-4.579),point(v,-1.337),.199,.249)
          run(rail,steel?'#a09b8c':'#888986',d*12.126,-3.087,.12,2.557)
          run(m,iron,d*12.201,-3.966,.098,.506)
        }else run(m,stone,d*6.88,-1.633,3.34,1.54)

        // The inner face of the parapet leaves .42 m beyond the road edge.
        run(m,'#77797a',d*11.883,-.296,1.623,.572)
        run(m,concrete,d*12.107,.202,.701,.444)
        run(m,iron,d*12.165,.647,.14,.123)
        run(m,'#a6acac',d*12.165,1.061,.173,.147)
        run(near,'#e5e2d6',d*12.124,1.128,.129,.053)
        run(near,stone,d*11.899,.831,.106,.101)
        if(n<14) {
          const center=mark((s+t)/2,d*12.164,.764)
          near.box(iron,center.x,center.y,center.z,.137,.838,.168,0,a.yaw)
        }
        const pole=point(d*12.164,.763)
        near.box(iron,pole.x,pole.y,pole.z,.137,.838,.168,0,a.yaw)
        near.box(stone,pole.x,pole.y-.302,pole.z,.281,.126,.298,0,a.yaw)
        if(i%3===0){
          const cat=point(12.048*d,.91)
          near.box(brass,cat.x,cat.y,cat.z,.146,.117,.159,0,a.yaw)
          near.box(k.lamps,cat.x,cat.y+.021,cat.z,.155,.061,.169,0,a.yaw)
        }
      }
    }
    k.place(m,'deck '+start,670)
    k.place(near,'parapet '+start,185)
    if(rail.batches.size)k.place(rail,'lower rails '+start,279)
  }
}

function piers(k:LinkKit) {
  const m=new Module()
  function pier(s:number,double:boolean) {
    const a=flyoverAt(s),top=a.y-(double?5.37:2.4)
    for(const d of sides) {
      const p=local(a,0,centre+6.18*d)
      m.box(stone,p.x,-2.88,p.z,7.871,4.982,8.78,0,a.yaw)
      m.box('#adb0a6',p.x,(top-2.37)/2,p.z,3.611,top+2.37,4.488,0,a.yaw)
      m.box(concrete,p.x,top-1.266,p.z,4.266,1.919,6.171,0,a.yaw)
      for(const r of sides){
        const q=local(a,1.822*r,centre+6.18*d)
        m.box(stone,q.x,(top-2.662)/2,q.z,.082,top-1.556,.485,0,a.yaw)
      }
    }
    const c=mark(s)
    m.box('#b3b6aa',c.x,top-.768,c.z,4.551,1.47,22.33,0,a.yaw)
    m.box(iron,c.x,top-.069,c.z,4.084,.199,20.06,0,a.yaw)
  }
  for(let s=7028;s<7302;s+=32.14)pier(s,false)
  for(const s of [7302.4,7340,7376.8,7635.6,7672.6,7710.3,7748,7785.7,7823.4,7861.1,7898.8,7927.2,7961.6])pier(s,true)
  for(let j=1;j<=4;j++)pier(yiTower+(end-yiTower)*j/4,true)
  for(let s=8904;s<9650;s+=29.9)pier(s,false)
  k.place(m,'viaduct piers')
}

// Chamfered legs, access platforms and the two different tower-head profiles.
function tower(k:LinkKit,s:number,stay:boolean) {
  const m=new Module(),offset=stay?13.81:14.156,top=stay?32.501:57.7
  const width=stay?3.169:3.976, depth=stay?4.442:5.383
  const beams=stay?[17.21]:[13.883,32.48,51.97]
  const label=(stay?'Kap Shui Mun':'Tsing Ma')+' tower '+s
  const front=new Module()
  for(const y of [...beams,-8.69]){
    const w=stay?2.875:3.656,h=y<0?4.887:stay?2.827:3.925
    for(const d of sides){
      // At the widest yaw the bottom Tsing Ma brace can also pass
      // between the camera and the upper deck. Split it at mid-span.
      const t=!stay&&d>0&&y===beams[0]?front:m
      const half=offset-2.087/2,lip=offset-2.33/2
      t.box('#b6b4a8',0,y,d*half/2,w,h,half)
      t.box('#d0cabc',0,y+h/2,d*lip/2,w+.114,.152,lip)
      t.box('#777e79',0,y-h/2,d*lip/2,w-.131,.188,lip)
      t.box(concrete,0,y-h*.521,d*(offset-width/2-.357),w-.061,1.791,2.193,pi/4*d)
      if(y>0){
        t.box(bright,0,y,d*8.481,w+.044,h,.101)
        t.box(k.lamps,0,y-h/2-.149,d*5.52,.627,.063,.356)
      }
    }
  }
  for(const z of sides.map(d=>d*offset)){
    const m=z>0?front:new Module()
    m.box(stone,0,-33.964,z,12.413,6.623,10.692)
    m.box(concrete,0,-29.469,z,9.227,3.813,8.671)
    m.box('#adafa3',0,(top-29.53)/2,z,depth,top+29.53,width-.702)
    m.box('#d4cfbc',0,(top-29.53)/2,z,depth-.757,top+29.53,width)
    for(const d of sides){
      for(const r of sides){
        m.box('#c2bdac',d*(depth-.369)/2,(top-29.53)/2,z+r*(width-.351)/2,.536,top+29.53,.53,0,pi/4)
      }
      m.box('#b5b2a8',d*depth*.5,top*.5,z,.047,top-.117,.218)
      m.box('#a6a8a0',0,(top-29.53)/2,z+d*width*.5,.216,top+29.53,.058)
      for(let y=-24;y<top-1;y+=4.278)m.box('#a8a9a1',0,y,z+d*width*.5,depth-.762,.036,.051)
    }
    m.box(bright,0,top-.311,z,depth+.068,.446,width+.066)
    if(stay){
      m.box(iron,0,top+.046,z,depth-.224,.135,width-.072)
      for(const d of sides){
        m.box(stone,0,top+.512,z+d*1.266,3.811,.086,.086)
        for(const x of [-1.812,0,1.812])m.box(iron,x,top+.24,z+d*1.266,.068,.544,.068)
      }
    }else{
      m.box('#696d68',0,top+.39,z,depth+.611,.88,width+.221)
      m.add(cap,blue,0,top+.79,z,6.043,3.916,4.686,-pi/2)
      for(const d of sides)m.box(iron,0,top+1.261,z+1.927*d,4.647,.196,.133)
      m.box(k.lamps,0,top+.133,z,5.768,.112,4.219)
    }
    m.pipe(iron,0,top+(stay?.817:3.163),z,.114,1.298)
    m.pipe(k.red,0,top+(stay?1.493:3.874),z,.313,.396)
    const leg=k.place(m,label+' leg '+Math.sign(z),850,along(s))
    const origin=mark(s,z)
    // Treat each shaft separately. Only remove the one between the
    // exterior camera and the moving coach. The opposite shaft, transverse
    // head beams, stay fans and interior views keep their full silhouettes.
    k.animate(({p,yaw,follow})=>{
      if(!follow||!leg.visible)return
      const dx=origin.x-p.x,dz=origin.z-p.z
      const u=Math.cos(yaw),v=Math.sin(yaw)
      const depth=dx*v+dz*u,lateral=dx*u-dz*v
      if(depth>0&&depth<38&&Math.abs(lateral)<14.5)leg.visible=false
    })
  }
  k.place(m,label,850,along(s))
}

function cableStayed(k:LinkKit) {
  // 22 strands per fan × two sides × two towers × two legs = 176.
  for(const s of [landTower,maStay]){
    tower(k,s,true)
    const m=new Module()
    for(const d of sides)for(const side of sides){
      const main=(s===landTower)===(d===1)
      for(let i=0;i<22;i++){
        const f=i/21,span=12.83+f*(main?73.646:57.047)
        const foot=mark(s+d*span,side*12.676,.648)
        const head=mark(s+d*2.079,side*13.81,20.531+11.036*f)
        beam(m,'#334454',foot,head,.154)
        const base={
          x:foot.x+(head.x-foot.x)*.056,y:foot.y+(head.y-foot.y)*.056,z:foot.z+(head.z-foot.z)*.056,
        }
        beam(m,'#3b4250',foot,base,.271,.271,true)
        const yaw=flyoverAt(s+d*span).yaw
        m.box(blue,foot.x,foot.y-.615,foot.z,1.014,1.451,.763,0,yaw)
        m.box('#91a8a7',foot.x,foot.y+.027,foot.z,1.077,.123,.814,0,yaw)
        m.box(stone,foot.x,foot.y-.968,foot.z,1.693,.472,1.461,0,yaw)
      }
    }
    k.place(m,'Kap Shui Mun · stay fans '+s)
  }
}

function anchorage(k:LinkKit,s:number,d:number) {
  const m=new Module()
  for(const z of [-15.628,15.628]){
    m.box(stone,0,-16.877,z,34.133,24.861,11.721)
    m.box(concrete,0,-4.724,z,29.273,4.891,9.218)
    m.box('#a9aa9e',d*1.331,-1.771,z,22.612,5.024,6.578,0,0,d*.159)
    m.box(iron,d*10.803,.111,z,2.037,5.046,4.681,0,0,d*.178)
    m.box('#d9cfba',d*1.331,.719,z,22.22,.416,6.943,0,0,d*.159)
  }
  k.place(m,'Tsing Ma · gravity anchorage '+s,690,along(s))
}

function suspension(k:LinkKit) {
  tower(k,maTower,false)
  tower(k,yiTower,false)
  anchorage(k,7959,1)
  anchorage(k,8871,-1)
  // Parabolic main span. The western suspended side span has hangers.
  // Tsing Yi is carried by four short piers below the descending main cable.
  const spans=[
    {a:7970,b:maTower,low:1.418,high:59.142,sag:2.463,n:20,hangers:true},
    {a:maTower,b:yiTower,low:59.142,high:59.142,sag:54.567,n:76,hangers:true},
    {a:yiTower,b:8860,low:59.142,high:1.296,sag:0,n:14,hangers:false},
  ]
  for(const {a,b,low,high,sag,n,hangers} of spans){
    const m=new Module()
    for(const d of sides) {
      const cable=(t:number,rise=0)=>{
        const offset=t*(1-t)*4
        return mark(a+(b-a)*t,d*(14.156-.884*offset),low+(high-low)*t-sag*offset+rise)
      }
      for(let i=0;i<n;i++){
        const t=i/n,f=(i+1)/n
        beam(m,navy,cable(t),cable(f),.536,.536,true)
        beam(m,blue,cable(t,.751),cable(f,.751),.057)
        const q=cable(t)
        m.pipe(iron,q.x,q.y+.427,q.z,.071,.584)
        if(!hangers || i===0)continue
        beam(m,stone,cable(t-.324/(b-a)),cable(t+.324/(b-a)),.718,.718,true)
        const s=a+(b-a)*t
        const bottom=mark(s,12.824*d,.628)
        const yaw=flyoverAt(s).yaw
        for(const r of sides){
          const u=.163*r
          const anchor={...local({...bottom,yaw},u,0),y:bottom.y}
          const upper={...local({...q,yaw},u,0),y:q.y}
          beam(m,'#465663',anchor,upper,.132)
          beam(m,iron,anchor,{...anchor,y:bottom.y+.981},.169)
        }
        m.box('#6b777d',bottom.x,bottom.y-.49,bottom.z,1.733,1.539,1.026,0,yaw)
        m.box('#a7b0ad',bottom.x,bottom.y+.288,bottom.z,1.807,.136,1.102,0,yaw)
        if(i%2===0)m.box(k.lamps,bottom.x,bottom.y+.326,bottom.z,.732,.127,1.139,0,yaw)
        m.box(stone,bottom.x,bottom.y-1.124,bottom.z,2.027,.543,1.886,0,yaw)
      }
    }
    k.place(m,'Tsing Ma · suspension '+a)
  }
}

export function bridges(k:LinkKit) {
  decks(k)
  piers(k)
  cableStayed(k)
  suspension(k)
}
