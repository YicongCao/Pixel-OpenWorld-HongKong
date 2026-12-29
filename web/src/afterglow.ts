import * as T from 'three'

// Filter light cores before the depth-of-field and display conversion. At one
// quarter of the scene resolution the two 9-tap passes need just 1.125 reads
// per output pixel. A warm sign or window can glow without bleaching white hats.
export function afterglow(source:T.Texture){
  const create=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const a=create(),b=create()
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const uniforms={
    inputMap:{value:source},delta:{value:new T.Vector2()},extract:{value:true},
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 p; void main(){p=uv; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 p;
      uniform sampler2D inputMap;
      uniform vec2 delta;
      uniform bool extract;
      vec3 core(vec2 uv) {
        vec3 c=textureLod(inputMap,uv,0.).rgb;
        float peak=max(c.r,max(c.g,c.b));
        float luma=dot(c,vec3(.23,.68,.09));
        return c*smoothstep(.38,.93,peak)*smoothstep(.058,.39,luma);
      }
      void main(){
        vec3 glow;
        if(extract){
          vec2 d=delta;
          glow=.25*(core(p+d)+core(p-d)+core(p+vec2(d.x,-d.y))+core(p+vec2(-d.x,d.y)));
        }else{
          glow=texture2D(inputMap,p).rgb*.18;
          for(int i=1;i<=4;i++){
            float k=float(i);
            vec2 off=delta*(1.8*k-.45);
            glow+=(texture2D(inputMap,p+off).rgb+texture2D(inputMap,p-off).rgb)*(.18-.031*k);
          }
        }
        gl_FragColor=vec4(glow,1.);
      }`,
  }))
  return {
    texture:a.texture,
    resize(w:number,h:number){
      for(const t of [a,b])t.setSize(Math.ceil(w/4),Math.ceil(h/4))
    },
    render(renderer:T.WebGLRenderer){
      const {inputMap,delta,extract}=uniforms
      extract.value=true
      inputMap.value=source
      delta.value.set(.25/a.width,.25/a.height)
      renderer.setRenderTarget(a);renderer.render(mesh,camera)
      extract.value=false
      inputMap.value=a.texture
      delta.value.set(1/a.width,0)
      renderer.setRenderTarget(b);renderer.render(mesh,camera)
      inputMap.value=b.texture
      delta.value.set(0,1/a.height)
      renderer.setRenderTarget(a);renderer.render(mesh,camera)
    },
  }
}
