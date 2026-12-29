import * as T from 'three'
import { Module, paint, repeated, seeded, type Art } from './art'
import { type Point } from './road'
import { port } from './flyoverCityPort'
import { streetFronts } from './flyoverCityStreet'
import city from '../../data/blocks/tst-canton-demo/flyover-city.json' with {type:'json'}

// Keep the actual inlets. The bridge piers and the sea outside these polygons
// belong to the route, and must stay visible from either end of the viaduct.
function ground(scene:T.Object3D,art:Art) {
  const rand=seeded(204),shore=new Module(),tarmac=repeated(art.asphalt,1,1)
  const land=new T.MeshLambertMaterial({map:tarmac,color:'#ffefe1'})
  for(const outline of city.land) {
    const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
    const geo=new T.ShapeGeometry(shape)
    const uv=geo.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/23,uv.getY(i)/23)
    const surface=new T.Mesh(geo,land)
    surface.rotation.x=-Math.PI/2
    surface.position.y=-.35
    surface.name='A21 · reclaimed land'
    scene.add(surface)
    outline.forEach(([x,z],i)=>{
      const [u,v]=outline[(i+1)%outline.length]
      const w=Math.hypot(u-x,v-z)
      if(w>920||w<.2)return
      const yaw=Math.atan2(z-v,u-x)
      shore.box('#606568',(x+u)/2,-2.24,(z+v)/2,w+.14,3.97,.4,0,yaw)
      shore.box('#acaa9d',(x+u)/2,-.302,(z+v)/2,w+.13,.19,.59,0,yaw)
    })
  }
  const water=repeated(paint(128,128,c=>{
    c.fillStyle='#38747e';c.fillRect(0,0,128,128)
    for(let i=0;i<1430;i++){
      c.fillStyle=['#427e89','#2a606f','#579492','#528a90','#366b7a','#7db5ad'][i%6]
      c.fillRect(rand()*128,rand()*128,rand()*6,1)
    }
  }),36,54)
  shore.panel(new T.MeshLambertMaterial({map:water}),-2350,-4.036,1675,2680,2120,-Math.PI/2)
  for(let i=0;i<1570;i++) {
    const x=-3530+rand()*2280,z=1240+rand()*1280
    shore.box(i%3?'#5ba2a5':'#a6cac1',x,-4.018,z,rand()*11+.25,.016,rand()*.47+.04)
  }
  shore.finish(scene,'A21 · seawalls')
  const surface=new Module()
  // Non-playable streets below the elevated sections. No grade inferred from
  // a projected intersection, all of these surfaces stay below the carriageway.
  for(const [id,points] of city.roads as [number,number[][]][]) {
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i]
      const yaw=Math.atan2(z-v,u-x),w=Math.hypot(u-x,v-z),y=-.258+id%9*.0018
      if(w<.15)continue
      surface.box('#454753',(x+u)/2,y,(z+v)/2,w+.46,.081,6.21,0,yaw)
      if(w>7)for(const s of [-1,1]){
        const a=s*2.904
        surface.box('#aeaa9c',(x+u)/2+Math.sin(yaw)*a,y+.043,(z+v)/2+Math.cos(yaw)*a,w-.12,.009,.095,0,yaw)
      }
    }
  }
  surface.finish(scene,'A21 · surface streets')
  return (t:number)=>water.offset.set(t*.011,t*.004)
}

function terrain(scene:T.Object3D){
  const rand=seeded(991),rock=new T.MeshLambertMaterial({vertexColors:true})
  const hoof=new T.PlaneGeometry(2,2,13,13).rotateX(-Math.PI/2)
  const m=new Module()
  for(const [id,x,z,ele] of city.peaks) {
    if(z>2300)continue // Tsing Yi and the tunnel hillside are separate scenes.
    const h=ele*.45,r=id===9621573112?25:Math.min(h*2.3,224)
    const form=hoof.clone().toNonIndexed(),points=form.attributes.position
    const random=seeded(id),heights=new Map<string,number>(),colors:number[]=[]
    for(let i=0;i<points.count;i++){
      const a=points.getX(i),b=points.getZ(i),key=a+':'+b
      if(!heights.has(key)){
        const height=Math.max(0,1-Math.hypot(a,b)*(1+.13*Math.sin(12*a+6*b)))
        heights.set(key,Math.pow(height,.845)*(.9+.18*random()))
      }
      const y=heights.get(key)!
      points.setXYZ(i,a,y,b)
    }
    for(let i=0;i<points.count;i+=3) {
      const color=new T.Color(rand()>.54?'#476e60':'#557762').multiplyScalar(.8+rand()*.37)
      if(points.getY(i)<.23)color.multiplyScalar(.68)
      for(let n=0;n<3;n++)colors.push(color.r,color.g,color.b)
    }
    form.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    form.computeVertexNormals()
    m.add(form,rock,x,-1.6,z,r*1.16,h*1.11,r,0,random())
  }
  m.finish(scene,'A21 · Lai King ridges')
}

// Reclaimed park, landscaped traffic islands and ball courts. Draw the
// measured boundaries in one batch, below roads and the separate pavements.
function greenspace(scene:T.Object3D){
  const points:number[]=[],colors:number[]=[]
  const tones:Record<string,string>={wood:'#496448',forest:'#476146',pitch:'#478376',park:'#71874f',sports_centre:'#699263'}
  for(const [id,kind,path] of city.parks as [number,string,number[][]][]){
    const color=new T.Color(tones[kind]??'#74845b')
    const y=-.335+(kind==='pitch'?.059:kind==='wood'?.032:.008)+id%7*.0021
    for(const face of T.ShapeUtils.triangulateShape(path.map(([x,z])=>new T.Vector2(x,-z)),[])){
      for(const i of face){
        points.push(path[i][0],y,path[i][1])
        colors.push(color.r,color.g,color.b)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))
  mesh.name='A21 · open space'
  scene.add(mesh)
  const m=new Module(),rock=new T.IcosahedronGeometry(.5,1)
  for(let i=0;i<7;i++){
    const x=-3131+37*Math.sin(i),z=1733+i*24
    m.add(rock,i%3?'#698452':'#547141',x,-2.79,z,114,23+i*2.6,142,.16,i)
    for(let j=0;j<6;j++){
      m.add(rock,j%3?'#436747':'#446139',x+39,9+i*.86,z-23+j*7,19,18,23,.3,j)
    }
  }
  for(const [,track] of city.tracks as [number,number[][]][]){
    for(let i=1;i<track.length;i++){
      const [x,z]=track[i-1],[u,v]=track[i]
      const yaw=Math.atan2(z-v,u-x),l=Math.hypot(u-x,v-z)
      m.box('#b77d5a',(x+u)/2,-.046,(z+v)/2,l+.91,.587,3.32,0,yaw)
      for(const t of [-1,1])m.box('#dcc794',(x+u)/2+t*Math.sin(yaw)*1.41,.25,(z+v)/2+t*Math.cos(yaw)*1.41,l+.43,.086,.156,0,yaw)
      if(l>4)m.add(rock,'#c28559',(x+u)/2,.056,(z+v)/2,3.8,1.847,3.16,0,yaw)
    }
  }
  m.finish(scene,'A21 · Kwai Chung Park and BMX')
}

// One mesh per geographical cell. The windows repeat in facade metres rather
// than stretching to fit each tower. Light masks share the exact same texels.
function skyline(scene:T.Object3D){
  const rand=seeded(238),frame=paint(96,128,c=>{
    c.fillStyle='#e0dddd';c.fillRect(0,0,96,128)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=i*12,y=j*16
      c.fillStyle='#adadaf';c.fillRect(x+1,y+2,11,12)
      c.fillStyle=['#476074','#758993','#4a667d','#32495a','#394e66','#819498'][Math.floor(rand()*6)]
      c.fillRect(x+1,y+3,9,9)
      c.fillStyle='#b5c2c1';c.fillRect(x+5,y+3,1,9)
      c.fillStyle='#a2adb2';c.fillRect(x+1,y+6,9,1)
      if(rand()>.63){
        c.fillStyle='#bab9b1';c.fillRect(x,y+9,5,4)
        c.fillStyle='#7e7d7d';c.fillRect(x+1,y+10,3,2)
      }
      if(rand()>.74){c.fillStyle='#d8ceba';c.fillRect(x+6,y+3,3,8)}
    }
  })
  const glow=paint(96,128,c=>{
    c.fillStyle='#000';c.fillRect(0,0,96,128)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)if(rand()>.69){
      c.fillStyle=rand()>.24?'#fde5aa':'#cee4ff'
      c.fillRect(i*12+1,j*16+3,4,9)
      c.fillRect(i*12+6,j*16+3,4,9)
    }
  })
  const mat=new T.MeshLambertMaterial({map:repeated(frame,1,1),vertexColors:true,emissive:'#fff9e4',
    emissiveMap:repeated(glow,1,1),emissiveIntensity:0})
  const palette=['#c0d3d1','#dcccc2','#bbb8b5','#eed2ad','#a2b7bf','#e4e4db','#c0d4d7','#e7beae']
  const tiles=new Map<string,number[][]>()
  for(const row of city.buildings){
    const [,x,z,,,,,,,d]=row
    if([37517528,388818444,388818447,388818470,388818484,448055152,665731927,665731928,710583147,746310403,746310410,1153305407,1153305412,1299542308].includes(row[0]))continue // Prince Edward street-level replacements
    // Ground-floor replacements along Nathan Road and Cheung Sha Wan Road.
    if([173944658,487952676,493776007,494302390,494457562,746198188,746198189,
      746293600,746293609,1210478379,1585161716].includes(row[0]))continue
    if([1154901473,1539718066].includes(row[0]))continue // bases bundled with their towers
    const size=d<44?45:176
    const key=[size,Math.floor(x/size),Math.floor(z/size)].join('/')
    if(!tiles.has(key))tiles.set(key,[])
    tiles.get(key)!.push(row)
  }
  const cube=new T.BoxGeometry(),pos=cube.attributes.position,normal=cube.attributes.normal
  const sourceUV=cube.attributes.uv,vertex=new T.Vector3(),scale=new T.Vector3(),up=new T.Vector3(0,1,0)
  for(const rows of tiles.values()){
    const shape=new T.BufferGeometry(),top=new Module()
    const xyz:number[]=[],uv:number[]=[],rgb:number[]=[],indices:number[]=[]
    for(const [id,x,z,width,depth,yaw,height,levels,kind,distance] of rows){
      const apron=z>1350&&x> -2990&&x< -1820&&z>1555-.34*(x+2500)&&z<2080
      const h=height?height*.45:levels?levels*(kind===1?2.31:1.625):apron?4+id%6:
        kind===1?8+id%9:kind===2?12+id%8:width*depth<145?9+id%17:19+id%26
      const w=width*.963,b=depth*.963,y=-.38
      const code=kind===1?'#afbfca':palette[id%palette.length]
      const offset=xyz.length/3,col=new T.Color(code)
      const floors=Math.max(1,Math.round(h/(kind===1?3.7:2.12)))
      for(let i=0;i<pos.count;i++){
        vertex.fromBufferAttribute(pos,i).multiply(scale.set(w,h,b)).applyAxisAngle(up,yaw)
        xyz.push(x+vertex.x,y+h*.5+vertex.y,z+vertex.z)
        const width=normal.getX(i)?b:w
        if(normal.getY(i))uv.push(.001,.001)
        else uv.push(sourceUV.getX(i)*Math.max(1,Math.round(width/(kind===1?4.1:1.62)))/8,
          sourceUV.getY(i)*floors/8)
        rgb.push(col.r,col.g,col.b)
      }
      for(const k of cube.index!.array)indices.push(offset+k)
      if(distance>315)continue
      top.box('#8c9499',x,h-.296,z,w+.19,.19,b+.19,0,yaw)
      top.box(code,x,h+.57,z,w*.39,1.67,b*.46,0,yaw)
      if(distance>102)continue
      top.box('#677779',x,h+1.58,z,w*.42,.423,b*.5,0,yaw)
      for(const s of [-1,1]){
        const u=w*.447*s
        top.box(code,x+Math.cos(yaw)*u,h*.5-.39,z-Math.sin(yaw)*u,.52,h,b+.27,0,yaw)
      }
    }
    shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    shape.setIndex(indices);shape.computeVertexNormals()
    const mesh=new T.Mesh(shape,mat)
    mesh.receiveShadow=true
    top.root.add(mesh)
    top.finish(scene,'A21 · outer blocks')
  }
  return (hour:number)=>mat.emissiveIntensity=(hour<6||hour>=18.5)?.92:.065
}

export function flyoverCity(scene:T.Object3D,art:Art){
  const root=new T.Group()
  root.name='A21 · Kowloon'
  scene.add(root)
  const ripple=ground(root,art)
  terrain(root);greenspace(root)
  const light=skyline(root),cargo=port(root),street=streetFronts(root,art)
  const chunks=root.children.map(obj=>{
    const bounds=new T.Box3().setFromObject(obj),far=Number(obj.userData.far??690)
    if(far>330)obj.traverse(child=>{child.castShadow=false})
    const cut=bounds.max.y>5.8&&bounds.max.x-bounds.min.x<190&&bounds.max.z-bounds.min.z<190
    const inverse=new T.Matrix4().copy(obj.matrixWorld).invert()
    const localBounds=new T.Box3()
    if(cut)for(const child of obj.children){
      if(child instanceof T.InstancedMesh){
        localBounds.union(child.boundingBox!)
      }else if(child instanceof T.Mesh){
        child.geometry.computeBoundingBox();localBounds.union(child.geometry.boundingBox!)
      }
    }
    const center=localBounds.getCenter(new T.Vector3())
    if(cut)localBounds.expandByVector(new T.Vector3(7.92,3.72,5.74))
    return {obj,bounds,far,cut,inverse,localBounds,center}
  })
  const a=new T.Vector3(),cam=new T.Vector3(),ray=new T.Ray(),hit=new T.Vector3(),to=new T.Vector3()
  return (p:Point&{y?:number},yaw:number,clock:number,hour:number,rain:number|boolean,follow=false)=>{
    root.visible=p.x< -844&&p.z> -495&&p.z<2450
    if(!root.visible)return
    a.set(p.x,p.y??0,p.z)
    if(follow){
      cam.set(Math.sin(yaw),.4663,Math.cos(yaw)).normalize()
    }
    // At city speeds the renderer switches back to the short street fog.
    // Keep a margin beyond the far plane during lens changes.
    const limit=follow?129:p.z<636?161:690
    for(const {obj,bounds,far,cut,inverse,localBounds,center} of chunks) {
      const d=bounds.distanceToPoint(a)
      obj.visible=d<Math.min(far,limit)
      if(follow&&obj.visible&&cut&&d<40){
        ray.origin.copy(a);ray.origin.y+=3.3
        ray.direction.copy(cam);ray.applyMatrix4(inverse)
        to.subVectors(center,ray.origin);to.y=0
        if(to.dot(ray.direction)<0)continue
        obj.visible=!localBounds.containsPoint(ray.origin)&&(!ray.intersectBox(localBounds,hit)||hit.distanceTo(ray.origin)>39)
      }
    }
    ripple(clock);light(hour);cargo(clock,Number(rain))
    street(p,yaw,clock,hour,Number(rain))
  }
}
