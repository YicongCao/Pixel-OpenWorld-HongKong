import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { stopPole, vegetation } from './avenue'
import { gap, local, type Point, type Pose } from './road'
import { atICC, driveHeight, earlyStops, iccLink, kowloonLane, kowloonPaths, kowloonRamps, sky, terrace } from './kowloonDriveLayout'
import { ground } from './walk'

const pi = Math.PI, sides = [-1,1]
const concrete = '#a19b8c', steel = '#a9c0be', rail = '#597482', snow = '#e3e5dc'
const shrub = new T.IcosahedronGeometry(.5, 0)
const icc = earlyStops[4]
type Vertex = Point & { y?: number }
type Section = Pose & { y: number }
type Surface = T.Material | string
const deck = (p: Pose): Section => ({ ...p, y: driveHeight(p.x, p.z, p.yaw) })
const shifted = (p: Section, u: number, v: number, up = 0): Section =>
  ({ ...local(p, u, v), yaw: p.yaw, y: p.y + up })
const level = (p: Vertex) => p.y ?? ground

// The roll follows the grade relative to the local X axis. On a tilted span,
// the outside edge and the inside edge have separate lengths and rail angles.
function span(m: Module, a: Vertex, b: Vertex, surface: Surface, width: number, h: number, up: number, lap = .025) {
  const dz = b.z - a.z, dx = b.x - a.x, dy = level(b) - level(a)
  m.box(surface, (a.x+b.x)/2, (level(a)+level(b))/2 + up, (a.z+b.z)/2,
    Math.hypot(dx,dz,dy)+lap, h, width, 0, Math.atan2(-dz, dx), Math.atan2(dy, gap(a,b)))
}
function ribbon(m: Module, path: Section[], surface: T.Material, v0: number, v1: number, y0: number, y1=y0, period=5) {
  const positions: number[] = [], uv: number[] = [], indices: number[] = []
  let dist = 0
  for (const [i,p] of path.entries()) {
    const a = local(p,0,v0), b = local(p,0,v1)
    if (i) {
      const k = i*2
      indices.push(k-2,k-1,k, k,k-1,k+1)
      dist += gap(path[i-1],p)
    }
    positions.push(a.x,p.y+y0,a.z,b.x,p.y+y1,b.z)
    uv.push(dist/period,0,dist/period,Math.hypot(v1-v0,y1-y0)/period)
  }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  const mesh = new T.Mesh(geom,surface)
  mesh.receiveShadow = true
  m.root.add(mesh)
}

function roadbed(scene: T.Object3D, art: Art) {
  const stone = new T.MeshLambertMaterial({color:'#c5beb2', side:T.DoubleSide})
  const paving = new T.MeshLambertMaterial({map:repeated(art.paving,1,1)})
  const asphalt = new T.MeshLambertMaterial({map:repeated(art.asphalt,1,1)})
  const paint = new T.MeshLambertMaterial({color:'#efe6cc'})
  const m = new Module()
  const route = [...kowloonLane,...[-40, -14, 4, 20].map(x=>atICC(x,3)),iccLink[0]].map(deck)
  // Avoid a pavement across the Nathan Road mouth and across the Austin merge.
  const start = route.findIndex(p=>p.z > -175)
  ribbon(m,route,asphalt,-3,8.8,.006)
  ribbon(m,iccLink.map(deck),asphalt,-3.41,3.42,.017)
  const stretch = route.slice(start)
  for (const s of sides) {
    const v = 2.9+s*5.9, outer = v + s*2.25
    ribbon(m,stretch,stone,v,v,.006,ground-.018)
    ribbon(m,stretch,paving,Math.min(v,outer),Math.max(v,outer),ground-.018,ground-.018,3.4)
    ribbon(m,stretch,paint,v-s*.22-.05,v-s*.22+.05,.019)
    const viaduct = stretch.filter(p=>p.x >= -855 && p.x <= -647 && p.z > 175)
    ribbon(m,viaduct,stone,outer,outer,-1.17,ground-.018)
    for (let i=1;i<viaduct.length;i++) {
      const a=shifted(viaduct[i-1],0,v+s*.44), b=shifted(viaduct[i],0,v+s*.44)
      span(m,a,b,concrete,.44,.7,.53)
      for (const up of [.91,1.17]) span(m,a,b,up>1?steel:rail,.106,.12,up)
      m.box(rail,a.x,a.y+.96,a.z,.095,.43,.094,0,a.yaw)
      if (i%3===1) m.box('!#ffc24d',a.x,a.y+.81,a.z,.18,.105,.47,0,a.yaw)
    }
  }
  let distance=0, mark=4, lamp=9, column=0
  for (let i=start+1;i<route.length;i++) {
    const a=route[i-1], b=route[i], len=gap(a,b)
    while(mark<distance+len) {
      const p=shifted(a,mark-distance,2.9)
      const q=shifted(p,2.9,0)
      span(m,deck(p),deck(q),'#f1e6d2',.12,.009,.023)
      mark+=6.9
    }
    if (b.y>1.6) {
      const u=shifted(a,0,2.9),v=shifted(b,0,2.9)
      span(m,u,v,'#66665d',15.9,1.07,-.59,.19)
      for(const edge of [-5.4,0,5.4]) span(m,shifted(u,0,edge),shifted(v,0,edge),concrete,.54,.36,-1.22,.17)
      if (distance>column && v.y>3.4) {
        m.box('#8e887e',v.x,v.y/2-.66,v.z,2.16,v.y-1.28,3.26,0,v.yaw)
        m.box(concrete,v.x,v.y-1.74,v.z,3.15,1.12,11.3,0,v.yaw)
        column=distance+19
      }
    }
    if(distance>lamp && b.x < -382) {
      const s= Math.floor(distance/22)%2 ? 1 : -1
      const p=shifted(b,0,2.9+s*7.34), q=shifted(p,0,-s*1.21), r=shifted(p,0,-s*2.23)
      m.pipe('#566168',p.x,p.y+4.31,p.z,.17,8.62)
      m.pipe('#798582',p.x,p.y+1.21,p.z,.25,2.17)
      m.box(steel,q.x,p.y+8.81,q.z,.114,.137,2.65,s*.24,p.yaw)
      m.box('#455257',r.x,p.y+9.11,r.z,.48,.16,.97,0,p.yaw)
      m.box('!#ffe4b7',r.x,p.y+9.012,r.z,.355,.055,.83,0,p.yaw)
      lamp=distance+22
    }
    distance+=len
  }
  // Ground well below both carriageways; no implied pedestrian crossings.
  m.box('#958e80',-1002,-.61,7,171,1,463)
  m.box('#808d72',-753,-.61,219,524,1,236)
  m.box('#9f998c',-416,-.61,264,251,1,248)
  m.box('#979286',-280,-.61,374,126,1,86)
  m.finish(scene,'kowloon · carriageway')
}

// Older street blocks give way to the Olympic estate towers and the open
// interchange. Recessed shops are closed shutters, with no inferred tenants.
function buildings(scene:T.Object3D,art:Art) {
  const rnd = seeded(240117)
  const profiles = [
    ['#cdad8d','#264855','#dec8a4','#b8533f'],
    ['#9caba4','#294859','#c3cebf','#306658'],
    ['#b8937e','#3c4854','#dfbb9b','#824741'],
    ['#ccc3a8','#395565','#e1dcc4','#3e6d7f'],
  ]
  const atlas = (skin: string[], id:number) => {
    const map = paint(128,384,c=>{
      const r = seeded(133+id)
      const rect=(color:string,x:number,y:number,w:number,h:number)=>{
        c.fillStyle=color
        c.fillRect(x,y,w,h)
      }
      rect(skin[0],0,0,128,384)
      for(let y=0;y<384;y+=24) {
        rect('#514844',0,y+22,128,2)
        rect(skin[2],0,y+20,128,2)
        for (let x=2;x<123;x+=18) {
          rect(skin[1],x,y+4,15,14)
          rect(r()<.15?'#d8b484':r()<.6?'#628892':'#506571',x+2,y+5,12,11)
          rect(skin[2],x+8,y+4,1,14)
          if(r()<.35) rect(skin[2],x+1,y+4,13,2+Math.floor(r()*7))
          if (r()<.28) {
            rect('#555353',x+7,y+14,9,6)
            rect('#cbc9b6',x+7,y+13,8,5)
            rect('#666963',x+11,y+14,3,3)
          }
        }
      }
    })
    return new T.MeshLambertMaterial({ map })
  }
  const skins = profiles.map(atlas)
  const {tree}=vegetation(art)
  const blocks=Array.from({length:7},()=>new Module())
  let dist = 0, next = 31, plant = 46
  for(let i=1;i<kowloonLane.length;i++) {
    const p = kowloonLane[i]
    dist += gap(kowloonLane[i-1],p)
    const group = blocks[Math.floor(dist/172)]
    const old = dist<152, outlet=dist<348
    if (dist>plant && (dist<490 || dist>828) && p.x<-390) {
      plant=dist+8.7+rnd()*6
      for(const s of sides) {
        const a=local(p,0,2.9+s*(8.5+rnd()))
        if (a.z < -153 || (a.z>252 && a.x>-500 && a.x<-440)) continue
        tree(group,a.x,a.z,i*3+s)
      }
    }
    if(dist<next || p.x>-378 || p.x>-508 && p.x<-415) continue
    const w=old?11+5*rnd():17+6*rnd()
    next=dist+w+(old?.6:4.3+rnd()*8.3)
    for (const side of sides) {
      const far = dist>486 && dist<846
      if (far && rnd()<.41) continue
      if (side<0 && (p.z < -119 || p.x>-421 && p.z>228)) continue
      const id = Math.floor(rnd()*4)
      const [body,glass,trim,band] = profiles[id]
      // +local Z always faces the street.
      const depth=old ? 10.4:17, height=(old?21:outlet?33:49)+rnd()*(old?14:33)
      const edge=old?11:far?59:16
      const q={...local(p,0,2.9+side*edge),yaw:p.yaw+(side>0 ? pi:0)}
      const put=(surface:Surface,u:number,y:number,v:number,width:number,h:number,d:number)=>{
        const a=local(q,u,v)
        group.box(surface,a.x,y,a.z,width,h,d,0,q.yaw)
      }
      put(body,0,height/2,-depth/2,w,height,depth)
      put(skins[id],0,(height+4.9)/2,.021,w-.3,height-4.9,.055)
      put(trim,0,height+.31,-depth/2,w+.54,.63,depth+.39)
      put(glass,-w*.19,height+1.35,-depth*.43,w*.36,2.14,depth*.42)
      for(const s of sides){
        put(trim,s*(w/2-.36),height/2,.19,.69,height,.52)
        put(glass,s*(w/2+.062),height*.51,-depth*.51,.136,height*.91,depth*.35)
        put(trim,s*(w/2+.18),height*.51,-depth*.48,.219,height*.92,.86)
        if (!old) put(trim,s*w*.26,height*.5,.27,.68,height,.89)
      }
      if(far)continue
      put(glass,0,2.25,.023,w-.62,4.47,.13)
      put(trim,0,4.78,.55,w+.31,.44,1.51)
      for(let j=-2;j<=2;j++) {
        put(body,j*w*.19,2.24,.84,.346,4.53,.53)
        if(j===2)continue
        const x=(j+.5)*w*.19
        put(j%2?'#596767':'#696663',x,1.57,.26,w*.19-.29,2.97,.095)
        for(let k=0;k<8;k++)put('#858a84',x,.37+k*.322,.33,w*.19-.33,.045,.063)
        put((i+j)%3?band:glass,x,3.73,.72,w*.19-.06,.97,.89)
        put('!#d7c59b',x,3.1,.84,1.3,.075,.099)
      }
      for(let y=6.5;y<Math.min(30,height-2);y+=3.5) {
        if(old) {
          const u=rnd()>.48?-w*.39:w*.39
          put('#b7b29c',u,y,.48,1.06,.82,.96)
          put('#605f52',u+.13,y,.97,.55,.59,.045)
        }
        if(!old || rnd()<.56) {
          put(trim,0,y-1.36,.57,w*.69,.136,1.16)
          put(steel,0,y-.72,1.08,w*.69,.05,.059)
          for(let x=-w*.32;x<w*.33;x+=1.98) put(rail,x,y-1.04,1.08,.063,.66,.063)
        }
      }
      if(!old) continue
      // Shaded produce stalls and shuttered shopfronts. There are no
      // made-up neon tenants on the side streets.
      if(rnd()<.62) {
        for(let j=-5;j<=5;j++) {
          const u=j*w*.077
          put(j%2?band:'#e4ce9d',u,3.12,1.57,w*.078,.19,1.91)
          put(j%2?band:'#e4ce9d',u,2.94,2.45,w*.078,.41,.127)
        }
        put('#795d3e',0,.51,1.53,w*.66,.99,1.2)
        for(let j=-4;j<=4;j++) {
          const a=local(q,j*w*.07,1.59)
          group.add(shrub,['#cd6741','#e2c763','#718849'][(j+5)%3],a.x,1.12,a.z,.87,.44,.87)
        }
      } else {
        put('#314546',w*.29,6.72,1.01,.086,1.88,1.98)
        put('#d9b96f',w*.29,6.73,1.91,.17,1.58,.17)
        for(let j=-2;j<=2;j++)put(j%2?band:'#d2c6a1',j*.78,6.34,1.33,.57,1.29,.055)
      }
    }
  }
  for(const [i,b] of blocks.entries()) b.finish(scene,'kowloon · roadside '+i)
}

function interchange(scene:T.Object3D) {
  const m = new Module()
  const ramp = (points:number[][], width:number) => {
    const line=points.map(([x,z,y])=>({x,z,y}))
    for(let j=1;j<line.length;j++) {
      const a=line[j-1], b=line[j], yaw=Math.atan2(a.z-b.z,b.x-a.x)
      span(m,a,b,concrete,width,1.19,-.67,.68)
      span(m,a,b,'#595857',width-.22,.2,-.08,.66)
      span(m,a,b,'#6f736f',width-1.23,.33,-1.34,.56)
      const side=(v:number,h:number,color:string,w:number,d:number)=>{
        span(m,shifted({...a,yaw},0,v),shifted({...b,yaw},0,v),color,w,d,h,.53)
      }
      for (const s of sides) {
        side(s*(width/2-.34),.32,'#859599',.44,.69)
        side(s*(width/2-.36),.9,steel,.12,.13)
        side(s*(width/2-.84),.039,'#ede3cd',.16,.028)
        for(let k=0;k<gap(a,b);k+=2.46) {
          const p=local({...a,yaw},k,s*(width/2-.36))
          m.box(rail,p.x,a.y+(b.y-a.y)*k/gap(a,b)+.77,p.z,.08,.36,.12,0,yaw)
        }
      }
    }
    for(const {x,z,y} of line) {
      m.box('#988f83',x,y/2-1,z,2.42,y-1.98,2.46)
      m.box('#878176',x,y-1.92,z,4.7,1.17,4.42)
      m.box('#675f55',x,y-2.13,z,4.77,.25,4.49)
    }
  }
  ramp([[-1050,-43,9.4],[-1017,-36,9.4],[-980,-29,9.4],[-942,-25,9.4]],10.2)
  ramp([[-924,134,8],[-898,172,8],[-875,194,8],[-839,219,9.1],
    [-804,232,10.2],[-754,239,11.1],[-712,247,11.6],[-686,256,12.1]],8.6)
  ramp([[-726,134,9.6],[-713,163,10.4],[-703,193,11.6],[-691,236,12.7],
    [-675,268,13.8],[-644,293,13.8]],10.6)
  ramp([[-735,267,10.6],[-699,261,10],[-665,249,9.8],[-630,232,9.5],
    [-589,204,9.1],[-546,165,8.9]],8.6)
  m.finish(scene,'kowloon · bridge · Yau Ma Tei')
  const signs=new Module()
  for(const [index,tc,en] of [[20,'亞皆老街','Argyle Street'],[106,'櫻桃街','Cherry Street'],
    [248,'連翔道','Lin Cheung Road'],[426,'雅翔道','Nga Cheung Road']] as const) {
    const p=deck(kowloonLane[index])
    const q=shifted(p,0,-4.15), centre=shifted(q,0,3.51)
    signs.pipe('#66797b',q.x,q.y+3.81,q.z,.245,7.62)
    signs.box(steel,centre.x,centre.y+7.6,centre.z,.19,.21,7.4,0,p.yaw)
    const board=shifted(centre,-.13,0)
    signs.box(rail,centre.x,centre.y+7.01,centre.z,.16,1.61,5.1,0,p.yaw)
    signs.panel(print(label(tc,en,'#f6fbec','#17497b')),board.x,board.y+7.01,board.z,5,1.51,0,p.yaw-pi/2)
  }
  signs.finish(scene,'kowloon · route boards')
}

// The front door and queue are in the station frame. Keep a clear pavement
// behind both lines, including the last passenger walking off the rear door.
function forecourt(scene:T.Object3D,art:Art) {
  const m=new Module(), base='#354546', rand=seeded(331), {tree}=vegetation(art)
  const slabs=new T.MeshLambertMaterial({map:repeated(art.paving,19,3),color:'#d8ccc3'})
  m.box('#a4998f',-3.7,.089,-6.4,66.6,.178,12.81)
  m.panel(slabs,-3.7,ground-.013,-6.38,66.6,12.76,-pi/2)
  for(let i=-35;i<=28;i++) {
    m.box('#c9b49f',i,ground-.003,-.116,.992,.016,.219)
    if(i>=-7 && i<=3) m.box('#efbc50',i,ground+.006,-.36,.956,.023,.198)
    else {
      m.box('#466062',i,ground+.58,-.21,1.02,.065,.072)
      m.box('#849795',i,ground+1.06,-.21,1.02,.055,.084)
      m.box('#536e69',i+.5,ground+.55,-.21,.079,1.1,.078)
    }
  }
  const pole=new Module()
  stopPole(pole,1.65,-.54,icc.x,icc,['雅翔道','Nga Cheung Road'])
  pole.finish(scene,'kowloon · ICC post',icc.x,icc.z,icc.yaw)
  for(const x of [-31,-20,1,8,19,26]) {
    const z=-6.51
    m.box('#776e63',x,ground+.26,z,4.64,.52,1.61)
    m.box('#d8d4c7',x,ground+.57,z,4.74,.13,1.71)
    for(let j=0;j<13;j++) {
      const u=x+j*.32-1.9
      m.add(shrub,j%3 ? '#668051':'#466442',u,ground+.84,z,.93,.65+rand()*.48,1.18,0,u)
      if(rand()>.4)m.add(shrub,j%2?'#e29d71':'#dfa4a1',u,ground+1.12,z+.3,.31,.24,.28)
    }
    if(Math.abs(x)>16)tree(m,x,-8.52,x+13)
    if(x<0 || x>11) {
      for(const s of sides)m.box(base,x+s*.9,.51,-5.87,.21,.55,.48)
      for(let j=0;j<3;j++)m.box('#aa7655',x,.806,-5.97+j*.148,2.36,.08,.129)
    }
  }
  for(const u of [-32,-22,17,28]) {
    m.box('#557072',u,2.59,-6.38,.16,5.18,.17)
    m.box(steel,u,5.25,-6.12,.42,.125,.93)
    m.box('!#ffe6bb',u,5.17,-6.12,.31,.056,.88)
  }
  m.finish(scene,'kowloon · ICC station',icc.x,icc.z,icc.yaw)
}

function tower(scene:T.Object3D) {
  const anchor=atICC(4,-31)
  const m=new Module()
  const glass=['#5d90a1','#598599','#618c9d','#628b9d']
  const edge=['#7da4af','#83a4ad','#6b98ad','#79a2b8']
  // Re-entrant corner slots, shingled low-level glass and receding setback.
  function side(s:number, u:number, y:number, v:number, w:number, h:number, d:number, color:string, slope=0) {
    m.box(color,u,y,s*v,w,h,d,-s*slope)
    m.box(color,s*v,y,u,d,h,w,0,0,s*slope)
  }
  m.box('#426474',0,60,0,18.75,120,18.75)
  for(let i=0;i<50;i++) {
    const base=10.4+i*2.22
    const r=12.5-i*.025+Math.max(0,7-i)**2*.041
    const tilt=.018+Math.max(0,7-i)*.063
    for(const s of sides) {
      side(s,0,base+1.09,r,17.43,2.37,.54,glass[i%4],tilt)
      side(s,0,base+2.21,r-.14,17.62,i%11?.063:.68,.51,i%11?'#82a6af':'#a0bcc5')
      for(const t of sides) {
        side(s,t*9.49,base+1.09,r-.93,1.48,2.33,1.12,edge[i%4],tilt)
        side(s,t*10.74,base+1.09,r-2.03,1.17,2.29,1.19,'#82a3ac',tilt)
      }
    }
  }
  for(const s of sides) {
    for(let j=-9;j<=9;j++) {
      side(s,j*.94,73.6,12.087,.071,94.25,.091,'#bad0ce',.011)
      for(let i=0;i<7;i++){
        const r=12.81-i*.025+(7-i)**2*.041
        side(s,j*.94,11.51+i*2.22,r,.071,2.52,.113,'#b8cfce',.03+(7-i)*.063)
      }
    }
  }
  m.box('#516d7b',0,121.56,0,20.1,1.73,20.1)
  for(const s of sides) side(s,0,122.9,9.75,20.27,1.35,.35,'#8db1c1')
  m.finish(scene,'kowloon · International Commerce Centre',anchor.x,anchor.z,anchor.yaw)

  const base=new Module()
  const glassTone=['#234450','#2e515e','#325963','#385965']
  base.box('#476b76',0,5.19,0,39.5,10.38,30.9)
  for(let j=-12;j<=12;j++) {
    const x=j*1.55
    base.box(glassTone[(j+12)%4],x,5.8,15.61,1.54,10.45,.28)
    base.box('#a1b9ba',x-.77,5.73,15.99,.124,10.82,.17)
    for(let k=0;k<5;k++)base.box('#829b9a',x,1.16+k*2.13,16.04,1.53,.057,.09)
    base.box('!#efca90',x,4.81,16.11,1.24,.076,.082)
  }
  for(let i=0;i<9;i++) {
    const h=9.51+i*.31
    base.box(i%2?'#87a1a7':'#6591a0',0,h,16.45-i*.31,34-i*.9,.39,.56)
  }
  for(const s of sides) {
    base.box('#c0bbb0',s*17.26,5.64,16.32,.83,11.26,.89)
    for(let j=0;j<8;j++) {
      base.box('#345367',s*19.87,5.28,11-j*3.42,.25,9.93,3.36)
      base.box('#abc9c7',s*20.05,5.28,9.37-j*3.42,.25,9.93,.1)
    }
  }
  for(const y of [1.24,5,9.6])base.box(steel,0,y,16.41,36,.14,.59)
  const sign=print(label('環球貿易廣場','International Commerce Centre','#fff8da','#24445b',723))
  base.box('#193240',-11.34,6.91,16.53,10.92,2.16,.29)
  base.panel(sign,-11.34,6.91,16.71,10.53,1.92)
  base.finish(scene,'kowloon · ICC arcade',anchor.x,anchor.z,anchor.yaw)
}

// Four landings, all shared with the navigation graph. Each flight has a
// separate sloping bearer. The south-west ramp has a continuous walking face.
function links(scene:T.Object3D, art:Art) {
  const deck = new Module(), canopy = new Module(), flights = new Module()
  const mosaic = new T.MeshLambertMaterial({map:repeated(art.paving,1,1), color:'#eee9de'})
  function axis(a:Vertex,b:Vertex) {
    const yaw=Math.atan2(a.z-b.z,b.x-a.x), length=gap(a,b)
    return (u:number,v:number,y=0):Section=>({ ...local({...a,yaw},u,v), yaw,
      y:level(a)+(level(b)-level(a))*u/length+y })
  }
  function handrail(m:Module,a:Vertex,b:Vertex,width:number,wall:boolean) {
    const line=axis(a,b),length=gap(a,b),count=Math.ceil(length/1.75)
    for(const s of sides) {
      const v=s*width/2, p=line(0,v), q=line(length,v)
      span(m,p,q,steel,.098,.082,1.09)
      span(m,p,q,'#465761',.067,.071,.31)
      if(wall)span(m,p,q,'#62959d',.075,.71,.59)
      span(m,p,q,'!#f2cf94',.067,.033,.994)
      for(let j=0;j<=count;j++) {
        const r=line(j*length/count,v)
        m.box(rail,r.x,r.y+.55,r.z,.072,1.13,.079,0,r.yaw)
      }
    }
  }
  for(const [i,[a,b]] of kowloonRamps.entries()) {
    const line=axis(a,b),len=gap(a,b),rise=level(b)-level(a),stairs=i!==2
    const width=4.43
    if(stairs) {
      const steps=Math.ceil(Math.abs(rise)/.17)
      for(let j=0;j<steps;j++) {
        const edge=(n:number)=>n*len/steps + (i===0 && n===1 ? .052:0)
        const p=line((edge(j)+edge(j+1))*.5,0)
        p.y=level(a)+(j+.5)*rise/steps
        const q=line(edge(j+(rise>0?0:1)),0)
        flights.box(j%2?'#b4aca0':'#aaab9e',p.x,p.y-.107,p.z,edge(j+1)-edge(j)+.009,.201,width,0,p.yaw)
        flights.box(j%5?'#cbc9b7':'#efc879',q.x,p.y-.014,q.z,.058,.017,width,0,p.yaw)
      }
    }
    span(flights,a,b,concrete,width,.41,stairs?-.37:-.24)
    handrail(flights,a,b,width-.18,false)
    if (i===1) {
      for (const s of sides) {
        const lo=line(0,s*3.18),hi=line(len,s*3.18)
        span(flights,lo,hi,'#536d7d',1.61,.66,-.19)
        span(flights,lo,hi,'#343f44',1.07,.22,.085)
        for(const v of [-.63,.63]) {
          const u=s*3.18+v
          span(flights,line(0,u),line(len,u),'#7497a1',.13,.86,.52)
          span(flights,line(0,u),line(len,u),'#2b383e',.13,.11,1)
        }
      }
    }
    if(i===2) {
      const r0=line(0,0,-.018),r1=line(len,0,-.018)
      ribbon(flights,[r0,r1],mosaic,-2.12,2.12,0)
    }
  }
  flights.finish(scene,'kowloon · Artist Square stairs')
  const [foyer,north,south] = kowloonPaths[3]
  const floor = (a:Vertex,b:Vertex,width:number)=>{
    const line=axis(a,b),length=gap(a,b)
    span(deck,a,b,'#a79680',width,.61,-.34,.19)
    ribbon(deck,[line(0,0),line(length,0)],mosaic,-width/2,width/2,-.019,-.019,3.38)
    for(const side of sides) {
      const p=line(0,side*1.5), q=line(length,side*1.5)
      span(deck,p,q,'#a39787',.114,.014,-.009)
    }
    for (let i=1.4;i<length;i+=2.36) {
      const p=line(i,0)
      deck.box('#9f998e',p.x,p.y-.014,p.z,.019,.011,width,0,p.yaw)
    }
  }
  floor(foyer,north,6.42)
  floor(north,south,6.42)
  const [,base] = kowloonRamps[1]
  floor(base,kowloonPaths[4][1],4.9)
  floor(kowloonPaths[4][1],kowloonRamps[2][0],4.9)
  const [plaza,end] = kowloonPaths[5]
  floor(plaza,end,6.27)
  const [garden,turn,gate] = kowloonPaths[6]
  floor(garden,turn,5.63)
  floor(turn,gate,5.63)
  for(const p of [north,base,kowloonPaths[4][1],turn,garden]) {
    deck.box('#b7ac9a',p.x,level(p)-.19,p.z,4.68,.34,4.68)
  }
  // The ground promenade runs parallel to the museum; stay clear of its
  // cantilever by moving the terrace 7.5 m downstage in this projection.
  deck.box('#9b9589',-171.2,1.74,396,49.61,3.47,5.9)
  for(let j=0;j<16;j++) {
    deck.box(j%2?'#637771':'#5b6d64',-194.7+j*3.12,1.58,399.02,3.05,3.14,.17)
    deck.box('#a9ada4',-194.7+j*3.12,1.58,399.18,.12,3.14,.36)
  }
  for(const x of [-285,-273,-262,-228]) {
    const z=x>-250?369.1:366.13
    deck.box('#a79a8d',x,5.91,z,1.07,11.82,4.69)
    deck.box('#c7b6a6',x,11.42,z,2.49,.96,5.74)
  }
  // Open the first bay onto the public concourse at D1.
  handrail(deck,axis(foyer,north)(4.14,0),north,5.78,true)
  handrail(deck,north,south,5.78,true)
  handrail(deck,plaza,end,5.81,true)
  deck.finish(scene,'kowloon · Artist Square deck')

  // White bowstring structure over Austin Road West. The rib is parabolic
  // in elevation, with a flat soffit and suspended lighting under the roof.
  const frame=axis(north,south), length=gap(north,south)
  const arch=(t:number,v:number)=>frame(t*length,v,1.1+23*t*(1-t))
  for (const s of sides) {
    const v=s*3.03
    for(let i=0;i<24;i++) {
      const t=i/24, a=arch(t,v), b=arch((i+1)/24,v)
      span(canopy,a,b,snow,.33,.46,0,.12)
      if (i%2===1) {
        const p=frame(t*length,v)
        canopy.box('#d7dcd5',p.x,(p.y+a.y)/2,p.z,.132,a.y-p.y,.134,0,p.yaw)
        canopy.box('#8cabab',p.x,p.y+.76,p.z,.37,1.51,.31,0,p.yaw)
      }
    }
    span(canopy,frame(0,v),frame(length,v),snow,.34,.33,3.91)
    span(canopy,frame(0,v*.78),frame(length,v*.78),'!#ffebc2',.095,.072,3.62)
  }
  for(let k=0;k<12;k++) {
    const p=frame((k+.5)*length/12,0)
    canopy.box(snow,p.x,sky+3.76,p.z,.17,.32,6.42,0,p.yaw)
    canopy.box(k%3?'#89a2ac':'#9eb5ba',p.x,sky+3.96,p.z,length/12-.065,.11,5.84,0,p.yaw)
  }
  const notice=print(label('藝術廣場天橋','Artist Square Bridge','#f7f5dd','#194657',473))
  const front=frame(length*.5,3.24)
  canopy.box('#254750',front.x,sky+3.61,front.z,5.47,1.29,.172,0,front.yaw)
  const face=frame(length*.5,3.35)
  canopy.panel(notice,face.x,sky+3.61,face.z,5.33,1.24,0,face.yaw)
  canopy.finish(scene,'kowloon · canopy')

  const arcade=new Module()
  arcade.box('#375061',-275.16,sky+1.88,362.31,31.34,4.87,.81)
  for (let i=0;i<13;i++) {
    const x=-289.84+i*2.41
    arcade.box(i%3?'#4e7884':'#648a91',x,sky+2.12,362.85,2.24,4.09,.17)
    arcade.box(steel,x-1.19,sky+2.14,362.97,.147,4.28,.18)
    arcade.box('!#f0c479',x,sky+3.88,363.23,2.19,.078,.39)
    arcade.box('#998f7b',x,sky+4.3,363.21,2.43,.36,1.11)
  }
  // Fill behind the podium, under the planters, down to the grade plane.
  arcade.box('#908a77',-171.1,2.04,390.22,49.6,4.07,6.34)
  arcade.box('#858d61',-171.1,4.11,390.22,49.7,.142,6.34)
  arcade.box('#b8a993',-171.1,4.17,392.93,49.71,.112,.28)
  const {tree}=vegetation(art)
  const landscaped=new Module()
  const rand=seeded(451)
  for(let i=0;i<15;i++) {
    const x=-194.1+i*3.28, z=388.9+rand()*1.63
    if(i%3===1)tree(landscaped,x,z,319+i)
    for(let k=0;k<9;k++) {
      const u=x+k*.37-1.38,w=391.4+rand()*.79
      landscaped.add(shrub,k%3?'#617840':'#798b59',u,.52,w,.98,.75+rand()*.28,.96)
      if(rand()>.66)landscaped.add(shrub,k%2?'#eea368':'#d47974',u,.99,w,.25,.22,.21)
    }
  }
  landscaped.finish(scene,'kowloon · podium trees').position.y=3.96
  for(const [x,z] of [[-216,366],[-209,364],[-215,376],[-201,365],[-195,376],[-191,365],[-135,384],[-127,389]]) {
    tree(arcade,x,z,Math.abs(x+z))
    for(let j=0;j<9;j++)arcade.add(shrub,j%3?'#889952':'#587b52',x+j*.54-2,.51,z+1.31,.98,.84,1.2,0,j)
  }
  for(const [x,z] of [[-215,362],[-181,390],[-151,390],[-128,387]]) {
    const h=x<-190||x>-138?0:terrace
    arcade.box('#8b7d68',x,h+.21,z,4.26,.76,1.82)
    for(let j=0;j<11;j++)arcade.add(shrub,j%2?'#668358':'#799460',x-1.78+j*.33,h+.77,z,.96,.88,1.21,0,j*.6)
  }
  arcade.finish(scene,'kowloon · podium gallery')
}

// Building locations are reference centroids. The street side receives
// additional elbow room to match the widened bus lanes in this projection.
function landmarks(scene:T.Object3D) {
  const langham=new Module(), oval = new T.CylinderGeometry(.5,.5,1,32)
  langham.box('#4e555a',0,5.36,0,18,10.72,27)
  for(let i=0;i<4;i++)langham.box('#7b8792',0,2.7+i*2.31,0,18.63,.31,27.34)
  for(const s of sides) {
    langham.add(oval,s<0?'#518295':'#6e99a8',s*2.41,41,s*1.88,14,72,18)
    for(let i=0;i<34;i++)langham.add(oval,i%6?'#325771':'#9cb5bb',s*2.41,10+i*2.04,s*1.88,14.32,i%6?.156:.48,18.28)
  }
  for(let i=-6;i<=6;i++) {
    langham.box('#bdd3d4',-9.34,4.34,i*2.05,.34,8.64,.27)
    langham.box('!#edc18b',-9.51,3.8,i*2.05,.11,1.77,.14)
  }
  langham.finish(scene,'kowloon · Langham Place office',-978.4,-142)
  const vent=new Module()
  vent.box('#92918a',0,7.09,0,21,14.18,9.8)
  for(let i=0;i<17;i++)vent.box('#454d53',0,6.76+i*.393,5.07,19,.29,.35)
  for(const u of [-9,-3,3,9])vent.box('#baaea0',u,8.61,5.33,.41,11.11,.86)
  vent.finish(scene,'kowloon · ventilation station',-754.37,189.74,.24)
  for(const [i,x,z] of [[1,-391,304.88],[2,-351.14,329.57]]) {
    const tower=new Module()
    tower.box('#2b4853',0,44,0,23,88,14)
    for(const s of sides) {
      for(let j=-4;j<=4;j++) {
        const v=7.2+(j%2?.41:0)
        tower.box(j%2?'#4f7d87':'#617f86',j*2.54,46,s*v,2.42,84,.37)
        tower.box('#93acaf',j*2.54-1.21,46,s*v,.126,84,.68)
      }
      for(let j=0;j<38;j++) {
        tower.box(j%9?'#44616d':'#acb8ae',0,5.8+j*2.17,s*7.47,23.4,j%9?.123:.7,.88)
        tower.box('#617981',s*11.54,4.9+j*2.17,0,.27,1.76,12.94)
      }
    }
    tower.box('#88908f',0,2.41,0,23.7,4.8,15.8)
    tower.finish(scene,'kowloon · The Cullinan '+i,x+2.5,z-4.4,-.55)
  }
}

export function kowloonDrive(scene:T.Object3D,art:Art) {
  roadbed(scene,art)
  buildings(scene,art)
  interchange(scene)
  landmarks(scene)
  forecourt(scene,art)
  tower(scene)
  links(scene,art)
  return serviceRoads(scene,art)
}

// The vehicle deck is physically separate from the ground traffic. The
// transverse road passes between the beams at x=-748 and x=-728.
function serviceRoads(scene:T.Object3D,art:Art) {
  const lanes=[
    [[-968,182],[-921,193],[-881,188],[-833,183],[-795,183],[-759,174],[-712,168],[-657,182],[-612,191],[-548,207]],
    [[-961,239],[-880,233],[-807,223],[-762,225],[-725,230],[-655,237],[-607,235],[-570,247],[-539,260]],
    [[-738,126],[-738,163],[-738,199],[-738,226],[-738,286]],
  ].map(line=>line.map(([x,z],i)=>{
    const [ax,az]=line[Math.max(i-1,0)], [bx,bz]=line[Math.min(i+1,line.length-1)]
    return { x,z,y:0,yaw:Math.atan2(az-bz,bx-ax) }
  }))
  const road=new Module()
  const asphalt=new T.MeshLambertMaterial({map:repeated(art.asphalt,1,1),color:'#d6d3cd'})
  const white=new T.MeshLambertMaterial({color:'#dfdac8'})
  for(const [j,line] of lanes.entries()) {
    const y=-.018+j*.004
    ribbon(road,line,asphalt,-5.7,5.7,y)
    for(const s of sides)ribbon(road,line,white,s*5.36-.055,s*5.36+.055,y+.007)
    for(let i=1;i<line.length;i++) {
      const a=line[i-1], b=line[i], length=gap(a,b)
      const d={...a,yaw:Math.atan2(a.z-b.z,b.x-a.x)}
      for(let u=0;u<length-2;u+=5.9) {
        const p=shifted(d,u,0)
        road.box('#ddd0af',p.x,y+.007,p.z,2.3,.01,.13,0,d.yaw)
        if (j===2 || Math.abs(p.x+738)<9)continue
        for(const s of sides) {
          const side=shifted(d,u,s*5.93)
          road.box('#aa9f86',side.x,.28,side.z,6.05,.58,.37,0,d.yaw)
          road.box('#c3c5bc',side.x,.69,side.z,6.05,.104,.137,0,d.yaw)
          road.box('#636e70',side.x,.61,side.z,.11,.26,.12,0,d.yaw)
        }
      }
    }
  }
  road.finish(scene,'kowloon · lower carriageways')
  const {tree}=vegetation(art),rand=seeded(507)
  const hedge=[new Module(),new Module(),new Module()]
  for(let i=186;i<444;i+=2) {
    const a=kowloonLane[i]
    const m=hedge[Math.floor((i-186)/86)]
    for(const s of sides) {
      const q=local(a,0,2.9+s*(10.84+rand()*1.7))
      if(Math.abs(q.x+738)<7)continue
      for (let j=0;j<6;j++) {
        const p=local({...q,yaw:a.yaw},j*.81-1.9,rand()*1.76-.85)
        const h=rand()*1.18+.82
        m.add(shrub,j%4===0?'#809f5a':j%4===1?'#53764b':'#426346',p.x,h*.4,p.z,2.47,h,2.23,0,j*.46)
        if(rand()>.66)m.add(shrub,j%2?'#df9c5e':'#ce7468',p.x,h*.84,p.z,.53,.51,.47)
      }
      if(rand()<.48)tree(m,q.x,q.z,Math.abs(i*7+s))
      if(rand()<.64) {
        const p=local(a,0,2.9+s*(35+rand()*8))
        if (Math.abs(p.x+738)>9)tree(m,p.x,p.z,i*3+s)
      }
    }
  }
  for(const [i,m] of hedge.entries())m.finish(scene,'kowloon · interchange planting '+i).position.y=-.22
  // Louvred retaining walls and a service yard on the east side.
  const yard=new Module()
  for(const [x,z,w,d,h] of [[-867,161,32,19,11],[-819,151,39,23,17],[-628,267,44,22,10]]) {
    yard.box('#959585',x,h/2,z,w,h,d)
    for(let i=0;i<6;i++)yard.box(i%2?'#506168':'#58696b',x,h-2-i*.75,z,w+.23,.45,d+.19)
    for(let u=0;u<w;u+=4.82)yard.box('#b2b2a3',x-w/2+u,h/2,z,.38,h+.42,d+.96)
    for(let j=0;j<5;j++)yard.box('#7b8987',x-w/2+4+j*5.21,h+.83,z,3.73,1.67,5.34)
  }
  for(let j=0;j<24;j++) {
    const v=j%6, x=-948+v*7.11, z=145+Math.floor(j/6)*4.6
    const height=2.13*(1+j%3)
    yard.box(['#9a5d44','#587b80','#728e79','#9e7657'][j%4],x,height*.5,z,6.87,height,3.36)
    for(let k=0;k<7;k++)yard.box('#84664c',x-2.93+k*.96,height*.5,z+1.71,.059,height,.058)
    yard.box('#b9b3a4',x,height-.08,z+1.71,6.78,.087,.062)
  }
  yard.finish(scene,'kowloon · service yard')

  // One batch for all six lanes. Phase the perpendicular traffic half a
  // headway later at both intersections so no car vanishes in the box.
  const paths=lanes.map(line=>{
    const d=[0]
    let crossing=47.5
    for(let i=1;i<line.length;i++) {
      const a=line[i-1], b=line[i]
      d.push(d[i-1]+gap(a,b))
      if (a.x < -738 && b.x >= -738) crossing=d[i-1]+gap(a,b)*(-738-a.x)/(b.x-a.x)
    }
    return {line,d,length:d.at(-1)!,crossing}
  })
  const boxes=[
    [0,.56,0,4.43,.72,1.81],[-.17,1.07,0,2.72,.64,1.69],
    [-.2,1.45,0,2.61,.16,1.69],[1.94,.65,0,.61,.08,1.87],[-2.19,.63,0,.11,.19,1.69],
    [-1.41,.31,0,.56,.61,1.87],[1.41,.31,0,.56,.61,1.87],
  ]
  const colors=['#ddd9cc','#8b4c37','#3f575e','#c2b79e','#b84b36','#8999a1','#44586f']
  const count=38, fleet=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),count*boxes.length)
  const mtx=new T.Matrix4(), transform=new T.Matrix4()
  for(let i=0;i<count;i++) {
    const paint=colors[i%colors.length]
    const palette=[paint,'#243a46',i%7===4?'#deddd6':paint,'#fff9ce','#b63725','#262732','#262732']
    palette.forEach((color,j)=>fleet.setColorAt(i*boxes.length+j,new T.Color(color)))
  }
  fleet.castShadow=fleet.receiveShadow=true
  fleet.name='kowloon · district traffic'
  fleet.instanceMatrix.setUsage(T.DynamicDrawUsage)
  function update(time:number) {
    for(let i=0;i<count;i++) {
      const k=i<16?0:i<32?1:2, {line,d,length,crossing}=paths[k]
      const dir=i%2?1:-1, period=7.5, step=length/(k===2 ? 3 : 8)
      const t=(time/period+(i>>1)+(k===2?.5:0))*step
      const at=((crossing+dir*t)%length+length)%length
      let h=1
      while(h<d.length-1 && d[h]<at)h++
      const a=line[h-1],b=line[h], yaw=Math.atan2(a.z-b.z,b.x-a.x)
      const q=local({...a,yaw},at-d[h-1],-dir*2.63)
      transform.makeRotationY(yaw+(dir<0?pi:0)).setPosition(q.x,-.013,q.z)
      for(const [j,[x,y,z,w,t,d]] of boxes.entries()) {
        mtx.makeScale(w,t,d).setPosition(x,y,z).premultiply(transform)
        fleet.setMatrixAt(i*boxes.length+j,mtx)
      }
    }
    fleet.instanceMatrix.needsUpdate=true
  }
  update(0)
  fleet.boundingSphere=new T.Sphere(new T.Vector3(-754,1,209),265)
  scene.add(fleet)
  return update
}
