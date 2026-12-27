import * as T from 'three'

// Only the distant shell lives here. Locations and the departures from the
// survey (including the two existing podiums) are listed in urban-density.md.
type Tower=[x:number,z:number,w:number,d:number,height:number,style:number,turn:number]
const landmarks:Tower[]=[
  [585.67,553,28.9,21.9,103,3,.03],  // Two IFC, aligned with the playable lower floors
  [594,656,23,22,57,1,.03],[602,762,28,29,91,9,.17],
  [715,572,27,28,46,0,.1],[916,492,29,29,95,5,.45], // Jardine House and Bank of China
  [935,395,18,17,44,1,.13],[919,410,18,17,49,1,.13],
  [1039,378,38,18,55,2,.12],[1022,327,21,31,41,2,.12],
  [964,-69,28,22,96,4,-.13],[924,-92,22,18,49,2,.2],
  [-286.9,343.96,25,25,124,6,-.55], // existing ICC mast and chamfers
  [-346,330,25,23,73,1,-.53],[-384,305,25,23,73,1,-.53],
  [108,-217,26,24,68,2,.11],[254,-283,29,22,71,1,.14],
]
function skylineGeometry(){
  const position:number[]=[],uv:number[]=[],tone:number[]=[],wall:number[]=[],index:number[]=[]
  let seed=22549
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Warmer terracotta residential bands, cooler glazed offices. Side faces
  // retain separate tones at night. One draw, no texture or per-window meshes.
  const colours=[0x98746a,0x37748b,0x627e84,0x80a4b5,0x8d725e,0x386783,0x6094ac]
  type XZ=[number,number]
  function tower(x:number,z:number,w:number,d:number,h:number,style:number,yaw:number){
    const c=Math.cos(yaw),s=Math.sin(yaw),code=rand()
    const stone=new T.Color(colours[style===9?1:style]).multiplyScalar(.7+rand()*.58)
    const corner=style===3?.18:style===6?.12:style===9?.26:.05
    const rim:XZ[]=style===4?[[.48,0],[-.25,.5],[-.45,.34],[-.45,-.34],[-.25,-.5]]:
      style===5?[[.5,.5],[-.5,.5],[-.5,-.5],[.5,-.5]]:
      [[.5,.5-corner],[.5-corner,.5],[-.5+corner,.5],[-.5,.5-corner],
       [-.5,-.5+corner],[-.5+corner,-.5],[.5-corner,-.5],[.5,-.5+corner]]
    function tier(y:number,high:number,lo:number,hi:number,mode=style,skew=0,offset=0){
      for(let i=0;i<rim.length;i++){
        const a=rim[i],b=rim[(i+1)%rim.length]
        const u=(b[0]-a[0])*w,v=(b[1]-a[1])*d,width=Math.hypot(u,v)
        const face=(c*v-s*u)/width,depth=(-s*v-c*u)/width
        const base=position.length/3
        for(const p of [a,b])for(const top of [false,true]){
          const xx=p[0]*w*(top?hi:lo)+offset,zz=p[1]*d*(top?hi:lo)
          const py=top?high+skew*(p[0]-.5):y
          position.push(x+xx*c+zz*s,py,z-xx*s+zz*c)
          uv.push(p===a?0:1,py/h)
          tone.push(stone.r,stone.g,stone.b,code)
          wall.push(face,depth,width,mode)
        }
        index.push(base,base+1,base+2,base+1,base+3,base+2)
      }
    }
    if(style===5){
      tier(-3,h*.86,1,1,5,h*.175)
      for(const dx of [.28,.38])tier(h*.80,h,.019,.014,7,0,dx*w)
    }else if(style===9){
      // A stepped, multi-faceted crown, distinct from Central Plaza's taper.
      tier(-3,h*.78,1,1)
      tier(h*.78,h*.84,.87,.87)
      tier(h*.84,h*.94,.81,.021)
      tier(h*.94,h,.022,.012,7)
    }else if(style===4){
      tier(-3,h*.74,1,1)
      tier(h*.74,h*.85,1,.05)
      tier(h*.85,h,.022,.01,7)
    }else if(style===3){
      tier(-3,h*.64,1,1)
      tier(h*.64,h*.86,1,.91)
      tier(h*.86,h,.91,.64)
    }else if(style===6)tier(-3,h,1,.89)
    else{
      tier(-3,h,1,1)
      if(w>9)tier(h,h+1+rand()*3,.57,.57,8)
    }
  }
  for(const row of landmarks)tower(...row)
  // Separate elevations and shore outlines instead of a ring around the camera.
  // Hong Kong Island recedes towards Wan Chai and turns west beyond Sheung Wan.
  function band(ax:number,az:number,bx:number,bz:number,low:number,high:number,offices:boolean){
    const l=Math.hypot(bx-ax,bz-az),yaw=Math.atan2(az-bz,bx-ax)
    for(let u=0;u<l;){
      const w=(offices?14:9)+rand()*(offices?22:17),d=10+rand()*18
      const x=ax+(u/l)*(bx-ax)+28*(rand()-.5),z=az+(u/l)*(bz-az)+12*(rand()-.5)
      u+=w+rand()*12
      if(landmarks.some(([i,j])=>Math.hypot(i-x,j-z)<w/2+26))continue
      const h=low+(high-low)*rand()**1.4
      const style=offices?(rand()>.57?1:2):(rand()>.4?0:2)
      tower(x,z,w,d,h,style,yaw+.48*(rand()-.5))
    }
  }
  band(1180,-1720,1120,135,34,86,false)
  band(1120,148,767,876,32,79,false)
  band(776,888,465,1630,29,72,false)
  band(925,-1450,876,87,14,62,true)
  band(858,97,661,665,15,55,true)
  band(553,723,346,1630,16,52,true)
  band(-135,-1640,-197,423,27,87,false)
  band(-204,422,-614,1312,26,87,false)
  band(114,-1280,92,-368,14,54,true)
  band(100,-362,31,20,11,35,true)
  band(-157,80,-224,330,17,45,true)
  band(-240,353,-446,978,19,56,true)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('tone',new T.Float32BufferAttribute(tone,4))
  geo.setAttribute('wall',new T.Float32BufferAttribute(wall,4))
  geo.setIndex(index)
  return geo
}

export function urbanHorizon(parent:T.Object3D,uniforms:Record<string,T.IUniform>){
  const material=new T.ShaderMaterial({
    uniforms,toneMapped:false,
    vertexShader:`
      attribute vec4 tone, wall;
      varying vec4 tint,face;
      varying vec2 q;
      varying float metres, altitude;
      void main(){
        q=uv; tint=tone; face=wall;
        metres=distance(position.xz,cameraPosition.xz);
        altitude=position.y;
        vec4 clip=projectionMatrix*viewMatrix*vec4(position,1.);
        // Reserve the last depth interval for the distant shells. Props and the
        // waterfront retain their actual depth, even with the short street lens.
        clip.z=clip.w*(1.-.000039*clamp(1.-metres/3100.,0.,1.));
        gl_Position=clip;
      }`,
    fragmentShader:`
      uniform float night, twilight, wet, hour;
      uniform vec3 haze, sun;
      varying vec4 tint,face;
      varying vec2 q;
      varying float metres, altitude;
      float hash(vec2 id){
        vec3 p=fract(vec3(id.xyx)*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      void main(){
        float style=face.w;
        float fade=smoothstep(118.,205.,metres);
        if(fade<1. && hash(floor(gl_FragCoord.xy*.5))>fade)discard;
        float warm=twilight*(1.-wet);
        float incidence=dot(face.xy,sun.xz);
        float facing=max(incidence,0.)*(1.-wet);
        float balcony=float(style<.5);
        vec2 pane=vec2(q.x*max(1.,floor(face.z*.62)),altitude*.46);
        vec2 bandwidth=max(fwidth(pane),vec2(.015));
        vec2 p=fract(pane);
        vec2 cell=floor(pane)+floor(tint.a*193.);
        float office=hash(floor(cell/vec2(4.,2.)));
        float room=hash(cell);
        float sharp=1.-smoothstep(.32,1.57,max(bandwidth.x,bandwidth.y));
        vec2 marks=smoothstep(vec2(.22,.17),vec2(.46,.49),abs(p-.5));
        float grille=mix(.32,max(marks.x*.79,marks.y),sharp);
        float mullion=1.-smoothstep(.03,.15+bandwidth.x*.23,abs(fract(pane.x*.25)-.5));
        float spandrel=1.-smoothstep(.026,.11+bandwidth.y*.12,abs(fract(pane.y*.2)-.5));
        float panel=max(mullion,spandrel);
        float edge=smoothstep(.42,.498,abs(q.x-.5));
        vec3 base=tint.rgb*(.57+face.x*.14+.15*face.y+facing*.76);
        base+=vec3(.039,.062,.097)*q.y;
        base+=vec3(.49,.23,.085)*warm*(.18+.85*facing);
        base*=.56+grille*.91+.21*room*sharp;
        base+=vec3(.069,.088,.095)*panel*sharp;
        base+=vec3(.17,.17,.16)*edge*max(.39,abs(face.x));
        vec3 nightWall=mix(vec3(.004,.012,.032),.16*tint.rgb,.66+face.y*.3);
        vec3 colour=mix(base,nightWall,night);
        float shut=smoothstep(21.+office*2.,23.9,hour)*(1.-balcony);
        float open=mix(.399,.112,shut);
        open*=mix(.15,1.,smoothstep(5.,7.,hour))*(1.-smoothstep(23.,24.,hour)*.85);
        float glass=mix(.132*open,step(room*.68+office*.32,open)*(1.-grille)*(1.-panel*.63),sharp);
        float temp=hash(floor(cell/vec2(5.,3.))+vec2(21.,37.));
        vec3 lamp=mix(vec3(1.,.49,.21),vec3(.29,.74,.99),step(.47,temp));
        lamp=mix(lamp,vec3(1.,.88,.61),step(.78,temp));
        lamp*=.59+hash(floor(cell/vec2(3.,1.))+.32)*.55;
        float rim=0.;
        if(style>2.5&&style<3.5){
          rim=smoothstep(.81,.9,q.y)*(.42+.52*marks.x)+step(.975,q.y);
          rim+=edge*.53;
        }else if(style>3.5&&style<4.5){
          lamp=vec3(1.,.54,.16);
          rim=step(.74,q.y)*(.21+.6*edge)+.11*edge;
        }else if(style>4.5&&style<5.5){
          float crossBeam=abs(abs(fract(q.y*2.23)*2.-1.)-q.x);
          rim=1.-smoothstep(.022,.051+fwidth(crossBeam),crossBeam);
          rim+=edge*.61;
          lamp=vec3(.79,.89,1.);
          colour+=.17*rim;
        }else if(style>5.5&&style<6.5){
          rim=step(.971,q.y)+step(.86,q.y)*marks.x*.46+edge*.44;
          lamp=vec3(.47,.82,1.);
        }else if(style>8.5){
          lamp=vec3(.29,.91,1.);
          rim=step(.78,q.y)*(.18+edge*.46)+.14*step(.96,fract(q.y*19.));
        }else if(style>6.5){
          rim=style<7.5?.65:0.;
          glass=0.;
        }else{
          rim=step(.963,q.y)*step(.74,tint.a);
          float trace=smoothstep(.435,.499,abs(q.x-.5));
          vec3 line=mix(vec3(.049,.31,.44),vec3(.57,.128,.19),step(.73,tint.a));
          colour+=line*(.24*trace+.61*rim)*night*(1.-.67*wet);
          rim*=.26;
        }
        colour+=lamp*(.82*glass+.75*rim)*smoothstep(.05,.84,night+.35*warm);
        float fog=smoothstep(60.,1780.,metres);
        fog=.092+fog*.76+.114*(1.-smoothstep(0.,25.,altitude))+.44*wet;
        colour=mix(colour,haze,clamp(fog,.07,.96));
        gl_FragColor=vec4(colour,1.);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(skylineGeometry(),material)
  mesh.name='Victoria Harbour · distant towers'
  mesh.frustumCulled=false
  mesh.renderOrder=1001
  parent.add(mesh)
  return mesh
}
