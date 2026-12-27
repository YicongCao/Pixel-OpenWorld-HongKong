import * as T from 'three'
import { actor } from './actor'
import { Module, label, paint, print, seeded, type Art } from './art'
import { boutique, materials, gold, ink, ivory, light, type Finishes, type Face } from './elementsShops'
import { elementsLift, elementsOne, elementsTwo } from './westWalkLayout.ts'
import { clamp, gap, local, type Point } from './road.ts'
import type { Game } from './journey'

// Work in the mall axes. 0,0 is the public South Carpark lift, not the
// transfer lift at Kowloon Station C. No walkable crossovers in the atria.
const axis=-.48, base=elementsLift[0], high=elementsLift[1].y-base.y
const pi=Math.PI,sides=[-1,1],steel='#aba296'
const angle=(a:Point,b:Point)=>Math.atan2(a.z-b.z,b.x-a.x)
function inside(p:Point){
  const {x,z}=local({x:0,z:0,yaw:-axis},p.x-base.x,p.z-base.z)
  return {x,z}
}
const levels=[elementsOne.map(inside),elementsTwo.map(inside)]
const sphere=new T.SphereGeometry(.5,10,7)
const hoop=new T.TorusGeometry(.5,.012,6,56)

function porcelain(){
  const tile=paint(256,256,c=>{
    const rand=seeded(6731)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      c.fillStyle=rand()<.5?'#dfd5c3':'#e4d9c6'
      c.fillRect(i*64,j*64,64,64)
      c.fillStyle='#998b8077'
      c.fillRect(i*64,j*64,1,64)
      c.fillRect(i*64,j*64,64,1)
    }
    for(let i=0;i<6400;i++){
      c.fillStyle=rand()<.4?'#ad81631a':'#fffcf02a'
      c.fillRect(Math.floor(rand()*256),Math.floor(rand()*256),Math.floor(1+rand()*5),1)
    }
  })
  tile.wrapS=tile.wrapT=T.RepeatWrapping
  tile.repeat.set(28,32)
  return new T.MeshLambertMaterial({map:tile})
}
function letter(m:Module,text:string,sub:string,x:number,y:number,z:number,w:number,yaw=0,face='#443a37'){
  m.box(face,x,y,z,w,.96,.14,0,yaw)
  const q=local({x,z,yaw},0,.076)
  m.panel(print(label(text,sub,'#fff4d8','',512)),q.x,y,q.z,w-.14,.834,0,yaw)
  m.box(gold,x,y-.493,z,w,.034,.185,0,yaw)
}

function frame(m:Module,k:Finishes,x:number,z:number,r=.66){
  m.pipe(k.stone,x,3.027,z,2*r,6.07)
  for(const h of [.082,.286,4.862,5.129])m.pipe(h>5?light:gold,x,h,z,2*r+.064,.085)
  m.pipe(ink,x,.168,z,2*r+.046,.135)
  m.pipe(steel,x,5.58,z,2*r+.49,.898)
  m.add(hoop,light,x,5.087,z,r*2+.392,r*2+.392,2,pi/2)
  m.panel(k.lightwash,x,.017,z,3.65,3.65,-pi/2)
}

function arbor(m:Module,x:number,z:number){
  m.pipe(ink,x,.251,z,.985,.492)
  m.pipe(gold,x,.459,z,1.037,.088)
  m.pipe('#5e7155',x,.473,z,.94,.107)
  for(let i=0;i<12;i++) {
    const a=i*2.4
    m.add(sphere,i%2?'#476347':'#718847',x+.241*Math.cos(a),.67+i*.028,z+.241*Math.sin(a),.191,.46+i*.051,.132,0,a,.38+.038*i)
  }
}
function carpet(m:Module,line:Point[],k:Finishes,offset:number){
  // Trim mitres meet on a common intersection. A sequence of independent
  // rectangles would leave the gold inlay open at every change of heading.
  function stripe(v:number,w:number,color:string){
    const headings=line.slice(1).map((b,i)=>angle(line[i],b))
    const edge=line.map((p,i)=>{
      const a=headings[i-1]??headings[0],b=headings[i]??a
      return local({...p,yaw:(a+b)/2},0,v/Math.cos((a-b)/2))
    })
    for(const [i,b] of edge.slice(1).entries()){
      const a=edge[i],yaw=angle(a,b)
      m.box(color,(a.x+b.x)/2,.003,(a.z+b.z)/2,gap(a,b)+.039,.007,w,0,yaw)
    }
  }
  for(const d of sides){
    stripe(d*offset,.208,'#b49b77')
    for(const j of sides)stripe(d*(offset+j*.16),.038,'#624530')
  }
  for(const [i,b] of line.slice(1).entries()){
    const a=line[i],yaw=angle(a,b)
    for(let j=0;j<gap(a,b)-1;j+=4.77){
      const q=local({...a,yaw},j+1.33,-.27)
      m.panel(k.lightwash,q.x,.016,q.z,4.38,4.38,-pi/2)
    }
  }
}
// Unpaid walkway. Cut the roofs back above the shopfronts to expose the
// complete player path. Put a second gallery behind the glass stair.
function stair(root:T.Group,k:Finishes,x:number,z:number,yaw:number) {
  const m=new Module(),run=12,rise=5.72,n=38,slope=Math.atan2(rise,run),length=Math.hypot(rise,run)
  m.box(steel,0,2.51,0,length,.705,3.642,0,0,slope)
  for(let i=0;i<n;i++){
    const X=(i+.5)*run/n-6,y=(i+.5)*rise/n
    m.box('#5b5d5b',X,y-.101,0,run/n+.006,.213,3.582)
    m.box('#e5bd71',X-run/n*.428,y+.006,0,.036,.012,3.575)
  }
  for(const d of [-1,0,1]){
    const v=d*1.758
    m.box(k.glass,0,3.412,v,length,1.196,.085,0,0,slope)
    for(let i=0;i<7;i++)m.box(steel,i*2-6,i*rise/6+.581,v,.028,1.027,.071)
    for(const y of [2.899,3.974]){
      m.box(y<3?steel:ink,0,y,v,length,.133,.154,0,0,slope)
      m.box(light,0,y-.058,v,length,.031,.162,0,0,slope)
    }
    for(const s of sides){
      const y=s<0?0:rise
      m.box(ink,s*6.541,y+1.11,v,1.211,.132,.161)
      m.pipe(ink,s*7.141,y+.647,v,.975,.16,pi/2)
      m.pipe(steel,s*7.141,y+.647,v,.864,.171,pi/2)
      m.box(k.glass,s*6.593,y+.536,v,1.085,1.044,.138)
    }
  }
  m.box(k.stone,10.52,5.42,0,8.953,.604,7.496)
  for(const d of sides){
    m.box(k.glass,10.62,6.341,3.661*d,8.74,1.237,.033)
    m.box(gold,10.62,6.943,3.661*d,8.84,.079,.092)
    m.box(light,10.62,5.369,3.761*d,8.929,.077,.064)
    frame(m,k,9.94,2.741*d,.527)
  }
  return m.finish(root,'ELEMENTS · glass escalators',x,z,yaw)
}

function shops(root:T.Group,k:Finishes,upper:boolean){
  const shop=(x:number,z:number,yaw:number,w:number,...face:Face)=>boutique(root,k,x,z,yaw,w,face)
  if(!upper){
    // L1, clockwise from the High Speed Rail bridge, Fire to Earth and Metal.
    shop(-1,-101,pi/2,13,'HSBC','bank','#403c43','#c62127')
    shop(-1,-88,pi/2,13,'AIGLE','dress','#3d564d','#577066')
    shop(-1,-75,pi/2,13,'Samsonite','case','#24394e','#457d92')
    shop(-1,-62,pi/2,13,'TUDOR','watch','#36232c',gold)
    shop(-5.795,-56.241,.692,12.5,'LONGCHAMP','bag','#765138','#833740')
    shop(-16.94,-46.944,.692,16.59,'ROLEX','watch','#175445','#d4bf7d')
    return
  }
  // L2, units 2016–17, 2020, 2022–23, 2025–27 and 2028–29.
  shop(8.86,-.678,-.397,13.2,'FENDI','bag','#685b49','#7f492d')
  shop(21.641,4.21,-.283,13.96,'PIAGET','watch','#31323a',gold)
  shop(33.196,6.21,-.059,9.68,'CHAUMET','watch','#303e61',gold)
  shop(46.221,7.97,-.18,16.17,'VALENTINO','dress','#795447','#a31d34')
  shop(62.163,11.56,-.263,16.51,'DOLCE&GABBANA','dress','#26191f','#301c29')
}

function atrium(root:T.Group,k:Finishes,upper:boolean) {
  const m=new Module()
  if(upper){
    for(const [x,z] of [[16,4.22],[28.25,6.8],[54.2,11.48],[70.12,16.26]])frame(m,k,x,z)
    for(const [x,z] of [[17.42,4.96],[53.19,11.77],[68.74,16.99]])arbor(m,x,z)
    letter(m,'金    2F   藝術廣場天橋  →','METAL      Artist Square Bridge',16.7,4.329,6.17,5.64,-.398)
    letter(m,'西九文化區  →','West Kowloon Cultural District',54.514,4.867,12.586,5.91,-.18)
    // Concentric inlays at the first crossing. The lift here does not
    // provide a shortcut onto the old Kowloon station D1 platform.
    for(const r of [3.66,4.43,7.04,7.61])m.add(hoop,r>5?gold:steel,17,.015,14,r,r,.32,pi/2)
    for(let i=-6;i<7;i++){
      const a=i*pi/30,x=36.5+18*Math.sin(a),z=3.44+18*Math.cos(a)
      m.box(k.glass,x,.632,z,2.031,1.189,.08,0,a)
      m.box(gold,x,1.242,z,2.041,.087,.115,0,a)
      m.box(ink,x,.091,z,2.044,.178,.148,0,a)
    }
  }else{
    for(const z of [-94.5,-81.5,-68.5])frame(m,k,.416,z,.532)
    for(const [x,z] of [[.232,-57.34],[-17,-42.67],[-25.86,-36.01],[-26,-4.63]])frame(m,k,x,z,.726)
    for(const [x,z] of [[.62,-80.31],[.46,-93.3],[-23.19,-39.91],[-26,-2.871],[-6,-4.23]])arbor(m,x,z)

    letter(m,'公共升降機   ←','Public Lift     2F   金   METAL',-12.19,4.118,-48.94,5.6,.692)
    stair(root,k,-24.98,-23.941,-pi/2)
  }
  // The rear arcade continues above the photographed route. Perimeter is
  // separate from the walk-facing shop bays so grazing angles have depth.
  const start=upper?-6:-106
  for(const x of upper?[-12,88]:[-34,35]) {
    for(let i=0;i<(upper?5:16);i++){
      const z=start+i*8
      m.box(k.oak,x,2.69,z,.686,5.411,8.055)
      m.box(gold,x,5.511,z,1.123,.353,8.055)
      m.box(light,x,5.772,z,1.173,.17,8.04)
    }
  }
  if(upper)for(let i=0;i<12;i++){
    const x=-14+i*9,z=-11
    m.box(k.stone,x,3.77,z,9.021,7.6,.54)
    m.box(k.polished,x,3.07,z+.347,7.6,4.89,.219)
    m.box(light,x,5.605,z+.13,9.07,.075,1.037)
    frame(m,k,x+4.436,z+.55)
  }
  m.finish(root,'ELEMENTS · atrium')
}

function seat(m:Module,x:number,z:number,yaw:number){
  const p={x,z,yaw}
  for(const d of sides){
    const leg=local(p,d*1.716,0)
    m.box(gold,leg.x,.233,leg.z,.118,.44,.633,0,yaw)
  }
  m.box(ink,x,.46,z,4.151,.116,.8,0,yaw)
  for(let i=-2;i<=2;i++){
    const q=local(p,i*.822,0)
    m.box(i%2?'#87564c':'#9d6454',q.x,.583,q.z,.804,.146,.802,0,yaw)
  }
}

function directory(m:Module,x:number,z:number,yaw:number,level:number){
  const map=paint(256,384,c=>{
    c.fillStyle='#f7f0de';c.fillRect(0,0,256,384)
    c.fillStyle='#403534';c.fillRect(0,0,256,51)
    c.fillStyle='#fff3cc';c.font='bold 24px Helvetica';c.fillText('ELEMENTS     L'+level,18,34)
    const zones=['#327679','#929e43','#b83334','#be784e','#57504b']
    for(let i=0;i<5;i++){
      const a=i*2*pi/5+.2
      c.fillStyle=zones[i]
      c.beginPath();c.arc(126,157,75,a,a+1.207);c.arc(126,157,30,a+1.207,a,true);c.fill()
      c.fillRect(30,248+i*23,20,16)
      c.fillRect(59,252+i*23,151-i*13,3)
      c.fillRect(59,258+i*23,101,2)
    }
  })
  const p={x,z,yaw}
  m.box(ink,x,.456,z,1.262,.914,.435,0,yaw)
  m.box(gold,x,1.397,z,1.581,2.22,.406,0,yaw)
  const pos=local(p,0,.224)
  m.panel(print(map),pos.x,1.399,pos.z,1.422,2.111,0,yaw)
}

function lounge(root:T.Group,k:Finishes,upper:boolean){
  const m=new Module()
  if(upper){
    // The ICC entry is a sign only. The observation deck is outside the
    // walk and the official page still indicates improvement works.
    const bank=new Module()
    bank.box('#b3977a',0,2.73,-.142,8.819,5.492,1.028)
    bank.box('#314856',0,1.78,.378,8.461,3.551,.12)
    bank.panel(k.glass,0,1.81,.513,8.482,3.626)
    for(let j=-3;j<=3;j++){
      bank.box(steel,j*1.278,1.829,.466,.082,3.657,.086)
      bank.box(light,j*1.278,3.541,.48,.97,.032,.13)
      bank.box('#688d91',j*1.278,1.397,.528,1.204,.099,.02)
    }
    bank.box('#41684b',-2.171,4.348,.471,4.322,1.115,.182)
    bank.box('#145d90',2.15,4.348,.471,4.317,1.115,.182)
    bank.panel(print(label('Standard Chartered','渣打銀行','#effcff','',666)),0,4.399,.582,6.289,.996)
    bank.box(light,0,5.212,.456,8.73,.099,.218)
    bank.finish(root,'ELEMENTS · Standard Chartered',74.792,20.416,-1.386)
    const guide=new Module()
    letter(guide,'天際100','sky100    ›',0,2.311,0,3.772,0,'#21364b')
    for(const d of sides)guide.box(steel,d*1.624,1.414,0,.073,2.835,.088)
    guide.finish(root,'ELEMENTS · sky100 guide',45.55,20.614,-.338)
    directory(m,71.54,23.889,-.701,2)
    frame(m,k,73.68,22.206)
    arbor(m,72.052,21.667)
    // Reflected strip lights and glazed balustrade beyond the gallery.
    for(let i=0;i<12;i++){
      const a=(i-5.5)*.118,x=36.5+18.64*Math.sin(a),z=3.44+18.64*Math.cos(a)
      m.box(ink,x,.155,z,2.13,.268,.48,0,a)
      m.box(light,x,.274,z,2.108,.038,.567,0,a)
      if(i%3===2)arbor(m,x,z+.977)
    }
    seat(m,29.898,17.431,.12)
    seat(m,39.877,18.914,.187)
  }else{
    // Under the moving stair: a raised glass gallery and a lit cut-out
    // beyond the treads, rather than a flat wall against the escalator.
    for(let i=0;i<7;i++){
      const z=-40.9+i*6.21
      const x=-30.84
      m.box('#8b775f',x,3.761,z,.742,7.511,6.253)
      m.box(k.oak,x+.298,2.741,z,.492,5.493,5.805)
      m.box(ink,x+.588,2.309,z,.233,4.274,4.876)
      m.box(k.polished,x+.622,2.237,z,.21,3.972,4.472)
      m.box(steel,x+.977,5.528,z,3.24,.322,6.251)
      m.box(light,x+2.628,5.495,z,.146,.082,6.228)
      m.box(k.glass,x+2.534,6.332,z,.081,1.292,6.194)
      m.box(gold,x+2.514,6.955,z,.107,.091,6.242)
      for(const v of [-2.11,-.72,.66,2.122]){
        m.box(gold,x+.741,2.266,z+v,.061,4.041,.086)
        m.box(light,x+.915,4.556,z+v,.247,.045,.883)
      }
    }
    directory(m,-23.25,-36.51,1.306,1)
    seat(m,-15.271,-32.475,-pi/2)
    seat(m,-15.577,-25.32,-pi/2)
    for(const z of [-35.47,-28.929,-22.081])arbor(m,-15.63,z)

    frame(m,k,-23.388,-6.841)
    seat(m,-14.012,-5.572,0)
    for(const x of [-16.656,-12.678])arbor(m,x,-5.211)
    // An island cake counter opposite the watch bays. It stays low on
    // the camera side to keep the main aisle visible.
    const cakes=new Module()
    cakes.box(k.stone,0,.373,0,7.197,.769,1.896)
    cakes.box(gold,0,.771,0,7.252,.059,1.925)
    cakes.box(light,0,.815,0,7.182,.053,1.847)
    cakes.box(k.glass,0,1.092,0,7.087,.486,1.632)
    cakes.box(ivory,0,1.364,0,7.152,.063,1.703)
    for(let i=-4;i<5;i++){
      cakes.pipe(gold,i*.746,1.409,0,.611,.043)
      cakes.pipe(i%2?'#f3cc97':'#e9d4b7',i*.746,1.546,0,.507,.237)
      for(let j=0;j<5;j++)cakes.pipe('#915842',i*.746,1.489+j*.039,0,.521,.008)
      for(const d of sides)cakes.add(sphere,'#a03943',i*.746+d*.093,1.698,0,.123,.096,.123)
    }
    cakes.panel(print(label('LADY M','NEW YORK','#332a31','#fbf6eb',497)),0,.426,.976,2.97,.623)
    cakes.finish(root,'ELEMENTS · Lady M',10.592,-72.792,pi/2)
    arbor(m,10.493,-77.612)
    arbor(m,10.493,-68.096)
  }
  m.finish(root,'ELEMENTS · lounge')
  const lobby=new Module()
  // Public lift lobby: set the walls back from the two different
  // approaches. Bronze return jambs flank a travertine wall and seating.
  for(let i=0;i<7;i++){
    const x=-9.811+i*2.239
    lobby.box(k.stone,x,2.784,-4.321,2.218,5.568,.347)
    lobby.box(steel,x,.174,-4.056,2.224,.34,.214)
    lobby.box(light,x,4.941,-4.021,2.247,.089,.348)
    lobby.box(ink,x,5.302,-4.187,2.251,.374,.377)
    lobby.box(k.oak,x,2.509,-4.062,1.994,4.019,.132)
  }
  directory(lobby,-4.662,-2.808,-.129,upper?2:1)
  seat(lobby,-8.354,-2.69,0)
  arbor(lobby,-10.872,-2.811)
  return lobby.finish(root,'ELEMENTS · lift lobby')
}

function lift(root:T.Group,k:Finishes){
  // The player's standing point is the centre of the cabin. Its glass
  // cutaway faces the same camera direction on both landings.
  const m=new Module()
  m.box(k.stone,0,5.764,-2.316,7.666,11.65,.553)
  m.box('#43363a',0,5.803,-1.989,4.533,11.68,.086)
  for(const d of sides){
    m.box(steel,d*2.44,5.766,-1.856,.814,11.68,.628)
    m.box(gold,d*2.13,5.766,-1.494,.055,11.68,.122)
    m.box('#89776b',d*2.38,5.766,-1.538,.123,11.68,.068)
    m.box(light,d*2.038,5.766,-1.513,.034,11.68,.07)
  }
  for(const y of [0,high]){
    for(const d of sides){
      m.box('#50484a',d*2.41,y+1.446,-1.421,.322,.716,.047)
      m.pipe('!#ffc17b',d*2.41,y+1.531,-1.389,.108,.044,pi/2)
      m.pipe(ivory,d*2.41,y+1.333,-1.389,.108,.044,pi/2)
    }
    letter(m,(y?'2 樓    金':'1 樓')+'     升降機',y?'2F    METAL    Public Lift':'1F    Public Lift',0,y+4.417,-1.72,4.033)
  }
  m.finish(root,'ELEMENTS · lift shaft')
  const c=new Module()
  c.box('#90684c',0,-.091,.067,4,.224,3.83)
  c.box(k.stone,0,.026,.097,3.716,.037,3.605)
  c.box(k.polished,0,1.813,-1.825,3.955,3.662,.104)
  for(const d of sides){
    c.box(ink,1.932*d,1.814,-1.736,.12,3.624,.145)
    c.box(k.glass,1.931*d,1.615,-.244,.059,3.179,3.031)
    c.box(gold,1.826*d,.964,-.209,.073,.072,2.917)
    c.box(light,1.829*d,3.474,.039,.083,.071,3.516)
    c.box(gold,1.916*d,1.831,1.254,.11,3.662,.11)
  }
  c.box(light,0,3.472,-1.668,3.729,.104,.157)
  c.box(gold,0,.984,-1.70,3.822,.078,.1)
  c.box(steel,0,.918,-1.708,3.726,.063,.091)
  const cabin=c.finish(root,'ELEMENTS · cabin')
  const doors=sides.map(d=>{
    const leaf=new Module()
    leaf.box(k.glass,0,1.643,0,1.8,3.261,.089)
    for(const s of sides){
      leaf.box(gold,s*.898,1.626,0,.098,3.269,.127)
      leaf.box(steel,0,1.667+s*1.608,0,1.865,.09,.126)
      leaf.box('#bc6149',0,1.24+s*.06,0,1.823,.04,.106)
    }
    return leaf.finish(cabin,'ELEMENTS · lift door '+d,0,1.868)
  })
  return (g:Game,y:number)=>{
    const riding=g.phase==='lift'&&gap(base,g.p)<.04
    cabin.position.y=y
    const closed=riding?clamp(Math.min(y,high-y)/.52):clamp((gap(base,g.p)-2.89)/1.68)
    doors.forEach((door,i)=>{
      door.position.x=sides[i]*(2.776-1.838*closed)
      door.visible=closed>.02
    })
  }
}
function portal(root:T.Group,k:Finishes){
  const m=new Module()
  m.box(k.oak,-4.138,2.923,-109.974,8.324,5.828,.719)
  m.box(steel,-4.137,.182,-110.317,8.397,.325,.142)
  m.box(steel,-4.137,5.314,-110.278,8.397,.341,.396)
  for(const x of [-.296,-.648,-1]){
    m.box(gold,x,2.696,-110.328,.062,5.191,.116)
    m.box(gold,x,2.696,-109.552,.062,5.191,.116)
  }
  m.box(ink,.203,2.784,-108.891,.991,5.625,3.002)
  letter(m,'圓方   ELEMENTS','1F     火   FIRE',.768,4.812,-108.918,4.13,1.508)
  const plaque=print(label('圓方   ELEMENTS','1F     火   FIRE','#fff0c8','#30282a',580))
  m.panel(plaque,-3.469,2.706,-110.423,5.315,1.171,0,pi)
  m.box(k.polished,.716,1.906,-108.887,.172,3.641,2.649)
  m.box(light,.825,3.812,-108.89,.073,.074,2.746)
  arbor(m,.786,-106.963)
  return m.finish(root,'ELEMENTS · M link')
}

function gateway(root:T.Group,k:Finishes){
  const m=new Module()
  for(const s of sides) {
    m.box(k.oak,s*3.516,3,0,.825,6,.52)
    m.box(k.stone,s*3.09,2.971,0,.548,5.991,.871)
    m.box(ink,s*2.612,1.75,0,.228,3.553,.243)
    m.box(k.glass,s*2.36,1.7,0,.68,3.391,.167)
    m.box(gold,s*2.021,1.706,0,.08,3.435,.082)
    m.box(steel,s*2.181,1.342,.116,.081,.845,.08)
  }
  m.box(steel,0,4.402,0,6.521,1.8,.535)
  m.box(light,0,3.534,0,6.72,.075,.675)
  m.box('#514a46',0,.025,0,4.036,.041,2.023)
  letter(m,'藝術廣場天橋     →','Artist Square Bridge     西九文化區',0,4.291,.324,5.94)
  return m.finish(root,'ELEMENTS · Artist Square',76.374,27.614,-1.047)
}

function walkers(root:T.Group,art:Art,level:number) {
  const path=levels[level]
  const line=path.slice(1).map((p,i)=>{
    const a=path[i]
    return {a,l:gap(a,p),yaw:angle(a,p)}
  })
  const span=line.reduce((n,s)=>n+s.l,0)-12
  const rand=seeded(level+337)
  const guests=Array.from({length:level?12:18},(_,i)=>{
    const draw=actor(root,art,(i*3+level)%4,1.569+rand()*.22)
    const pos=(i+.36*rand())/((level?12:18))*span*2,speed=1.19
    draw.mesh.name='ELEMENTS · guest'
    draw.mesh.material.alphaHash=true
    draw.mesh.material.alphaTest=.031
    return (p:Point,t:number,yaw:number)=>{
      const dist=(t*speed+pos)%(span*2),forward=dist<span
      let u=Math.min(dist,span*2-dist)+(level?7.44:4.56)
      for(const {a,yaw:heading,l} of line){
        if(u>l){u-=l;continue}
        const offset=(forward?1:-1)*1.183*Math.min(1,.54+Math.min(l-u,u)/4)
        const q=local({...a,yaw:heading},u,offset)
        const d=gap(q,p)
        if(d>27)break
        const sign=(forward?1:-1)*Math.cos(yaw-heading)
        draw.mesh.material.opacity=clamp(.26+(d-.666)*.91)
        draw(q.x,q.z,sign>0?'right':'left',dist,true,0,yaw,false,d>1)
        return 1
      }
      draw.hide()
      return 0
    }
  })
  return (g:Game,p:Point,yaw:number)=>{
    const density=g.hour>=22||g.hour<8?.31:g.day%7>=5?1:.742
    return guests.reduce((total,draw,i)=>total+draw(i<guests.length*density?p:{x:100,z:100},g.time,yaw),0)
  }
}

export function elementsHall(scene:T.Group,art:Art){
  const mall=new T.Group()
  mall.name='ELEMENTS'
  mall.rotation.y=axis
  mall.position.set(base.x,base.y,base.z)
  scene.add(mall)
  const k=materials(art),floor=porcelain()
  const decks=levels.map((nodes,i)=>{
    const group=new T.Group(),m=new Module(),upper=!!i
    group.name='ELEMENTS · L'+(i+1)
    group.position.y=i*high
    mall.add(group)
    // Never draw a solid slab through the moving lift. Start L1 tiles at
    // the station threshold, leaving the glazed link's own paving visible.
    if(!upper)m.box(floor,0,-.178,-43.9,126,.354,136.6)
    else{
      m.box(floor,50,-.178,14,92,.354,64)
      m.box(floor,-10,-.178,26,28,.354,40)
      m.box(floor,-14,-.178,-6,20,.354,24)
      m.box(floor,0,-.178,-11,8,.354,14)
    }
    if(upper){
      carpet(m,[{x:-.456,z:4.846},{x:13.2,z:12.96}],k,1.71)
      carpet(m,[{x:20.36,z:13.943},{x:25,z:12.1},...nodes.slice(6)],k,1.71)
    }else carpet(m,[{x:4.3,z:-110},...nodes.slice(2,-1),{x:-2.912,z:2.373}],k,1.91)
    m.finish(group,'ELEMENTS · tiles')
    shops(group,k,upper)
    atrium(group,k,upper)
    const lobby=lounge(group,k,upper)
    const gate=upper?gateway(group,k):portal(group,k)
    const cover=new Module()
    if(upper)cover.box(floor,0,-.178,1,8,.354,10)
    return {group,gate,lobby,cover:cover.finish(group,'ELEMENTS · landing'),guests:walkers(group,art,i)}
  })
  const hoist=new T.Group()
  hoist.rotation.y=-.735
  hoist.scale.x=1.49
  mall.add(hoist)
  const updateLift=lift(hoist,k)
  const hsbc=mall.getObjectByName('ELEMENTS · HSBC')!
  return (g:Game,yaw:number)=>{
    const p=inside(g.p),y=clamp((g.p.y-base.y)/high)*high
    const current=y>=high/2?1:0
    for(const [i,deck] of decks.entries())deck.group.visible=i===current
    const {gate,guests}=decks[current]
    gate.visible=!!current||g.p.z>209.22
    decks[1].cover.visible=y>high-1.31
    hsbc.visible=g.p.z>209.16
    hoist.visible=g.p.z>295||g.p.y>7
    decks[0].lobby.visible=g.p.z>295
    updateLift(g,y)
    return guests(g,p,yaw-axis)
  }
}
