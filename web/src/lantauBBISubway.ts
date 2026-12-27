import * as T from 'three'
import { Module, paint, print } from './art'
import { bbiAxis, bbiEast, bbiFloor, bbiLength, bbiLifts, bbiRamps, bbiRelative, bbiSubway,
  bbiWest } from './lantauBBILayout'
import { bar, cream, darkTeal, face, glaze, gold, half, ink, iron, navy,
  pearlLight, pi, plate, rail, red, shell, sides, silver, steel, sun, teal, tube,
  type BbiCamera, type BbiKit } from './lantauBBIKit'
import { clamp } from './road'

const floor=bbiSubway,walk='#978f83',grout='#676d71',band='#265d62'
const glass='#548390',lip='#d0d3bf'
const litWall=new T.MeshLambertMaterial({color:'#c5c9bb',emissive:'#60594d'})
const floorGlow=new T.MeshLambertMaterial({color:walk,emissive:'#50443a'})
const paintedBand=new T.MeshLambertMaterial({color:'#398078',emissive:'#164547'})

function arrow(left:boolean,cn:string,en:string,accent:string){
  return print(paint(546,122,c=>{
    c.fillStyle='#10283a';c.fillRect(0,0,546,122)
    c.fillStyle=accent;c.fillRect(left?0:434,0,112,122)
    const a=left?56:490,s=left?-1:1
    c.fillStyle='#ffefbd'
    c.fillRect(a-33,52,66,15)
    c.beginPath();c.moveTo(a+s*39,59)
    c.lineTo(a-s*2,22);c.lineTo(a-s*2,97);c.fill()
    c.textBaseline='middle';c.textAlign='center'
    c.font='bold 53px sans-serif';c.fillText(cn,left?329:217,40,395)
    c.font='bold 32px sans-serif';c.fillText(en,left?329:217,94,396)
  }))
}

function gallery(k:BbiKit){
  const q=bbiAxis,l=bbiLength,mid=l*.5,w=4.86
  const m=new Module(),floorKit=new Module()
  m.box(floorGlow,mid,floor-.203,0,l+.422,.39,w)
  k.sheet(m,'walk',mid,floor,0,l+.42,w,3.528)
  for(const s of sides){
    m.box(grout,mid,floor+.008,2.157*s,l+.423,.024,.143)
    m.box(lip,mid,floor+.018,2.117*s,l+.423,.019,.027)
    m.box(iron,mid,floor+.038,2.36*s,l+.44,.133,.118)
    for(let j=0;j<137;j++)floorKit.box(steel,.12+.384*j,floor+.024,2.183*s,.031,.019,.126)
  }
  // Low tactile guides join the two lift lobbies. A free central strip
  // remains available in both directions of travel.
  for(let i=-1;i<=1;i++)floorKit.box('#d2aa4b',mid,floor+.018,-1.149+i*.096,l,.033,.058)
  for(const x of [.417,mid,l-.417]){
    floorKit.box('#bd953e',x,floor+.021,-1.147,.586,.032,.537)
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)
      floorKit.box(sun,x+.104*i,floor+.048,-1.147+.095*j,.054,.029,.047)
  }
  k.place(m,q,'pedestrian subway slab','subway','keep')
  k.place(floorKit,q,'grated drain and tactile guides','subway','keep')

  const n=10,step=(l-4.92)/n
  for(const s of sides){
    const wall=new Module()
    const z=2.411*s,yaw=s<0?0:pi
    const width=l-4.92
    wall.box(litWall,mid,floor+1.956,z,width,4.024,.221)
    k.sheet(wall,'wall',mid,floor+1.946,z-.119*s,width,3.863,1.62,false,yaw)
    wall.box(band,mid,floor+.169,z-.139*s,width,.317,.052)
    wall.box(paintedBand,mid,floor+1.162,z-.134*s,width,.146,.043)
    wall.box('#538f84',mid,floor+1.293,z-.144*s,width,.054,.033)
    wall.box(iron,mid,floor+3.397,z-.238*s,width,.34,.479)
    wall.box(steel,mid,floor+3.321,z-.497*s,width,.074,.095)
    for(let i=0;i<=n;i++){
      const u=2.46+step*i
      wall.box('#818c88',u,floor+1.673,z-.142*s,.131,3.339,.139)
      wall.box(iron,u-.052,floor+1.785,z-.226*s,.023,3.115,.037)
      if(i===n)continue
      const x=u+step*.5
      wall.box(grout,x,floor+3.071,z-.306*s,step-.83,.241,.435)
      wall.box(tube,x,floor+3.036,z-.549*s,step-1.41,.104,.079)
      wall.box(pearlLight,x,floor+2.937,z-.343*s,step-1.18,.055,.266)
      if(i===3||i===6){
        wall.box(iron,u+.259,floor+.742,z-.201*s,.385,.867,.234)
        wall.box(red,u+.275,floor+.778,z-.344*s,.351,.829,.086)
        wall.box(cream,u+.274,floor+.98,z-.408*s,.163,.061,.042)
      }
    }
    for(const f of [1.018,6.976]){
      const x=2.46+step*(f+.979)
      k.sheet(wall,'mosaic',x,floor+2.046,z-.153*s,step*1.881,1.246,2.117,false,yaw)
      for(const d of sides)wall.box('#7da5a0',x,floor+2.046+d*.632,z-.174*s,step*1.914,.059,.062)
    }
    // A removable section in front of the camera, independent of the
    // opposite tiled face, preserves the lit tunnel width at low zoom.
    k.place(wall,q,s<0?'subway rear glazed tile':'subway near glazed tile','subway',s<0?'solid':'stair')
  }
  const cues=new Module(),ceiling=new Module()
  const left=arrow(true,'往市區','Kowloon / Hong Kong',teal)
  const right=arrow(false,'往機場 · 大嶼山','Airport / Lantau',glaze)
  for(const x of [mid-1.738,mid+1.738]){
    face(cues,x<mid?left:right,x,floor+2.078,-2.191,3.348,.773)
  }
  for(const [x,s] of [[5.24,-1],[l-5.24,1]]){
    face(cues,s===-1?left:right,x,floor+2.044,-2.184,3.378,.789)
    for(const dx of sides)cues.box(steel,x+dx*1.173,floor+2.694,-2.175,.047,.546,.04)
  }
  for(let j=0;j<5;j++){
    const x=(j+.5)*l/5
    const sign=j%2===0?darkTeal:glaze
    cues.box(sign,x,floor+.696,-2.249,1.063,.433,.119)
    for(const s of sides){
      const v=x+.449*s
      cues.box(lip,v,floor+.684,-2.173,.076,.219,.037,0,0,-s*.69)
      cues.box(lip,v-.084*s,floor+.593,-2.17,.172,.078,.037)
    }
  }
  ceiling.box('#5f6d70',mid,floor+3.641,-2.339,l-4.217,.168,1.795)
  ceiling.box(litWall,mid,floor+3.629,-2.199,l-4.246,.163,1.013)
  for(let i=0;i<=n;i++){
    const u=2.46+step*i
    ceiling.box(steel,u,floor+3.583,-1.993,.113,.139,1.477)
  }
  k.place(cues,q,'subway overhead routing','subway')
  k.place(ceiling,q,'exposed soffit','subway','solid')
}

function stairs(k:BbiKit,i:number){
  const q=i?bbiWest:bbiEast,s=i?1:-1
  const [a,b]=bbiRamps[i]
  const {u:x,v:z}=bbiRelative(a,q),end=bbiRelative(b,q).u
  const n=24,run=(end-x)/n,rise=(a.y-b.y)/n
  const treads=new Module(),landing=new Module()
  for(let j=0;j<n;j++){
    const u=x+run*(j+.5),y=a.y-(j+.701)*rise
    treads.box(j%2?'#a89e8d':'#b0a893',u,y-.121,z,Math.abs(run)+.012,.248,2.853)
    treads.box(grout,u+.34*run,y+.014,z,.086,.026,2.849)
    if(j===0||j===n-1||j===11||j===12)
      treads.box(gold,u,y+.023,z,.116,.033,2.776)
  }
  const lift=bbiRelative(bbiLifts[i][0],q).u
  const length=Math.abs(lift-end)+1.256,mid=end+s*length*.5
  landing.box(floorGlow,mid,floor-.15,z,length+.028,.282,3.387)
  k.sheet(landing,'walk',mid,floor-.002,z,length+.016,3.404,3.528)
  // The local axis of each stair is skew to the long corridor. Fit a
  // mitred corner from the cut-out to the rear tiled wall.
  const join=new Module()
  const u=i?bbiLength-2.46:2.46
  const target=bbiRelative({
    x:bbiAxis.x+Math.cos(bbiAxis.yaw)*u-Math.sin(bbiAxis.yaw)*2.411,
    z:bbiAxis.z-Math.sin(bbiAxis.yaw)*u-Math.cos(bbiAxis.yaw)*2.411,
  },q)
  const start=end-.184*s
  const z0=z+1.418
  bar(join,litWall,[start,floor+1.84,z0],[target.u,floor+1.84,target.v],.229,3.733)
  bar(join,teal,[start,floor+1.111,z0],[target.u,floor+1.111,target.v],.303,.168)
  bar(join,steel,[start,floor+3.614,z0],[target.u,floor+3.614,target.v],.433,.186)
  k.place(join,q,'tiled return '+i,'subway')
  const entry=new Module()
  entry.box(floorGlow,x-.788*s,bbiFloor-.129,z,1.647,.216,3.274)
  k.sheet(entry,'sand brick',x-.788*s,bbiFloor,z,1.645,3.272)
  for(let i=-2;i<=2;i++)entry.box(gold,x-.411*s,bbiFloor+.015,z+i*.428,.573,.025,.277)
  k.place(entry,q,'daylight landing '+i,'subway','keep')
  for(const side of sides){
    const v=z+side*1.417
    for(let j=0;j<4;j++){
      const m=new Module()
      const lo=x+6*run*j,hi=lo+6*run,u=(lo+hi)*.5
      const y0=a.y-6*rise*j,y1=y0-6*rise
      const base=y1-.197,h=bbiFloor+.824-base
      m.box(litWall,u,base+h*.5,v,6*Math.abs(run)+.016,h,.162)
      k.sheet(m,'wall',u,base+h*.5,v-side*.087,6*Math.abs(run),h,1.677,false,side<0?0:pi)
      m.box(teal,u,bbiFloor+.863,v,6*Math.abs(run)+.016,.147,.202)
      const railZ=v-.169*side
      bar(m,steel,[lo,y0+.869,railZ],[hi,y1+.869,railZ],.076,.076,true)
      bar(m,navy,[lo,y0+.197,v-side*.107],[hi,y1+.197,v-side*.107],.064,.193)
      m.box(iron,u,(y0+y1)*.5+.653,railZ,.055,.454,.062)
      m.box(steel,u,(y0+y1)*.5+.436,v-side*.138,.062,.056,.149)
      k.place(m,q,'stair wall '+i+' / '+side+' / '+j,'joint',side>0?'stair':'solid')
    }
  }
  for(const d of sides){
    const m=new Module()
    const v=z+1.766*d
    const sideA=d<0
    const w=sideA?length:2.797
    const u=sideA?mid:lift-s*.126
    m.box(litWall,u,floor+1.842,v,w,3.721,.165)
    k.sheet(m,'wall',u,floor+1.882,v-d*.091,w,3.748,1.627,false,d<0?0:pi)
    m.box(paintedBand,u,floor+1.069,v-d*.114,w,.152,.087)
    m.box(ink,u,floor+.148,v-d*.093,w,.256,.112)
    m.box(steel,u,floor+3.187,v-d*.203,w,.226,.42)
    m.box(tube,u,floor+3.067,v-d*.203,w*.717,.046,.157)
    if(sideA)face(m,plate('升降機','Lift',navy),mid,floor+2.267,v-d*.194,1.663,.682,d<0?0:pi)
    k.place(m,q,'underground lift approach '+i+' / '+d,'subway')
  }
  k.place(treads,q,'subway steps '+i,'joint','keep')
  k.place(landing,q,'foot of stairs '+i,'subway','keep')
}

function lift(k:BbiKit,index:number){
  const [top]=bbiLifts[index]
  const base=index?bbiWest:bbiEast
  const level=plate('升降機','Lift',teal)
  const cases=[bbiFloor,bbiSubway].map((y,i)=>{
    const q={...top,yaw:base.yaw+(i?(index?-half:half):0)}
    const layer=i?'subway':'surface'
    const cabinet=new Module(),rear=new Module(),header=new Module()
    cabinet.box('#9ba19e',0,y-.102,0,2.327,.213,2.349)
    cabinet.box('#515e66',0,y+.025,1.076,1.534,.045,.271)
    for(const u of [-.66,-.34,0,.34,.66])
      cabinet.box(gold,u,y+.016,.803,.259,.024,.141)
    for(const s of sides){
      // Keep the far panel and its handrail even when a close camera
      // has to remove the opposite side of the same cabin.
      const side=new Module()
      side.box('#729a9d',s*1.113,y+1.68,0,.127,3.379,2.329)
      side.box(steel,s*1.11,y+1.676,1.114,.246,3.443,.199)
      side.box(iron,s*.897,y+1.203,1.074,.266,2.407,.138)
      for(const h of [.34,1.37,2.128,3.173]){
        side.box(silver,s*1.171,y+h,0,.105,.078,2.33)
        side.box(iron,s*1.064,y+h,0,.058,.075,2.335)
      }
      side.box(shell,s*.946,y+1.306,1.203,.107,2.581,.112)
      side.box(steel,s*.94,y+.918,0,.078,.078,1.834)
      side.box(tube,s*.972,y+2.399,0,.079,.089,1.785)
      for(const d of sides)side.box(rail,s*.997,y+.918,d*.803,.132,.056,.064)
      side.box(ink,s*1.011,y+1.181,1.208,.174,.52,.051)
      side.box(pearlLight,s*1.011,y+1.26,1.244,.086,.111,.037)
      if(i)face(side,level,s*.974,y+1.928,0,1.342,.49,-s*half)
      k.place(side,q,'lift return '+index+'/'+i+'/'+s,layer)
    }
    rear.box('#627879',0,y+1.677,-1.153,2.23,3.436,.194)
    rear.box('#81a6a5',0,y+1.752,-1.044,1.997,2.641,.064)
    rear.box(steel,0,y+1.412,-.987,1.959,.057,.065)
    rear.box(tube,0,y+2.408,-.968,1.761,.091,.092)
    rear.box(steel,0,y+.918,-.941,1.908,.078,.078)
    face(rear,level,0,y+1.937,-.958,1.267,.443)
    header.box(iron,0,y+2.932,1.101,2.271,.958,.239)
    header.box(silver,0,y+3.442,0,2.485,.179,2.481)
    header.box(teal,0,y+3.57,0,2.354,.167,2.366)
    header.box(tube,0,y+2.428,1.28,1.672,.071,.133)
    face(header,level,0,y+2.929,1.262,1.848,.622)
    k.place(cabinet,q,'lift sill '+index+'/'+i,layer,'keep')
    k.place(rear,q,'lift cabin '+index+'/'+i,layer)
    k.place(header,q,'lift head '+index+'/'+i,layer)
    const doors=sides.map(s=>{
      const leaf=new Module()
      leaf.box('#8c9e9f',0,y+1.202,0,.767,2.397,.088)
      leaf.box(glass,0,y+1.491,.072,.632,1.419,.069)
      leaf.box(rail,s*.347,y+1.199,.071,.044,2.359,.044)
      leaf.box('#233e49',0,y+.407,.064,.706,.067,.057)
      leaf.box(gold,0,y+.973,.117,.719,.064,.069)
      const p={...q}
      const g=leaf.finish(i?k.subway:k.surface,'BBI · sliding lift door',p.x,p.z,p.yaw)
      return g
    })
    return {doors,q,y}
  })
  const m=new Module()
  m.box(steel,0,-.163,0,2.184,.313,2.172)
  m.box('#babaaf',0,-.013,0,2.081,.039,2.114)
  m.box(gold,0,.018,.94,2.055,.026,.132)
  const platform=m.finish(k.joint,'BBI · lift car',top.x,top.z,base.yaw)
  const rear=plate('升降機','Lift',navy)
  // The two visible sides of the moving car stay fixed in world space.
  // Cut only the near side as the camera turns down the shaft.
  const panels=Array.from({length:4},(_,i)=>{
    const m=new Module()
    m.box('#54747c',0,1.282,-1.041,2.079,2.545,.063)
    m.box('#779598',0,1.399,-.977,1.875,1.803,.093)
    m.box(rail,0,.27,-.965,2.022,.514,.107)
    m.box(tube,0,2.446,-.923,1.746,.091,.093)
    m.box(silver,0,2.528,-.959,2.134,.105,.234)
    m.box(steel,0,.937,-.849,1.923,.063,.074)
    for(const s of sides){
      m.box(rail,s*.997,1.25,-.969,.101,2.509,.132)
      m.box(steel,s*.849,.917,-.882,.064,.078,.173)
    }
    if(i%2===0){
      face(m,rear,0,2.031,-.878,1.136,.37)
      m.box(ink,.754,1.482,-.904,.143,.518,.093)
      for(const s of sides)m.box(s>0?tube:pearlLight,.754,1.483+s*.134,-.851,.079,.094,.029)
    }
    return m.finish(platform,'BBI · moving lift wall',0,0,i*half)
  })
  const shafts=new Module()
  for(const d of sides){
    shafts.box(iron,d*1.246,floor*.5-.093,-1.15,.113,5.119,.121)
    shafts.box(steel,d*1.246,floor*.5-.136,-1.003,.071,5.061,.198)
    for(let j=0;j<6;j++)shafts.box('#839e9e',d*1.244,floor+j*.836,-1.077,.218,.113,.276)
  }
  k.place(shafts,{...top,yaw:base.yaw},'lift guides '+index,'subway')
  return (p:BbiCamera,yaw:number)=>{
    const r=Math.hypot(p.x-top.x,p.z-top.z),y=p.y??bbiFloor
    platform.visible=r<.55&&y<bbiFloor-.02&&y>bbiSubway+.02
    if(platform.visible){
      platform.position.y=y
      for(const panel of panels)panel.visible=Math.cos(yaw-base.yaw-panel.rotation.y)>.09
    }
    for(const {doors,q,y:floorY} of cases){
      const t=clamp((5.769-r)*.821)*clamp((1.418-Math.abs(y-floorY))*1.012)
      const spread=.381+.765*t
      const c=Math.cos(q.yaw),s=Math.sin(q.yaw)
      for(const [i,g] of doors.entries()){
        const u=spread*sides[i]
        g.position.set(q.x+c*u+s*1.057,0,q.z-s*u+c*1.057)
        // The underground camera can orbit behind the shaft along the spur.
        // Cut its doors together with the near wall in that view.
        g.visible=t<.997&&!platform.visible&&(floorY!==bbiSubway||Math.cos(yaw-q.yaw)>=0)
      }
    }
  }
}

export function bbiPassage(k:BbiKit){
  gallery(k)
  const elevators=[0,1].map(i=>{
    stairs(k,i)
    return lift(k,i)
  })
  return (p:BbiCamera,yaw:number)=>{for(const update of elevators)update(p,yaw)}
}
