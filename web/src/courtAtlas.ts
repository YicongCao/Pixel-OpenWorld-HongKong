// Original two-team hard-court sprites. The same shoulders, knees and soles
// are used for left/right, the ends of a pass, the run cycle and the shot.
// Atlas coordinates in this file are measured down from the top left.
export const cellWidth=52,cellHeight=66,anchor=[26,61],standingHeight=46
export const clips=['guard','receive','set','release','carry','pass','trap','kick',
  'run0','run1','run2','run3','run4','run5','run6','run7'] as const
export const views=['front','right','back','left'] as const
export type CourtFrame=typeof clips[number]
export const kits=[
  [0xf4e8cf,0xcc4343,0xa4343a,0x642c3c,0x352c43,0x221d30],
  [0xffca51,0x369fa6,0x26718a,0x205273,0x383151,0x29263c],
  [0x432d39,0xffbe42,0xd7872c,0xa65822,0x403047,0x322439],
  [0xe8d8a8,0xf3f1d5,0xc4b69a,0x927567,0x336867,0x25434a],
]
const complexions=[
  [0xffc68d,0xe79562,0xb86949],
  [0xe9ae7d,0xca805b,0x904938],
  [0xf8b379,0xda8866,0xaf5140],
  [0xffce9f,0xe89969,0xb05b48],
]
export const atlasWidth=cellWidth*clips.length
export const atlasHeight=cellHeight*kits.length*views.length
const ink=0x291f32,hair=0x372c39,shine=0x5d4143,sock=0xffe8c9
const sides=[-1,1]
type Joint=[number,number]

export function courtPixels(){
  const pixels=new Uint8Array(atlasWidth*atlasHeight*4)
  function draw(kit:number,angle:number,frame:number){
    const [piping,bright,mid,low,shorts,under]=kits[kit]
    const [light,warm,shade]=complexions[kit]
    const side=angle%2===1,back=angle===2
    const baseX=frame*cellWidth+anchor[0],baseY=(kit*views.length+angle)*cellHeight+anchor[1]
    const rect=(x:number,y:number,w:number,h:number,tone:number)=>{
      const u=Math.round(x),v=baseY-Math.round(y)
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        const a=baseX+(angle===3?-1-u-i:u+i),k=4*((v+j)*atlasWidth+a)
        pixels[k]=tone>>16; pixels[k+1]=(tone>>8)&255; pixels[k+2]=tone&255; pixels[k+3]=255
      }
    }
    function line(a:Joint,b:Joint,w:number,tone:number){
      const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))))
      const h=Math.floor(w/2)
      for(let i=0;i<=n;i++)rect(a[0]+dx*i/n-h,a[1]+dy*i/n+h,w,w,tone)
    }
    function limb(a:Joint,b:Joint,c:Joint,dark:boolean){
      line(a,b,6,ink);line(b,c,5,ink)
      line(a,b,4,dark?shade:warm);line(b,c,3,dark?warm:light)
      rect(c[0]-2,c[1]+1,4,3,dark?warm:light)
    }
    const run=frame>=8, phase=run?(frame-8)*Math.PI/4:0
    const shot=frame===3,windup=frame===2,pass=frame===5,kick=frame===7
    const dip=windup?3:frame===6||frame===1?2:run?Math.round(Math.abs(Math.sin(phase))):0
    const hip=16-dip,shoulder=hip+13,lean=run||kick?2:pass||frame===1?1:0
    // The far heel and far wrist pass behind the jersey.
    function leg(s:number){
      const wave=run?s*Math.cos(phase):0,lift=run?Math.max(0,s*Math.sin(phase)):0
      const impulse=kick&&s>0,stop=frame===6&&s>0
      const footX=impulse?13:stop?9:side?(run?Math.round(9*wave-4*lift):s*5):5*s
      const kneeX=impulse?9:side?3+Math.round(6*wave+2*lift)+s*2:5*s
      const heel=impulse?9:stop?4:4+Math.round(lift*(side?6:4))
      const q:Joint=[kneeX,impulse?13:9+Math.round(lift*3)-dip]
      const ankle:Joint=[footX,heel]
      limb([s*(side?1:3),hip],q,ankle,s<0&&side)
      line(q,ankle,3,s<0&&side?0xc5ab92:sock)
      rect(footX-2,heel+3,4,1,mid)
      const toe=side?1:s
      const x=footX-3+toe
      rect(x-1,heel,8,4,ink);rect(x,heel,6,2,piping)
      rect(x,heel-2,6,1,0xcfb397)
    }
    function arm(s:number){
      const u=side?lean-s:4*s,v=shoulder-1
      const hand=side?1:s
      const bend:Joint=[u+(side?-3:3*s),v-5]
      const wrist:Joint=[u+(side?3:4*s),v-8]
      if(shot||windup){
        bend[0]=hand*(side?6:9);bend[1]=v+(shot?7:1)
        wrist[0]=hand*(side?10+s:5);wrist[1]=v+(shot?15:10)
      }else if(pass||frame===1||frame===4){
        const reach=pass?15:frame===1?12:7
        bend[0]=side?5:9*s;bend[1]=v-(pass?1:4)
        wrist[0]=hand*(side?reach:5);wrist[1]=v+(pass?1:2)
      }else if(kick){
        bend[0]=s*9;bend[1]=v-1
        wrist[0]=s*13;wrist[1]=v+(s<0?3:-3)
      }else if(run){
        const d=-s*Math.cos(phase)
        bend[0]=side?lean+Math.round(7*d):8*s
        wrist[0]=side?4+Math.round(8*d):5*s
        wrist[1]=v-3+Math.round(6*d)
      }
      limb([u,v],bend,wrist,side&&s<0)
      line([u,v],[u+(bend[0]-u)*.41,v+(bend[1]-v)*.41],5,s<0?low:mid)
      rect(wrist[0]-1,wrist[1]+1,2,1,light)
    }
    for(const s of sides)leg(s)
    const radius=side?5:7
    rect(-radius,hip+4,radius*2,9,ink)
    rect(1-radius,hip+3,2*radius-2,7,shorts)
    rect(1-radius,hip+2,3,6,under)
    rect(2-radius,hip+2,1,6,piping)
    rect(0,hip-2,1,3,ink)
    arm(-1)
    const base=lean-radius+1
    rect(base-1,shoulder,radius*2,12,ink)
    rect(base,shoulder-1,radius*2-2,10,mid)
    rect(base+1,shoulder-1,radius-1,8,bright)
    rect(base+2,shoulder-10,radius*2-5,1,low)
    rect(base,shoulder-10,radius*2-2,1,piping)
    if(!side)for(let i=0;i<2;i++)rect(i*3-2,shoulder-4,2,4,piping)
    rect(lean-2,shoulder+3,4,5,shade)
    rect(lean-3,shoulder-1,6,1,piping)
    // Shared three-tone hair, brows, cheek light and headband. The back
    // has the same height, with the knot on the centre of the nape.
    const u=side?lean+1:0,v=shoulder+14
    rect(u-5,v+1,10,14,ink)
    rect(u-7,v,14,10,ink)
    rect(u-6,v-2,12,10,back?hair:warm)
    if(!back){
      rect(u-3,v-3,9,7,light)
      rect(u-3,v-10,7,2,warm)
      rect(u+1,v-9,4,2,light)
      rect(u+2,v-11,2,1,shade)
      if(side){
        rect(u+5,v-7,3,2,warm)
        rect(u-5,v-7,3,3,light)
      }
      for(const i of side?[4]:[-3,3]){
        rect(u+i-1,v-5,3,1,hair)
        rect(u+i,v-6,2,2,ink)
      }
    }
    rect(u-4,v+2,8,1,ink)
    rect(u-6,v,12,back?10:5,hair)
    rect(u-5,v+1,10,2,hair)
    rect(u-4,v,6,1,shine)
    if(!back)rect(u-6,v-3,side?5:2,5,hair)
    if(kit%2===0){
      rect(u-6,v-3,13,2,bright)
      rect(u-5,v-3,5,1,piping)
    }else{
      rect(u-3,v-4,3,2,hair);rect(u+2,v-4,1,1,shine)
    }
    if(back)rect(u-3,v-10,6,2,ink)
    arm(1)
  }
  for(let kit=0;kit<kits.length;kit++)for(let angle=0;angle<views.length;angle++)
    for(let i=0;i<clips.length;i++)draw(kit,angle,i)
  return pixels
}
