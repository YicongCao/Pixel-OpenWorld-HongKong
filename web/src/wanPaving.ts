import * as T from 'three'
import { label,Module,print,repeated,type Art } from './art'
import { wanCrossings } from './wanChaiLayout'
import { wanAtOffset,wanPedGreen } from './wanTramLayout'

const sides=[-1,1],iron='#383c42',steel='#87837f'
const high='#e5ad44'
export function wanPaving(root:T.Group,solid:T.Group,art:Art) {
  const asphalt=new T.MeshLambertMaterial({map:repeated(art.asphalt,1,1)})
  const pale=new T.MeshLambertMaterial({map:repeated(art.paving,1,1),color:'#c4b3a0'})
  const brick=new T.MeshLambertMaterial({map:repeated(art.paving,1,1),color:'#b68b79'})
  // Ruled surfaces share the exact X coordinates at chunk boundaries and
  // follow the smoothed rail tangents at both bends. Keep grooves proud.
  function ribbon(m:Module,a:number,b:number,left:number,right:number,h:number,k:number,skin:T.Material| string){
    const mesh=new T.BufferGeometry(),coords:number[]=[],uv:number[]=[],index:number[]=[]
    const n=Math.ceil((b-a)/1.11)
    for(let i=0;i<=n;i++){
      const z=a+(b-a)*i/n
      coords.push(wanAtOffset(z,left),h,z,wanAtOffset(z,right),k,z)
      uv.push(left/3,z/3,right/3,z/3)
      const v=i*2
      if(i<n)index.push(v,v+2,v+1,v+1,v+2,v+3)
    }
    mesh.setAttribute('position',new T.Float32BufferAttribute(coords,3))
    mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    mesh.setIndex(index)
    mesh.computeVertexNormals()
    m.add(mesh,skin,0,0,0,1,1,1)
  }
  for(let i=0;i<5;i++){
    const m=new Module(),a=-177+58*i,b=a+58
    ribbon(m,a,b,-6.363,6.363,0,0,asphalt)
    for(const s of sides) {
      const edge=s*6.345
      const band=(l:number,r:number,y:number,y2:number,t:T.Material|string)=>{
        if(s===1)ribbon(m,a,b,l,r,y,y2,t)
        else ribbon(m,a,b,-r,-l,y2,y,t)
      }
      band(6.338,6.59,.001,.218,'#978d85')
      band(6.59,11.824,.218,.218,i%2?pale:brick)
      for(const v of [6.035,6.211])band(v-.033,v+.033,.012,.012,high)
      band(7.694,7.843,.224,.224,'#c59745')
      for(let j=0;j<13;j++){
        const z=a+(j+.5)*58/13,x=wanAtOffset(z,edge+.429*s)
        const yaw=Math.atan((wanAtOffset(z+1,edge)-wanAtOffset(z-1,edge))/2)
        m.box('#746d68',x,.221,z,.319,.019,.64,0,yaw)
        for(let n=-2;n<=2;n++)m.box('#433f41',x+n*.099*Math.sin(yaw),.232,z+n*.099*Math.cos(yaw),.196,.006,.042,0,yaw)
      }
    }
    m.finish(root,'Wan Chai · Johnston paving '+i)
  }
  const m=new Module()
  m.box('#77706b',1100,-.457,-32,119,.718,289)
  m.box(new T.MeshLambertMaterial({map:repeated(art.paving,14,9),color:'#c2b3a3'}),
    1107.69,.071,-30.77,45.212,.285,22.594)
  for(const z of [-24.71,-34.306]){
    m.box('#d5a757',1109.68,.216,z,36.17,.01,.264)
    for(let j=0;j<15;j++)m.box('#9d7850',1092.91+2.352*j,.224,z,.037,.009,.26)
  }
  // Local steps into the pedestrian lanes on the southern pavement.
  m.box(brick,1144.607,.181,-16.96,2.629,.061,6.346)
  m.box(pale,1144.3,.184,15.32,3.117,.061,7.414)
  m.finish(root,'Wan Chai · O’Brien paving')
  const poles=wanCrossings.map(([a,b],idx)=>{
    const m=new Module(),z=a.z,v=(b.x-a.x)/2
    const green=new T.MeshBasicMaterial(),red=new T.MeshBasicMaterial()
    for(let i=-10;i<=10;i++){
      const x=(a.x+b.x)/2+i*v/12.41
      m.box(high,x,.012,z,.296,.007,3.348)
    }
    for(const s of sides){
      const x=s===1?b.x:a.x
      m.box('#e7b647',x-s*.665,.223,z,.387,.02,2.85)
      for(let j=-7;j<=7;j++)m.box('#a98658',x-s*.665,.238,z+.179*j,.247,.009,.047)
      const u=x-.56*s,w=z+s*2.258
      const signal=new Module()
      signal.pipe('#69686e',0,2.07,0,.132,3.846)
      signal.pipe(iron,0,.54,0,.227,.676)
      signal.box(iron,0,3.36,0,.533,1.019,.323)
      for(const d of sides){
        signal.pipe(d<0?green:red,0,3.34+.219*d,.172,.311,.056,Math.PI/2)
        signal.box(iron,0,3.53+.219*d,.241,.411,.041,.241)
      }
      signal.box('#d29842',0,1.303,.098,.265,.479,.185)
      signal.box('#242733',0,1.291,.191,.183,.27,.026)
      signal.finish(solid,'Wan Chai · signal '+idx,u,w,-s*Math.PI/2)
    }
    m.finish(root,'Wan Chai · crossing '+idx)
    return (clock:number,arm?:number)=>{
      const on=arm===idx||wanPedGreen(z,clock)
      green.color.set(on?'#65faa4':'#254139')
      red.color.set(on?'#523432':'#ff4a42')
    }
  })
  for(const [x,z,cn,en,yaw] of [
    [1127.213,-35.56,'柯布連道','O’Brien Road',Math.PI/2],
    [1145.691,-21.344,'太原街','Tai Yuen St',-Math.PI/2],
    [1147.303,-93.17,'莊士敦道','Johnston Rd',-Math.PI/2],
    [1124.326,46.76,'盧押道','Luard Rd',Math.PI/2],
  ] as const){
    const s=new Module()
    s.pipe(steel,0,1.977,0,.105,3.628)
    s.box(iron,0,3.428,0,2.721,.712,.137)
    const face=print(label(cn,en,'#273741','#f8f3df'))
    for(const d of sides)s.panel(face,0,3.424,d*.077,2.67,.663,0,d>0?0:Math.PI)
    s.finish(solid,'Wan Chai · '+cn,x,z,yaw)
  }
  return (clock:number,arm?:number)=>poles.forEach(f=>f(clock,arm))
}
