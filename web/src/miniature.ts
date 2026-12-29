import * as T from 'three'

// Plane in view space through the actual subject. Eye distance and height
// are reconstructed from the current projection, including changes of FOV.
// A foreground awning and the street behind it can share a screen row and
// still have different circles of confusion.
export const miniatureShader = `
  uniform vec4 plane;
  uniform float pixelRadius;
  vec3 defocus(vec2 uv, vec3 center) {
    float z = texture2D(depth,uv).x;
    float d = .08*horizon / (horizon-(horizon-.08)*z);
    float y = (2.*uv.y-1.)*plane.z*d;
    // The street is part of the subject. A positive offset points past
    // the rider towards the opposite kerb, shop windows and fascia.
    float offset = (d-plane.x) + .90*(y-plane.y);
    float amount;
    if(plane.w<0.) amount=.45*smoothstep(50.,128.,d);
    else if(offset<0.) amount=smoothstep(.23,.75,-offset/plane.w);
    else amount=smoothstep(.84,1.68,offset/plane.w);
    if(amount < .002) return center;
    float radius = max(1.,pixelRadius*amount);
    float level = max(0.,log2(.85*radius));
    vec2 stepUV = .60*radius*pixels;
    // A central sample plus six lobes from the colour pyramid integrate
    // a soft disc instead of spreading bright edges into a hollow ring.
    vec3 acc = textureLod(frame,uv,level).rgb * 2.;
    for(int i=0;i<6;i++){
      float a=float(i)*1.04719755+.261799;
      acc+=textureLod(frame,uv+stepUV*vec2(cos(a),sin(a)),level).rgb;
    }
    return mix(center,acc*.125,amount);
  }
`

export function miniatureFocus(){
  const plane={value:new T.Vector4()},pixelRadius={value:1}
  const subject=new T.Vector3()
  return {
    uniforms:{plane,pixelRadius},
    track(camera:T.PerspectiveCamera,point:{x:number,y:number,z:number},height:number,
          nearView:boolean,side:boolean,width:number,screenHeight:number){
      camera.updateMatrixWorld()
      subject.set(point.x,point.y+height,point.z).applyMatrix4(camera.matrixWorldInverse)
      const tangent=1/camera.projectionMatrix.elements[5]
      const metres=2*Math.max(0,-subject.z)*tangent
      // At street scale reserve the full first row of buildings. On
      // portrait screens the taller frame must not pull the skyline into focus.
      const band=side?T.MathUtils.clamp(metres,17,20):T.MathUtils.clamp(metres*.78,10.8,15)
      plane.value.set(-subject.z,subject.y,tangent,nearView?-1:band)
      pixelRadius.value=T.MathUtils.clamp(Math.min(screenHeight,width*1.2)*.0058,2,4)
    },
  }
}
