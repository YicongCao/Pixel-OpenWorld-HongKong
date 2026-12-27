import * as T from 'three'

// Canton-specific lighting uses the installed glass, window and lamp matrices.
// Opaque geometry, including the hero cutaway, keeps its own rendering pipeline.
type State={night:{value:number},wet:{value:number},time:{value:number},hour:{value:number}}
type Point={x:number,z:number,y?:number}
type Glazing=Point & {width:number,yaw:number,tone:T.Color}
type Chip=Point & {y:number,yaw:number}
type Tint=[number,number,number]
const amber=new T.Color('#ffc78b'),linen=new T.Color('#ffe1bc'),jade=new T.Color('#c7e2ff')
const ruby=new T.Color('#ff94a9'),honey=new T.Color('#ffaf65')
const unit=(t:number)=>Math.min(1,Math.max(0,t))
const smooth=(x:number,a:number,b:number)=>T.MathUtils.smoothstep(x,a,b)

// RGBA holds the two baked spill profiles, a streak profile and a wet-surface
// breakup pattern. They are sampled in local metres, never in screen pixels.
function profiles(){
  const n=128,data=new Uint8Array(n*n*4)
  let seed=72391
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let j=0;j<n;j++){
    const v=(j+.5)/n,row=random()
    let grain=0
    for(let i=0;i<n;i++){
      const u=(i+.5)/n*2-1,k=(j*n+i)*4
      const r=Math.hypot(u,2*v-1)
      data[k]=255*unit(1-r*r)**2*(.58+.42*Math.exp(-6*r*r))
      const cone=unit(1-(Math.abs(u)/(.71+.66*v))**3)
      data[k+1]=255*cone*cone*unit(1-v)**2*(.79+.21*Math.exp(-41*v))
      data[k+2]=255*(.67*Math.exp(-53*u*u)+.33*Math.exp(-8*u*u))*unit(1-v*v)**2
      if(i%5===0)grain=random()
      data[k+3]=255*(.39*row+.43*grain+.18*random())
    }
  }
  const tex=new T.DataTexture(data,n,n)
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=tex.needsUpdate=true
  return tex
}

const transparent={
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
}
const shaderEnd=`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

// Non-overlapping receiver heights at the kerb. Keep paint over asphalt and
// contact shadows over spill, and keep the whole layer behind solid props.
function pavement(bays:Glazing[],lamps:Chip[],state:State,profile:T.DataTexture){
  const vertices:number[]=[],props:number[]=[],colours:number[]=[],basis:number[]=[],ids:number[]=[]
  function patch(p:Point,yaw:number,from:number,to:number,w:number,h:number,y:number,
    tone:T.Color,power:number,lamp=false){
    if(to-from<.001)return
    const dx=Math.sin(yaw),dz=Math.cos(yaw),base=vertices.length/3
    for(const v of [from,to])for(const u of [-w,w]){
      vertices.push(p.x+dx*v+dz*u,y,p.z+dz*v-dx*u)
      props.push(u,v,w,h)
      colours.push(tone.r*power,tone.g*power,tone.b*power)
      basis.push(dx,dz,lamp?1:0)
    }
    ids.push(base,base+2,base+1,base+2,base+3,base+1)
  }
  for(const p of bays){
    const side=Math.cos(p.yaw)
    const w=p.width*.68+.537,h=8.53+Math.min(p.width,4.6)*.48
    const gain=.80+.38*hash(p.x+17*p.z)
    if(Math.abs(side)<.1){
      // Haiphong returns share the narrow mouth of the side street.
      patch(p,p.yaw,0,4.57,w,4.57,.231,p.tone,.162)
    }else{
      const kerb=side>0?-p.z:p.z-11.8
      patch(p,p.yaw,0,kerb,w,h,.231,p.tone,.17*gain)
      const length=12.78+1.61*hash(p.x-p.z)
      patch(p,p.yaw,kerb,length,w*1.39,length,.009,p.tone,.097*gain)
    }
  }
  for(const p of lamps){
    const east=p.z<6,yaw=east?0:Math.PI
    const d=east?p.z:11.8-p.z
    patch(p,yaw,-6.06,-d,7.84,6.06,.231,linen,.094,true)
    patch(p,yaw,-d,9.77,7.84,6.06,.009,linen,.067,true)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('profile',new T.Float32BufferAttribute(props,4))
  geometry.setAttribute('radiance',new T.Float32BufferAttribute(colours,3))
  geometry.setAttribute('axis',new T.Float32BufferAttribute(basis,3))
  geometry.setIndex(ids)
  const mat=new T.ShaderMaterial({
    ...transparent,uniforms:{...state,spill:{value:profile}},
    vertexShader:`
      attribute vec4 profile;
      attribute vec3 radiance,axis;
      varying vec3 light,frame,place;
      varying vec4 q;
      void main(){
        q=profile; light=radiance; frame=axis; place=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D spill;
      uniform float night,wet,time;
      varying vec3 light,frame,place;
      varying vec4 q;
      void main(){
        vec3 eye=cameraPosition-place;
        float farFade=1.-smoothstep(51.,88.,length(eye));
        float x=q.x/q.z,d=q.y/q.w;
        float head=frame.z;
        float r=mix(d,d*.5+.5,head);
        vec2 uv=vec2(x*.5+.5,r);
        vec2 pool=texture2D(spill,uv).rg;
        float area=mix(pool.g,pool.r,head);
        float dim=mix(.89,1.,head);
        float wetLight=0.;
        if(wet>.005){
          vec2 axis=frame.xy;
          float along=dot(eye.xz,axis);
          float crossView=dot(eye.xz,vec2(axis.y,-axis.x));
          float slant=clamp(crossView/max(along,6.),-.67,.67);
          // Anchor a narrow wet trail to its source and foreshorten it at
          // oblique angles. The roughness stays put as the player moves.
          vec2 grain=place.xz*vec2(.081,.196);
          float a=texture2D(spill,fract(grain)).a;
          float b=texture2D(spill,fract(grain.yx*vec2(.79,.51)+.31)).a;
          float run=q.y/mix(q.w,9.77,head);
          float spread=mix(.75*q.z,3.23,head);
          float u=(q.x-q.y*slant+(a-.5)*(.54+run*.72))/spread;
          vec2 smear=vec2(u*.5+.5,clamp(run,0.,1.));
          float path=texture2D(spill,smear).b;
          float ripple=.86+.14*sin(time*3.4+23.*b+17.*a);
          float streak=.17+1.97*smoothstep(.44,.83,a*.85+b*.15);
          float gate=smoothstep(.10,.44,along/length(eye))*smoothstep(-.16,.03,run);
          wetLight=path*gate*ripple*streak*(1.-smoothstep(.66,1.,abs(x)));
        }
        float level=(area*dim*(1.-.31*wet)+wetLight*wet*3.09)*night*farFade;
        gl_FragColor=vec4(light*level,1.);
        ${shaderEnd}`,
  })
  const mesh=new T.Mesh(geometry,mat)
  mesh.name='Canton · threshold spill and wet road'
  mesh.renderOrder=-3
  return mesh
}

// The luminous underside and its small diffraction halo are separate. The
// housing still clips the light when viewed from above or behind the arm.
function lanterns(group:T.Group,lamps:Chip[],state:State,profile:T.DataTexture){
  const focus={value:new T.Vector3()}
  const uniforms={...state,focus,spill:{value:profile}}
  // Limit the foreground light itself when it crosses the projected hero,
  // without dimming the pool beneath it or changing the pole's depth.
  const protect=`
    uniform vec3 focus;
    varying float power;
    float visibility(vec4 center){
      vec4 hero=viewMatrix*vec4(focus,1.);
      vec2 delta=center.xy*hero.z/min(-.01,center.z)-hero.xy;
      return (1.-smoothstep(45.,84.,-center.z))*smoothstep(.57,2.22,length(delta));
    }`
  const lens=new T.ShaderMaterial({
    ...transparent,uniforms,
    vertexShader:protect+`
      void main(){
        mat4 lamp=modelViewMatrix*instanceMatrix;
        power=visibility(lamp[3]);
        gl_Position=projectionMatrix*lamp*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float night;
      varying float power;
      void main(){
        gl_FragColor=vec4(vec3(1.16,.83,.48)*night*power,1.);
        ${shaderEnd}`,
  })
  const heads=new T.InstancedMesh(new T.SphereGeometry(.5,12,8),lens,lamps.length)
  const halos=new T.InstancedMesh(new T.PlaneGeometry(),new T.ShaderMaterial({
    ...transparent,uniforms,
    vertexShader:protect+`
      varying vec2 coord;
      void main(){
        vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        coord=uv; power=visibility(center);
        center.xy+=position.xy*vec2(2.65,1.87);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      uniform float night,wet;
      uniform sampler2D spill;
      varying float power;
      varying vec2 coord;
      void main(){
        float f=texture2D(spill,coord).r;
        gl_FragColor=vec4(vec3(.228,.124,.056)*night*power*(1.+.55*wet)*(f+f*f),1.);
        ${shaderEnd}`,
  }),lamps.length)
  lamps.forEach(({x,y,z,yaw},i)=>{
    const m=new T.Matrix4().makeRotationY(yaw)
    m.scale(new T.Vector3(.435,.262,.831)).setPosition(x,y,z)
    heads.setMatrixAt(i,m)
    halos.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y-.092,z))
  })
  heads.name='Canton · illuminated lamp glass'
  halos.name='Canton · lamp halos'
  group.add(heads,halos)
  return (p:Point)=>{focus.value.set(p.x,(p.y??.22)+1.08,p.z)}
}

const hash=(k:number)=>Math.abs(Math.sin(k*31.73+72.68)*452.271)%1

// Only the recessed backing receives colour. Existing mullions, awnings,
// blinds, air conditioners and curtains sit in front of it and write depth.
function rooms(state:State){
  const material=new T.ShaderMaterial({
    ...transparent,uniforms:{...state},
    vertexShader:`
      attribute vec3 room;
      varying vec2 coord;
      varying vec3 tint;
      uniform float hour,night;
      void main(){
        coord=uv;
        float h=mod(hour+12.,24.)-12.;
        float on=1.-smoothstep(room.x-.17,room.x+.17,h);
        float early=smoothstep(4.48+room.z,6.1+room.z,h);
        float evening=smoothstep(-7.3+room.y*2.36,-6.81+room.y*2.36,h);
        float lit=max(early*step(.42,room.z),on*evening);
        vec3 lamp=mix(vec3(1.,.498,.168),vec3(.69,.79,.96),step(.76,room.y));
        tint=night*lit*lamp*(.13+room.z*.353);
        vec4 eye=modelViewMatrix*vec4(position,1.);
        tint*=1.-smoothstep(51.,77.,-eye.z);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 coord;
      varying vec3 tint;
      void main(){
        vec2 p=floor(coord*vec2(68.,52.))/vec2(68.,52.);
        float side=1.-abs(2.*p.x-1.);
        float f=.37+.56*smoothstep(.05,.83,p.y);
        float c=1.-smoothstep(.025,.14,abs(p.y-.78));
        float tube=step(.739,p.y)*step(p.y,.781)*step(.55,side);
        float edge=.54+.46*smoothstep(.01,.17,side);
        gl_FragColor=vec4(tint*edge*(f+c*.49+tube*.89),1.);
        ${shaderEnd}`,
  })
  const batches:T.Mesh[]=[]
  function block(node:T.Object3D){
    const verts:number[]=[],uv:number[]=[],dims:number[]=[],indices:number[]=[]
    return {
      pane(x:number,y:number,z:number,w:number,h:number){
        const key=x+y*3.28+z+node.position.x*2.46
        const shift=-3.17+hash(key+2)*5.81
        if(hash(key+3)<.374)return
        const initial=verts.length/3
        for(const v of [0,1])for(const u of [0,1]){
          verts.push(x+(u-.5)*w,y+(v-.5)*h,z+.006)
          uv.push(u,v)
          dims.push(shift,hash(key+1),hash(key))
        }
        indices.push(initial,initial+1,initial+2,initial+2,initial+1,initial+3)
      },
      done(){
        if(!verts.length)return
        const geometry=new T.BufferGeometry()
        geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
        geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
        geometry.setAttribute('room',new T.Float32BufferAttribute(dims,3))
        geometry.setIndex(indices)
        const mesh=new T.Mesh(geometry,material)
        mesh.name='Canton · occupied windows'
        mesh.visible=false
        node.add(mesh)
        batches.push(mesh)
      },
    }
  }
  return {block,update:(on:boolean)=>{for(const mesh of batches)mesh.visible=on}}
}

type Fades={mesh:T.InstancedMesh,slots:number[],day:number[],added:number[]}
// Module shares materials globally. Bake a multiplier per fixture on the
// existing batch instead of changing other districts or adding point lights.
function fadeBatch(mesh:T.InstancedMesh){
  const target:Fades={mesh,slots:[],day:[],added:[]}
  const col=new T.Color()
  return {
    target,
    capture(i:number,tint:Tint){
      mesh.getColorAt(i,col)
      target.slots.push(i)
      target.day.push(col.r,col.g,col.b)
      target.added.push(col.r*(tint[0]-1),col.g*(tint[1]-1),col.b*(tint[2]-1))
    },
  }
}

function fade(batches:Fades[],amount:number){
  for(const {mesh,slots,day,added} of batches){
    const attr=mesh.instanceColor!
    for(let j=0;j<slots.length;j++){
      const k=j*3
      attr.setXYZ(slots[j],day[k]+amount*added[k],day[k+1]+amount*added[k+1],day[k+2]+amount*added[k+2])
    }
    attr.needsUpdate=true
  }
}

const retail=/^(Canton 100 · showroom|Canton 68–80 · Hanley|Manley House · (Sa Sa|entry|upper storeys)|116–120 · VIP|122–126 · China|Canton Plaza · CITIC|Imperial ·|Silvercord ·|South · [EW] ·|North · W · (Gateway|China Hong Kong|Car park))/

function collect(parent:T.Group,windows:ReturnType<typeof rooms>){
  const lamps:Chip[]=[],bays:Glazing[]=[],fades:Fades[]=[]
  const matrix=new T.Matrix4(),size=new T.Vector3(),local=new T.Vector3()
  for(const obj of parent.children){
    const name=obj.name
    const street=name==='Canton Road · surface and street furniture'||name.startsWith('Avenue ·')
    if(!street&&!retail.test(name))continue
    const showroom=name==='Canton 100 · showroom',sa=name==='Manley House · Sa Sa'
    const side=name.endsWith(' · Haiphong')
    const solar=name.includes('CITIC'),jewels=name.includes('Hanley')||name.includes('Imperial')
    const glassTone=solar?jade:sa?ruby:jewels?honey:name.includes('Silvercord')?linen:amber
    const yaw=obj.rotation.y,s=Math.sin(yaw),c=Math.cos(yaw)
    const entry=(u:number,width:number,tone:T.Color,z=0)=>{
      bays.push({x:obj.position.x+c*u+s*z,z:obj.position.z+c*z-s*u,width,yaw,tone})
    }
    // The Apple curtain wall is one ten-metre pane across two floors. Match
    // showroom.ts joints rather than treating that pane as one emitter.
    if(showroom)for(let i=-4;i<=4;i++)entry(i*2.36,2.09,i===0||i===4?jade:linen,.861)
    if(sa)for(const x of [-1.28,.66])entry(x,x<0?1.52:.91,linen,.29)
    const room=windows.block(obj)
    obj.traverse(node=>{
      if(!(node instanceof T.InstancedMesh)||!node.instanceColor)return
      const plane=node.geometry.type==='PlaneGeometry',mat=node.material
      if(street&&node.geometry.type!=='SphereGeometry')return
      const batch=fadeBatch(node)
      for(let i=0;i<node.count;i++){
        node.getMatrixAt(i,matrix)
        local.setFromMatrixPosition(matrix)
        size.setFromMatrixScale(matrix)
        const {x,y,z}=local
        if(street){
          // furniture.lamp: distinguish the 429 mm lens from its upper hood.
          if(Math.abs(size.x-.429)<.001&&Math.abs(size.z-.825)<.001){
            lamps.push({x:x+obj.position.x,y:y+obj.position.y,z:z+obj.position.z,
              yaw:Math.atan2(matrix.elements[8],matrix.elements[10])})
          }
          continue
        }
        if(mat.transparent){
          if(plane&&mat.map&&size.y>=2.37&&size.y<4.21&&size.x<7.42&&y<2.55&&
            Math.abs(matrix.elements[10]-1)<.01&&(side||Math.abs(Math.cos(yaw))>.99)){
            entry(x,size.x,glassTone,Math.max(0,z))
          }
          continue
        }
        if(mat instanceof T.MeshBasicMaterial&&mat.map&&plane&&y>4.7){
          // windowKit shares its 1.79 m reveal across Manley, Hanley,
          // Imperial, the two southern shop lots and the VIP tower.
          const reveal=Math.abs(size.y-1.79)<.001&&Math.abs(z-.035)<.001
          const tower=name.startsWith('South ·')&&Math.abs(z+.25)<.001&&size.y>9&&size.x<1.59
          const silver=name.startsWith('Silvercord')&&size.y>14
          const high=name.startsWith('122–126')&&size.y>11
          if(reveal||tower||silver||high){
            batch.capture(i,[.093,.151,.235])
            if(reveal)room.pane(x,y,z+(node.parent===obj?0:node.parent!.position.z),size.x-.081,1.71)
            if(tower){
              for(let j=0;j<4;j++){
                const h=y-size.y*.5+1.55+j*2.99
                if(hash(x+obj.position.x+12*j)<.59&&h<19.7)room.pane(x,h,z,size.x-.113,2.212)
              }
            }
          }
        }
        if(!(mat instanceof T.MeshLambertMaterial))continue
        // A local ambient bounce on display tables, shelving and metallic
        // cases. Limit gain to the recess, not the arch, signage or tower.
        const limit=showroom?10.3:4.29
        if(y<.16||y>limit||size.y>4.96||z>(showroom?.29:.51)||z<(showroom?-6:-3.9))continue
        const focus=1-.32*Math.min(1,Math.abs((showroom?y%5.16:y)-1.87)/2.86)
        const amount=(mat.emissiveMap ? .12 : 1)*focus
        const tint:Tint=sa?[4.74,2.136,.93]:solar?[2.93,2.21,1.52]:
          jewels?[5.87,3.32,.87]:showroom?[4.51,3.39,1.21]:[4.46,2.85,1.09]
        batch.capture(i,[1+tint[0]*amount,1+tint[1]*amount,1+tint[2]*amount])
      }
      if(batch.target.slots.length)fades.push(batch.target)
    })
    room.done()
  }
  return {lamps,bays,fades}
}

export function cantonLights(parent:T.Group){
  const state:State={night:{value:0},wet:{value:0},time:{value:0},hour:{value:0}}
  const windows=rooms(state)
  const {lamps,bays,fades}=collect(parent,windows)
  const group=new T.Group(),profile=profiles()
  group.name='Canton · local lights'
  group.visible=false
  group.add(pavement(bays,lamps,state,profile))
  const glow=lanterns(group,lamps,state,profile)
  parent.add(group)
  let gain=0
  return (p:Point,hour:number,night:number,wet:number,time:number)=>{
    const amount=unit(night)*(1-smooth(Math.max(-177-p.x,p.x-207,Math.abs(p.z-6)-25),49,94))
    const visible=amount>.002
    if(!visible&&!group.visible)return
    if(visible!==group.visible)windows.update(visible)
    group.visible=visible
    state.wet.value=unit(wet)
    state.hour.value=hour
    state.night.value=amount
    state.time.value=time
    glow(p)
    const step=visible?Math.round(amount*128)/128:0
    if(step!==gain){fade(fades,step);gain=step}
  }
}
