import * as T from 'three'
import { type Art, label, Module, paint, print, repeated, seeded } from './art'
import { crossRoad, crossStops } from './crossHarbourLayout'
import { frontGlass, windowKit } from './facade'
import { islandLife } from './islandLife'
import { cenWalk, wacWalk, platforms, paving, landings, islandRamps, pier7, type IslandNode } from './islandLayout'
import { gap, local, type Point, type Pose } from './road'

const half=Math.PI/2, metal='#b4bfc0', white='#e4e1d3', dark='#334151', green='#1c655d'
const sides=[-1,1], crown=new T.IcosahedronGeometry(.53,1)
const road=crossRoad.slice(1).flat().filter(p=>p.x>=888||p.z>100)
const center=(a:Point,b:Point)=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2})
const along=(a:Point,b:Point)=>Math.atan2(a.z-b.z,b.x-a.x)
const pos=(x:number,z:number,yaw=0)=>({x,z,yaw})
function place(scene:T.Object3D,m:Module,kind:string,name:string,p:Point,yaw=0) {
  return m.finish(scene,['Island',kind,p.x.toFixed(1),p.z.toFixed(1),name].join(' · '),p.x,p.z,yaw)
}
function floor(art:Art,w:number,d:number,tint='#c7bdb0') {
  return new T.MeshLambertMaterial({map:repeated(art.paving,w/3.3,d/3.3),color:tint})
}
// Use a separate square granite bond on the skywalks. Sharing the street's
// herringbone here made it hard to tell the deck from the pavement below.
function granite() {
  const random=seeded(72)
  return paint(96,96,c=>{
    c.fillStyle='#939489'
    c.fillRect(0,0,96,96)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++) {
      c.fillStyle=['#c4bcb0','#bfc0b9','#cac8bf','#c1bfb5'][Math.floor(4*random())]
      c.fillRect(i*24,j*24,23,23)
      c.fillStyle='#e6dfd7'
      c.fillRect(i*24,j*24,23,1)
    }
    for(let i=0;i<2400;i++) {
      c.fillStyle=i%2?'#34445017':'#fff6e726'
      c.fillRect(Math.floor(random()*96),Math.floor(random()*96),1,1)
    }
  })
}
function palm(m:Module,x:number,z:number,y=.22) {
  m.pipe('#745d49',x,y+2.792,z,.319,5.578)
  for(let j=0;j<11;j++){
    const a=j*2.399
    m.add(crown,j%2?'#3e7552':'#73934e',x+1.273*Math.sin(a),y+5.451-.105*(j%4),z+1.273*Math.cos(a),
      .748,.453,3.297,.114*(j%4),a)
  }
}
function planter(m:Module,x:number,y:number,z:number,w:number,flowers=false) {
  m.box('#9b8777',x,y+.293,z,w,.586,.872)
  m.box('#c8beaf',x,y+.6,z,w+.05,.1,.93)
  const n=Math.ceil(w/.58)
  for(let i=0;i<n;i++) {
    const u=x-w/2+w*(i+.5)/n
    m.add(crown,i%3?'#477456':'#728a4c',u,y+.808,z,.973,.656,.953)
    if(flowers)m.add(crown,i%2?'#de6c80':'#ba3e72',u,y+1.079,z+.15,.482,.292,.366)
  }
}
function sign(m:Module,cn:string,en:string,x:number,y:number,z:number,w:number,h:number,yaw=0) {
  m.panel(print(label(cn,en,'#fffce7','#20537d',512)),x,y,z,w,h,0,yaw)
}

// Tactile turn bars and guardrails stop before each landing, including the
// branch to the mall. Leave the road clear for the double-deck upper saloon.
function walkway(scene:T.Object3D,art:Art,stone:T.Texture,a:IslandNode,b:IslandNode,index:number,info?:string[]) {
  const p=center(a,b), len=gap(a,b), angle=along(a,b), h=a.y??.22, deck=h>1, wan=p.z<0
  const m=new Module(),roof=new Module(), v=deck?3.11:2.53
  const thickness=deck?.538:.272
  // Slightly stagger adjacent tile surfaces to avoid coplanar joints.
  const y=h-.002*(index%3)
  const reach=(p:Point)=>islandRamps.some(pair=>pair.includes(p))?0:2
  const head=platforms.some(path=>path.includes(a))?0:reach(a),tail=reach(b)
  const tiles=deck?new T.MeshLambertMaterial({map:repeated(stone,(len+head+tail)/2.7,2.3)}):
    floor(art,len+4,2*v,'#b5ada0')
  m.box(tiles,(tail-head)/2,y-thickness/2,0,len+head+tail,thickness,v*2)
  if(!deck) {
    if(len>6)for(const s of sides) {
      m.box('#84827d',0,h+.003,s*2.19,len-4,.012,.126)
      for(let i=-len/2+3.5;i<len/2-2;i+=4.29)m.box('#696761',i,h+.012,s*2.19,.5,.023,.319)
    }
    place(scene,m,'ground','pavement',p,angle)
    return
  }
  const edge=wan?'#788689':'#597486'
  const opening=(p:IslandNode)=>landings.some(([u])=>u===p)?3.05:wan?.42:2.48
  const left=-len/2+opening(a),right=len/2-opening(b),rail=right-left,mid=(left+right)/2
  for(const s of sides) {
    const z=s*(v-.19)
    m.box(edge,0,h-.307,s*v,len,.393,.12)
    if(rail>0) {
      m.box('#949493',mid,h+.108,z,rail,.216,.349)
      for(const k of [.42,.87,1.17])m.box(k>1?metal:edge,mid,h+k,z,rail,.066,.087)
      const n=Math.ceil(rail/1.86)
      for(let j=0;j<=n;j++)m.box(edge,left+j*rail/n,h+.624,z,.062,1.083,.091)
      if(!wan&&len>16&&h===6.6)planter(m,mid,h,z+s*.319,Math.min(8,rail),true)
    }
    if(len>6)for(const d of [-.05,.05])m.box('#dbac55',0,h+.005,1.888*s+d,len-4,.012,.066)
  }
  // Remove overhead brackets and upright glazing with the cutaway roof.
  // A fixed shoulder beam can otherwise cross the white hat at bridge bends.
  if(h===6.6)for(const s of sides)roof.box(metal,mid,h+3.688,2.748*s,rail+.08,.225,.347)
  const n=Math.max(1,Math.ceil(rail/6.25))
  for(let j=0;j<=n;j++) {
    const u=left+j*rail/n
    if(h===6.6){
      for(const s of sides){
        roof.pipe(metal,u,h+1.864,2.754*s,.17,3.73)
        roof.box(edge,u,h+3.37,2.704*s,.094,.883,.101,-s*.955)
        m.box('#66777e',u,h+.524,2.754*s,.271,1.056,.288)
      }
      roof.box(white,u,h+3.605,0,.119,.127,6.51)
      for(const s of sides) roof.box('!#fff0c0',u,h+3.52,s*1.74,.115,.06,1.471)
    }
    if(j%2===0){
      const foot=local({...p,yaw:angle},u,0)
      if(!road.some(q=>gap(foot,q)<10.2)&&!crossStops.some(s=>gap(foot,s)<42&&Math.abs((foot.x-s.x)*Math.sin(s.yaw)+(foot.z-s.z)*Math.cos(s.yaw)-5.9)<11.2)){
        m.pipe('#9d998e',u,h/2-.29,0,.82,h-.49)
        m.box('#b3ab9f',u,h-.837,0,1.04,.62,4.91)
      }
    }
  }
  if(info)sign(m,info[0],info[1],0,h+2.964,0,3.391,.828,-half)
  place(scene,m,'deck','skywalk',p,angle)
  if(h===6.6) {
    for(const s of sides) {
      roof.box(wan?'#b3aca3':'#bac8c9',0,h+3.814,2.156*s,len+.092,.224,2.376,.058*s)
      roof.box(edge,0,h+3.802,3.358*s,len+.19,.29,.092)
    }
    roof.box('#86a9aa',0,h+3.889,0,len+.12,.08,1.961)
    place(scene,roof,'roof','clerestory',p,angle)
  }
}

function stairs(scene:T.Object3D,a:IslandNode,b:IslandNode) {
  const m=new Module(),len=gap(a,b), start=a.y??.22,end=b.y??.22
  const count=Math.ceil(Math.abs(end-start)/.174)
  const slope=Math.atan2(end-start,len),mid=(start+end)/2,L=Math.hypot(len,end-start)
  m.box('#737579',0,mid-.331,0,L,.38,4.56,0,0,slope)
  for(let i=0;i<count;i++) {
    const t=(i+.5)/count,x=(t-.5)*len,y=start+(end-start)*t
    m.box('#b4b0a7',x,y-.114,0,len/count+.013,.247,4.51)
    m.box(i%6?'#d9d5c6':'#edb350',x-Math.sign(slope)*.123,y+.01,0,.067,.019,4.521)
  }
  for(const s of sides) {
    m.box('#4b6973',0,mid+.362,s*2.21,L,.862,.113,0,0,slope)
    for(const h of [.854,1.062])m.box(metal,0,mid+h,s*2.21,L,.068,.098,0,0,slope)
    for(let i=-4;i<=4;i++)m.pipe(metal,len*i/8,mid+.498+(end-start)*i/8,s*2.21,.082,1.091)
  }
  place(scene,m,'stairs','public stairs',center(a,b),along(a,b))
}
function paths(scene:T.Object3D,art:Art) {
  let serial=0
  const stone=granite()
  for(const path of paving) {
    for(let i=1;i<path.length;i++) {
      const a=path[i-1],b=path[i]
      const info=path===wacWalk&&i===3?['灣仔站 A5　↑','Wan Chai Station']:
        path===cenWalk&&i===2?['交易廣場　↑','Exchange Square']:path===cenWalk&&i===11?['中環站　↑','Central Station']:undefined
      walkway(scene,art,stone,a,b,serial++,info)
    }
  }
  for(const [a,b] of islandRamps)stairs(scene,a,b)
  for(const stop of crossStops.slice(1)){
    const m=new Module()
    m.box(floor(art,76,5),-2,.071,-2.49,76,.298,4.98)
    if(stop!==crossStops[3])m.box(floor(art,76,10),-2,.05,-9.723,76,.274,9.55)
    if(stop===crossStops[2]){
      for(const u of [-30,-16,-8,5,31]){
        planter(m,u,.187,-7.28,4.021)
        palm(m,u,-7.28)
      }
      for(const u of [-29,-11,8]){
        m.pipe(metal,u,2.842,-4.496,.167,5.296)
        m.box(dark,u,5.473,-3.746,.299,.168,1.639)
        m.box('!#ffd494',u,5.374,-3.318,.249,.069,.688)
      }
    }
    if(stop===crossStops[3]){
      m.box(floor(art,72,13),-2,.071,-11.17,74,.225,12.711)
      for(const u of [-30,-18,-6,6,28]){
        planter(m,u,.19,-6.044,4.012,u===6)
        palm(m,u,-6.044)
      }
      for(let i=0;i<17;i++){
        const u=-37+1.787*i
        m.pipe(green,u,.849,-9.026,.072,1.287)
        for(const y of [.546,1.374])m.box(green,u+.893,y,-9.026,1.795,.068,.064)
      }
      m.box('#c8c4b9',2.25,4.098,-10.167,28.982,.253,5.214)
      for(let j=0;j<=6;j++){
        const u=-11.964+4.722*j
        for(const v of [-12.288,-8.008]) {
          m.pipe(white,u,2.077,v,.273,3.789)
          m.pipe(green,u,.486,v,.442,.568)
          m.box(green,u,3.613,v,.233,.831,.342)
          m.box('#517b76',u,3.896,v,4.781,.257,.245)
        }
        m.box(metal,u,3.632,-10.188,.143,.133,4.38)
        m.box('!#ffe5b5',u,3.514,-10.19,.157,.081,1.375)
      }
      for(let i=-1;i<=1;i++) {
        m.box('#357368',2+i*4.077,1.702,-13.531,4.037,3.021,.409)
        m.box('#293f44',2+i*4.077,1.711,-13.263,3.713,2.461,.197)
        m.box(metal,2+i*4.077,1.67,-13.154,.11,2.478,.083)
        m.box(white,2+i*4.077,2.307,-13.14,3.776,.108,.079)
      }
      m.panel(print(label('天 星 小 輪','STAR FERRY','#fbeac8','#2f6753',640)),2,3.187,-13.239,7.63,1.022)
      for(let j=0;j<4;j++){
        const u=-1.997+j*2.482
        m.pipe(metal,u,.737,-8.565,.061,1.074)
        m.pipe('#394b51',u,.246,-8.565,.357,.118)
        if(j<3)m.box('#902c40',u+1.241,1.135,-8.565,2.486,.091,.045)
      }
      for(const u of [-1,11]){
        m.pipe(metal,u,2.419,-5.04,.127,4.493)
        m.box(green,u,4.611,-4.096,.33,.129,2.271)
        m.box('!#fff1c9',u,4.527,-3.535,.254,.042,1.08)
      }
      sign(m,'中環7號碼頭　→','Central Pier No. 7',-1,2.708,-4.951,3.41,.908)
    }
    m.box('#dad0bf',-2,.14,-.074,76,.16,.149)
    for(const z of [-.193,-.291])m.box('#efbc60',-2,.224,z,76,.011,.052)
    for(let u=-38;u<36;u+=4.5) {
      m.box('#565258',u,.225,-4.447,.821,.019,.394)
      for(let k=-2;k<=2;k++)m.box('#97928a',u+k*.148,.241,-4.447,.073,.013,.33)
    }
    place(scene,m,'ground',stop.name,stop,stop.yaw)
  }
}

// Split each building at its street face. The upper level retains window
// returns and a roof silhouette, but uses fewer panes outside walking range.
function tower(scene:T.Object3D,p:Pose,w:number,d:number,levels:number,tint:string,name:string,
  cn='',en='',height=0) {
  const m=new Module(), h=levels*3.33+4.34, warm=tint==='#94705d'
  const columns=Math.ceil(w/2.68)
  m.box(tint,0,h/2,-d/2,w,h,d)
  for(let k=0;k<levels;k++) {
    const y=5.73+3.33*k
    m.box(k%5?'#425d72':'#526d7a',0,y,.046,w-.371,2.61,.113)
    m.box(warm?'#a58470':'#8e9ea2',0,y-1.438,.121,w,.174,.31)
    if(k<7) for(let j=0;j<columns;j++) {
      const u=w*((j+.5)/columns-.5)
      if((j*7+levels+k*3)%13<=1)m.box(k%2?'#ab9177':'#6b8b96',u,y,.121,w/columns-.17,2.504,.054)
      if(k<4)m.box(metal,u,y-.65,.146,w/columns,.038,.091)
    }
    for(const s of sides)m.box('#395264',s*w/2,y,-d/2,.054,2.23,d-.42)
  }
  for(let j=0;j<=columns;j++) m.box(j%3?tint:metal,w*(j/columns-.5),h/2+1.95,.156,.126,h-3.967,.282)
  m.box('#b2b9b9',0,h,0,w+.274,.216,.88)
  m.box(dark,0,h+.69,-d/2,w*.48,1.491,d*.571)
  m.box('#2d4352',0,2.13,.032,w,4.149,.153)
  m.box('#a3a9ac',0,3.827,.808,w,.321,2.286)
  for(const s of sides) {
    const u=s*w/2
    m.box('#314752',u,2.03,-d/2,.107,3.84,d-.21)
    m.box(metal,u+s*.394,3.813,-d/2,.98,.297,d)
    for(let j=0;j<6;j++) {
      const z=-(j+.5)*d/6
      m.box(j%3?'#4a6371':'#806c57',u+s*.077,1.756,z,.068,2.971,d/6-.2)
      m.box(metal,u+s*.174,2.02,z+d/12,.277,3.772,.076)
      m.box('!#ffe8bd',u+s*.491,3.603,z,.12,.097,d/9)
    }
  }
  for(let i=0;i<columns;i++){
    const x=w*((i+.5)/columns-.5)
    m.box(metal,x,1.994,.227,.129,3.451,.399)
    m.box('!#ffe7ad',x,3.64,1.407,1.492,.064,.134)
  }
  if(cn)m.panel(print(label(cn,en,'#f9e7bb','#293c4b',630)),0,height||4.392,.431,w*.62,1.27)
  place(scene,m,'wall',name,p,p.yaw)
}

// Housing over a continuous podium. Illustrated light boxes recall the scale
// of the old Elizabeth House photographs without advertising defunct shops.
function businesses(scene:T.Object3D,art:Art,p:Pose,w:number,cn='',en='') {
  const m=new Module(), n=Math.round(w/3.18),step=w/n
  const glass=frontGlass(),tile=new T.MeshLambertMaterial({map:art.shop})
  const window=windowKit(Math.floor(p.x)), wall='#a7947d'
  m.box(wall,0,19,-5,w,38,10)
  const mosaic=print(paint(224,92,c=>{
    const rnd=seeded(Math.floor(p.x))
    for(let i=0;i<7;i++)for(let j=0;j<2;j++) {
      const x=i*32,y=j*46
      c.fillStyle=['#337760','#cf9256','#972c46','#3e7791','#6c3047'][Math.floor(rnd()*5)]
      c.fillRect(x,y,31,45)
      c.fillStyle='#efe6be'
      c.beginPath();c.arc(x+15,y+15,10,0,Math.PI*2);c.fill()
      for(let k=0;k<3;k++)c.fillRect(x+5+k*3,y+28+4*k,21-6*k,2)
    }
  }))
  for(let i=0;i<n;i++) {
    const x=step*(i+.5)-w/2
    m.panel(tile,x,1.68,.039,step,2.991)
    m.panel(glass,x,1.687,.241,step-.09,2.968)
    for(const s of sides)m.box(metal,x+s*(step/2-.053),1.723,.273,.093,3.139,.479)
    m.box('#665044',x,3.239,.661,step,.283,1.48)
    m.box('!#ffdea3',x,3.069,1.104,step-.37,.075,.196)
    m.box('#ddcbb4',x,4.909,.251,step-.061,3.048,.473)
    if(i%3===1&&i<n-1)m.panel(mosaic,x,5.463,.522,step*3-.136,1.975)
    for(let k=0;k<9;k++) {
      const y=8.083+k*3.392
      if(k<3)window(m,x,y,step-.414,metal,(i+k)%3!==0)
      else m.box((k+2*i)%6?'#3c4651':'#99715c',x,y,.111,step-.434,1.73,.304)
      m.box('#baa994',x,y-1.063,.221,step,.238,.85)
    }
    m.pipe('#71695f',x-step/2,21.33,.348,.096,30.016)
  }
  m.box('#912f48',0,3.942,.523,w,1.084,.324)
  if(cn)m.panel(print(label(cn,en,'#ffe8bc','#912f48',520)),0,3.923,.701,Math.min(w-.24,8.44),1.023)
  for(const s of sides){
    const u=s*(w/2+.045)
    for(let k=0;k<9;k++)m.box(dark,u,8.083+3.391*k,-5,.068,1.901,8.6)
    m.panel(mosaic,u,4.976,-5,9.68,2.681,0,s*half)
    for(let j=0;j<3;j++) {
      const z=-1.629-j*3.31
      m.panel(tile,u,1.694,z,3.252,2.972,0,s*half)
      m.panel(glass,u+.128*s,1.694,z,3.275,2.973,0,s*half)
      m.box('#8b8378',u+.157*s,1.709,z-1.623,.399,3.243,.13)
      m.box('!#fff1cc',u+.587*s,3.141,z,.126,.061,1.641)
    }
    m.box('#873247',u+.377*s,3.348,-4.943,.984,.327,10.177)
    m.box(metal,u+.489*s,3.561,-4.926,.991,.087,10.213)
  }
  place(scene,m,'wall',cn||'flats',p,p.yaw)
}

function causewayBay(scene:T.Object3D,art:Art) {
  const stop=crossStops[1], angle=.225
  businesses(scene,art,{...local(stop,5,-8.26),yaw:stop.yaw},26,'伊 利 莎 伯 大 廈','ELIZABETH HOUSE')
  businesses(scene,art,{...local(stop,27,-9.57),yaw:stop.yaw},17.49)
  businesses(scene,art,pos(976.37,-455.81,angle+Math.PI),15.1)
  businesses(scene,art,pos(996.2,-460.77,angle+Math.PI),17.4)
  tower(scene,pos(970,-469.5,angle),22,17,14,'#78959c','Sino Plaza','信和廣場','SINO PLAZA')
  tower(scene,pos(993,-474,angle),16,18,10,'#9c9999','Percival Street')
  tower(scene,pos(996.9,-492.8,half+.2),21,13,12,'#937d72','Lockhart Road')
  tower(scene,pos(1014.94,-504.31,-half),21,12,11,'#506573','Causeway Bay Plaza 2','銅鑼灣廣場二期','CAUSEWAY BAY PLAZA 2')
  businesses(scene,art,pos(1016.52,-464.71,-half),31.5)
  businesses(scene,art,pos(1023.04,-484.33,-half),23.1)
  const m=new Module()
  m.box(floor(art,85,78),0,.018,-7,85,.314,78)
  for(const [x,z,a,len] of [[-8,-1.9,.217,62],[10,-15,half+.174,56],[-9,13,half+.22,48]]) {
    m.box('#585761',x,.183,z,len,.021,5.829,0,a)
    const axis=pos(x,z,a)
    for(let k=-len/2+2;k<len/2;k+=4){
      const p=local(axis,k,0)
      m.box('#deceae',p.x,.197,p.z,1.77,.022,.052,0,a)
    }
  }
  for(const [x,z,a] of [[-9.5,6,.226],[12.3,-3.07,.45]]) {
    const p=pos(x,z,a)
    for(let j=-3;j<=3;j++){
      const q=local(p,j*.731,0)
      m.box('#efbe53',q.x,.221,q.z,.37,.011,3.293,0,a)
    }
  }
  for(const [x,z,a,cn,en] of [[-9.6,8,-1.018,'波斯富街','Percival Street'],[14,-6,-half,'駱克道','Lockhart Road']] as const) {
    m.pipe(metal,x,1.842,z,.099,3.418)
    m.panel(print(label(cn,en,'#35363c','#eee8da',348)),x,3.303,z,2.504,.751,0,a)
  }
  for(const [x,z,a] of [[-11.73,-.29,-1.13],[-6.42,7.06,1.98],[11.89,-8.14,-1.217]]){
    m.pipe('#62625a',x,1.578,z,.103,2.992)
    m.box('#222a33',x,2.569,z,.431,.948,.289,0,a)
    const u=x+.159*Math.sin(a),v=z+.159*Math.cos(a)
    for(let i=-1;i<=1;i++)m.box(i<0?'!#59ee9e':'#4e3f37',u,2.568+i*.289,v,.236,.23,.074,0,a)
  }
  for(const z of [-5.67,-6.327,-6.97]){
    m.box('#426360',-7.326,1.142,z,.789,1.973,.611)
    for(let k=0;k<6;k++)m.box(metal,-7.736,.582+k*.18,z,.032,.073,.466)
  }
  m.box('#7f2737',-10.286,3.275,-3.678,3.11,.84,.29)
  m.panel(print(label('信和廣場','SINO PLAZA','#ffd497','#7f2737')), -10.286,3.275,-3.52,3.049,.792)
  m.box('#86695b',-11.677,1.815,-3.581,.13,3.376,.139)
  place(scene,m,'ground','Percival Street',pos(994,-468))
}

// Harbour Road's recessed colonnade and curved upper lobby face the south
// pavement. The entrance to the bridge is set into the lobby at deck height.
function convention(scene:T.Object3D,art:Art) {
  const m=new Module(), beige='#bcb2a4',glass=frontGlass('#86b4b8')
  m.box('#313d48',0,15.1,-5.7,65,30.2,10.21)
  for(let k=0;k<5;k++){
    const y=15.62+k*3.247
    m.box('#456479',0,y,-.391,65,2.753,.442)
    m.box(beige,0,y-1.503,.271,65,.51,2.199)
    for(let i=-17;i<=17;i++)m.box(metal,i*1.822,y,-.087,.079,2.723,.082)
  }
  m.box(beige,0,13.605,2.921,65,1.62,8.122)
  m.box(dark,0,12.741,5.416,61,.153,.375)
  m.box(beige,0,5.936,2.31,65,.963,5.822)
  for(let i=-5;i<=5;i++){
    m.pipe('#dfdcd1',i*5.83,2.764,3.154,.91,5.539)
    m.pipe('#797674',i*5.83,.414,3.154,1.019,.831)
    for(const z of [1.607,3.384,4.441])m.pipe('!#ffdfa7',i*5.83+1.431,5.403,z,.178,.084)
  }
  for(let i=-16;i<=16;i++){
    const u=i*1.966,v=2.798*Math.cos(.161*u)+1.243
    const a=Math.atan(.45*Math.sin(.161*u))
    m.box('#53737b',u,9.492,-.32,1.992,5.992,.142)
    for(let j=0;j<5;j++)m.box('!#ffdb95',u,12.466,j*.66,.095,.059,.099)
    m.panel(glass,u,9.498,v,2.169,6.063,0,a)
    m.box('#394547',u,9.514,v+.019,.066,6.041,.084)
  }
  // A projecting, glazed pair of upper doors at the end of the public bridge.
  m.box('#626763',-12,6.282,2.602,8.58,.524,5.377)
  m.box('#aeaca1',-12,10.671,3.085,8.673,.457,6.214)
  for(const s of sides) {
    m.box('#9e9991',-12+s*3.927,8.628,2.176,.727,4.22,5.669)
    m.box('#263d4a',-12+s*1.786,8.497,3.176,3.528,3.858,.179)
    m.box('#baaea2',-12+s*1.62,6.696,4.032,3.076,.093,1.446)
    for(let j=0;j<3;j++)m.box('!#f9e5c3',-12+s*(.627+j*1.067),10.401,3.431,.604,.065,1.71)
    for(let i=0;i<2;i++) {
      const u=-12+s*(.895+1.806*i)
      m.panel(glass,u,8.097,4.799,1.752,3.137)
      m.box(metal,u,8.021,4.83,.084,3.082,.106)
      m.box('#b2986d',u-s*.224,7.694,4.935,.069,.666,.089)
      m.box('#dece88',u,7.976,4.908,1.713,.08,.057)
    }
  }
  m.panel(print(label('港 灣 道 入 口','HARBOUR ROAD ENTRANCE','#f3ebd9','#4b5254',566)),-12,9.968,4.879,6.882,.932)
  m.panel(print(label('香 港 會 議 展 覽 中 心','HONG KONG CONVENTION AND EXHIBITION CENTRE','#f8f2df','#8a8076',896)),0,7.157,4.252,15.993,1.241)
  for(const s of sides) {
    m.box(beige,26.22*s,6.49,1.84,10.11,12.982,4.779)
    planter(m,10.834*s,.22,5.72,7.627)
    for(let i=0;i<5;i++) {
      const x=(18.13+i*2.273)*s
      m.pipe(metal,x,5.381,7.1,.092,10.24)
      m.box(['#aa353a','#b9d2ca','#8a9fab','#d5a84c','#3a849b'][i],x,9.403,7.759,.046,1.532,1.412,.03,0,-.14)
    }
  }
  const arch=new T.TorusGeometry(.5,.15,6,13,Math.PI*1.41)
  m.add(arch,'#536060',11,1.994,6.156,3.32,2.816,3.885,.18,.38,.08)
  place(scene,m,'wall','HKCEC',pos(912,-52),half)
  tower(scene,pos(917,-92,half),31,15,15,'#767783','Convention Plaza')
  tower(scene,pos(919,-5,half),28,18,18,'#668796','Harbour Road')
  tower(scene,pos(954,-69,-half),28,20,21,'#94705d','Central Plaza','中 環 廣 場','CENTRAL PLAZA')
  tower(scene,pos(965,-28,Math.PI),27,14,16,'#7c919b','Gloucester Road')
  tower(scene,pos(965,-46,0),22,19,13,'#94705d','Wan Chai')
  for(const s of sides)for(let i=0;i<4;i++) {
    const x=996+i*31,z=-35+(x-1000)*.052
    tower(scene,pos(x,z+s*(12.64+(i%2)*2.78),s>0?Math.PI:0),23.91,12,11+i,
      ['#7f8a88','#94705d','#958276','#536a7c'][i],'O’Brien Road')
  }
  tower(scene,pos(1044,-65,.056),32,13,13,'#877566','O’Brien Road, east return')
  // The station head is embedded in the south end of the O'Brien corridor.
  businesses(scene,art,pos(1117.013,-29,-half),31.832)
  for(const s of sides)tower(scene,pos(1104,-28+s*9.435,s>0?Math.PI:0),20,10,13,
    s>0?'#776c66':'#7d8a90','Hennessy Road')
  const base=new Module()
  base.box('#77716b',0,3.263,0,8.36,6.533,7.413)
  for(const s of sides) {
    base.box('#41515c',0,3.441,s*3.714,8.17,4.995,.086)
    for(let j=-2;j<=2;j++)base.box(metal,j*1.504,3.441,s*3.767,.115,5.317,.132)
    base.box('#e6dfd1',0,6.27,s*3.642,8.391,.484,.641)
  }
  base.box(floor(art,35,34),-1,.038,0,35,.317,34)
  place(scene,base,'station','O’Brien Road landing',pos(1110.12,-28.85))
  const roads=new Module()
  for(const [x,z,w] of [[64,1,23],[93,0,7],[116,-2,6]]) {
    roads.box('#51545a',x,-.021,z,w,.035,114)
    for(const s of sides)for(let j=-6;j<=6;j++)
      roads.box('#e4d8ba',x+w*.211*s,.006,z+j*8,.115,.013,3.682)
  }
  for(let i=-5;i<=5;i++){
    const z=i*7.927
    if(!i)continue
    roads.pipe('#775d46',64,3,z,.343,6)
    for(let j=0;j<9;j++) {
      const a=j*.698
      roads.add(crown,j%2?'#3b805f':'#799651',64+Math.sin(a),6.213,z+Math.cos(a),.929,.667,3.113,.36,a)
    }
  }
  roads.box(floor(art,28,74),20,.015,-18,28,.31,74)
  place(scene,roads,'ground','Gloucester double carriageway',pos(944,-36))
}

function centralPier(scene:T.Object3D,art:Art) {
  const m=new Module(),roof='#427a76',cream='#e0d5ba',a=1.04
  const blue='#375866'
  m.box(floor(art,59,33),0,.074,-1.706,59,.24,33)
  m.box('#414243',0,-.565,-21,22,1.4,33)
  for(const s of sides) {
    for(let k=0;k<9;k++){
      const v=-5-3.851*k
      m.pipe('#373c41',s*10.73,-.49,v,.612,1.624)
      m.pipe(cream,s*10.519,5.31,v,.52,10.509)
      for(const y of [1.107,5.819,10.283])m.pipe('#a8a999',s*10.519,y,v,.765,.463)
      m.box(blue,s*9.942,7.724,v,.268,3.61,3.712)
    }
    m.box(roof,s*5.495,12.009,-20.471,11.494,.388,31.74,0,0,-.252*s)
    m.box(cream,s*5.471,11.929,-4.463,11.462,.4,.369,0,0,-.252*s)
  }
  for(const y of [5.697,10.498]){
    m.box(cream,0,y,-20.471,22.03,.542,31.73)
    m.box(green,0,y+.206,-4.523,22.497,.212,.439)
  }
  m.box('#455862',0,5.274,-9.462,19,10.58,4.73)
  for(let i=-3;i<=3;i++) {
    m.pipe(white,i*3.497,5.216,-4.903,.427,10.221)
    m.pipe('#918c79',i*3.497,.709,-4.903,.71,1.131)
    m.pipe('!#ffda96',i*3.391,5.342,-5.613,.5,.176)
    m.box('#304943',i*3.135,6.466,-4.84,3,.89,.061)
    m.box('#c6bea8',i*3.135,6.962,-4.84,3.181,.1,.111)
    if(i!==0)m.box('#25343e',i*2.61,2.076,-6.84,.093,3.939,.552)
  }
  for(const s of sides)for(let j=0;j<3;j++) {
    const u=(j*2.871+1.431)*s
    m.box('#496463',u,2.404,-6.77,2.638,3.711,.108)
    for(let k=0;k<4;k++)m.box('#b0b5a6',u-.927+k*.617,2.15,-6.657,.077,3.261,.092)
    m.box(green,u,1.508,-6.561,2.62,.33,.163)
    m.box('!#ecc188',u,3.852,-6.651,2.179,.448,.154)
    m.pipe('#ccb684',u,1.563,-6.231,.063,.748)
  }
  for(let k=-21;k<=21;k++) {
    const x=k*.492,height=2.716-.249*Math.abs(x)
    m.box(Math.abs(x)<2.35&&height>1.95?blue:cream,x,10.589+height/2,-4.923,.493,height,.326)
  }
  m.panel(print(label('中 環 7 號 碼 頭','CENTRAL PIER No. 7','#2c5145','#e3d8bf',628)),0,4.582,-4.529,8.46,1.309)
  for(const s of sides)sign(m,'尖沙咀','Tsim Sha Tsui',s*6.981,3.582,-4.658,2.811,1.017)
  // An eight-point brass compass set in the tiled approach.
  m.box('#5a5043',0,.228,0,1.183,.016,1.183)
  for(let i=0;i<4;i++)m.box('#ccac66',0,.241,0,.092,.031,1.061,0,i*Math.PI/4)
  for(const s of sides)planter(m,s*8.671,.193,2.944,6.047,true)
  place(scene,m,'pier','Central Pier No. 7',pier7,a)
  const hall=new Module()
  for(let i=0;i<9;i++){
    const x=i*4.263-6
    hall.box('#d2c9b5',x,4.3,-5.42,4.269,8.438,1.729)
    for(const s of sides){
      const z=s*3.85
      if(i>3)hall.pipe(white,x,3.551,z,.414,7.221)
      hall.box(roof,x,7.592,z*.591,4.267,.217,3.251,.278*s)
      hall.box('!#fbda91',x,4.555,z,.404,.121,.173)
    }
    hall.box('#518188',x,8.123,0,4.273,.16,1.831)
    hall.box(metal,x,6.851,0,.091,.113,7.841)
  }
  place(scene,hall,'roof','Pier upper concourse',local({...pier7,yaw:a},11.698,1.191),a).position.y=4.3
  const clock=new Module()
  clock.box(cream,0,8.272,0,4.087,16.545,4.088)
  clock.box(green,0,16.521,0,4.652,.463,4.651)
  clock.add(new T.ConeGeometry(.5,1,4),roof,0,18.088,0,6.24,2.923,6.24,0,Math.PI/4)
  clock.pipe(green,0,20.034,0,.069,1.583)
  for(const s of sides) {
    clock.pipe(dark,0,13.664,s*2.08,2.931,.072,half)
    clock.pipe('!#ffe4b4',0,13.664,s*2.135,2.734,.056,half)
    for(let j=0;j<12;j++){
      const r=j*Math.PI/6
      clock.box(dark,1.112*Math.sin(r),13.664+1.112*Math.cos(r),s*2.174,.068,.151,.058,0,0,-r)
    }
    clock.box(dark,-.247,13.992,s*2.2,.078,.836,.04,0,0,.664)
    clock.box(dark,.467,13.874,s*2.2,.083,1.113,.04,0,0,-1.136)
  }
  place(scene,clock,'wall','clock tower',local({...pier7,yaw:a},23.35,-2.732),a)
}

function central(scene:T.Object3D,art:Art) {
  centralPier(scene,art)
  const m=new Module(),a=half-.4636
  const glass=frontGlass('#9dd0ce')
  m.box('#39545c',0,13,-8.417,44,26,15.874)
  m.box('#9ea9a5',0,5.12,4.137,33,10.238,11)
  m.box(floor(art,32,11),0,10.504,4.137,33,.539,11)
  for(let i=-10;i<=10;i++) {
    m.box('#689696',2.047*i,15.953,-.441,2.009,15,.13)
    m.panel(glass,2.047*i,16.109,-.226,1.98,15.206)
    m.box(metal,2.047*i-1,16.229,-.106,.076,15.481,.079)
  }
  for(let j=0;j<7;j++)m.box(metal,0,10.475+j*2.109,-.091,43,.061,.109)
  m.box('#334b54',0,14.996,.076,9.087,8.424,.191)
  for(const s of sides) {
    m.box('#b5bfbf',s*4.727,14.852,.61,.482,8.437,1.681)
    m.box('#385c64',s*2.048,12.884,.296,3.983,4.17,.118)
    m.box(metal,s*1.49,12.204,.452,.062,.939,.148)
    planter(m,s*9.323,10.785,6.872,6.413,true)
  }
  for(let i=-6;i<=6;i++) {
    m.box('#82acaf',i*1.801,15.309,2.471,1.736,.111,5.311,.089)
    m.box(metal,i*1.801+.9,15.291,2.518,.127,.288,5.29,.089)
    m.box('!#fce8c6',i*1.801,15.151,1.916,.14,.107,2.368,.089)
  }
  const logo=paint(384,94,c=>{
    for(const [i,tint] of ['#d84353','#e5c954','#4d9eab'].entries()){
      c.strokeStyle=tint;c.lineWidth=6;c.beginPath();c.moveTo(18,28+18*i)
      c.bezierCurveTo(77,29+9*i,65,14+11*i,112,49+14*i);c.stroke()
    }
    c.fillStyle='#f4f5ee';c.font='60px sans-serif';c.fillText('ifc mall',117,67)
  })
  m.panel(print(logo),0,16.447,.248,6.323,1.587)
  place(scene,m,'wall','IFC mall',pos(611,553),a)
  // Raised shopping terrace, carried by a lower retail podium. Keep it
  // separate from the facade so turning towards the stairs retains the deck.
  const podium=new Module()
  podium.box('#789698',0,5.22,19.432,26.992,10.46,22.942)
  podium.box(new T.MeshLambertMaterial({map:repeated(granite(),10,8)}),0,10.553,19.582,27.558,.432,23.305)
  podium.box('#466774',0,7.26,30.929,26.736,4.694,.176)
  for(let i=-8;i<=8;i++)podium.box(metal,i*1.593,7.326,31.103,.086,4.723,.327)
  for(const s of sides) {
    planter(podium,8.15*s,10.771,30.127,9.09,true)
    for(let i=0;i<3;i++)palm(podium,11.64*s,11.08+8.62*i,10.771)
    for(let j=0;j<5;j++) {
      const z=11.472+3.93*j
      podium.box('#75634d',s*5.431,11.337,z,.65,1.146,2.475)
      podium.box('#aa805c',s*5.169,11.217,z,.624,.096,2.457)
    }
  }
  place(scene,podium,'station','IFC terrace',pos(611,553),a)
  tower(scene,pos(586,564,.03),29,22,25,'#7097a2','Two IFC')
  tower(scene,pos(629,531,Math.PI),27,14,13,'#65879a','Man Yiu Street')
  tower(scene,pos(640,613,2.358),23,16,17,'#8b9094','Exchange Square')
  tower(scene,pos(676,617,2.358),18,13,21,'#567182','Exchange Square')
  tower(scene,pos(679,577,-.87),23,13,17,'#68747c','Connaught Place')
  tower(scene,pos(682,539,-half),27,17,8,'#94705d','Connaught Place')
  tower(scene,pos(721,607,-half),33,16,13,'#a48c73','Connaught Road Central')
  tower(scene,pos(728,641,-half),32,14,17,'#73838b','Connaught Road Central')
  tower(scene,pos(707,644,Math.PI),21,11,19,'#496878','Pedder Street')
  const ground=new Module()
  ground.box(floor(art,96,80),0,.053,0,96,.241,80)
  ground.box('#575b63',15,.18,-12,10,.016,83)
  for(let j=-5;j<=5;j++)ground.box('#e2e0be',15,.191,j*6,.1,.012,2.437)
  for(let j=0;j<8;j++)planter(ground,-18,.18,j*7-30,5)
  place(scene,ground,'ground','Exchange Square',pos(684,609))
}

export function island(scene:T.Object3D,art:Art) {
  paths(scene,art)
  causewayBay(scene,art)
  convention(scene,art)
  central(scene,art)
  return islandLife(scene,art)
}
