import * as T from 'three'
import type {SolarLight} from './solar'

// Only the channel at the three authored tide heights. Project an elevation
// above the horizon back into the colour buffer. Short wavelets break up the
// long columns of light. Reject nearer samples (hull, pier, rails) rather
// than dragging a second copy of the ferry all the way to the horizon.
export const reflectionShader = `
  uniform vec4 tideView;
  uniform vec4 shimmer;
  float fleck(vec2 v) {
    vec3 q=fract(v.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float rangeAt(vec2 uv) {
    float z=texture2D(depth,uv).r;
    return .08*horizon/(horizon-(horizon-.08)*z);
  }
  vec3 reflections(vec2 uv, vec3 base) {
    if(tideView.x<=0.) return base;
    float d=rangeAt(uv);
    float slope=(2.*uv.y-1.)*plane.z;
    float h=tideView.x+d*(tideView.y+slope*tideView.z);
    if(abs(h+.75)>.16) return base;
    float wave=shimmer.x;
    vec2 cell=floor(vec2(uv.x*117.+3.*sin(uv.y*120.),uv.y*402.));
    float r=fleck(cell);
    float crest=sin(dot(cell,vec2(.17,.63))+wave*1.41+4.*r);
    float line=.5-.5*tideView.y/(tideView.z*plane.z);
    float spread=clamp(line-uv.y,0.,.9);
    float delta=(.028+.22*spread)*(crest*.38+r-.46);
    vec2 source=vec2(uv.x+.18*delta,line+spread*.39+delta);
    source=clamp(source,vec2(.001),vec2(.999));
    float clear=smoothstep(42.,96.,rangeAt(source));
    vec3 city=textureLod(frame,source,1.15).rgb;
    float glow=shimmer.y;
    float sun=exp(-abs(uv.x-shimmer.z+.29*delta)*10.);
    float glitter=pow(max(0.,crest),6.)*r;
    float weight=(.38+.37*glow)*(.66+.42*crest)*clear;
    vec3 light=mix(vec3(.75,.92,1.),vec3(1.,.43,.12),glow);
    vec3 reflected=mix(base,city,weight*(.32+.45*exp(-2.6*spread)));
    reflected+=glitter*(light*glow*(.07+1.51*sun)+city*clear*.69)*shimmer.w;
    return mix(base,reflected,smoothstep(9.,28.,d)*tideView.w);
  }
`

export function harbourReflection(){
  const tideView={value:new T.Vector4()},shimmer={value:new T.Vector4()}
  const sun=new T.Vector3()
  return {uniforms:{tideView,shimmer},track(camera:T.PerspectiveCamera,light:SolarLight,time:number,strength:number){
    const pitch=camera.rotation.x
    const dir=sun.copy(light.dir).transformDirection(camera.matrixWorldInverse)
    const across=dir.z<-.04 ? .5-.5*dir.x*camera.projectionMatrix.elements[0]/dir.z : -2
    tideView.value.set(strength>0?camera.position.y:0,Math.sin(pitch),Math.cos(pitch),strength*(1-light.wet*.42))
    shimmer.value.set(time,light.twilight,across,1-light.wet*.7)
  }}
}
