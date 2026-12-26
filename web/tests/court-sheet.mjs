// Export the exact runtime frames, metadata and a four-way contact sheet.
// Run from web/. No files in assets/ are read or overwritten.
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {cellWidth as w,cellHeight as h,atlasWidth,atlasHeight,anchor,kits,clips,views,courtPixels,standingHeight} from '../src/courtAtlas.ts'
const dir='../.local/wan-chai'
await mkdir(dir,{recursive:true})
const source=await readFile('src/courtAtlas.ts')
const meta={asset_id:'southorn-courts-1',canvas_px:[w,h],foot_anchor_px:anchor,origin:'top left',
  standing_height_px:standingHeight,world_height_m:[1.634,1.746],directions:views,clips,
  duration_ms:{run:1000/7.26,actions:'Event times in southornPlay.ts'},
  source_hash:createHash('sha256').update(source).digest('hex'),frame_rects:[]}
for(const [kit] of kits.entries())for(const [v,direction] of views.entries())for(const [i,clip] of clips.entries()){
  meta.frame_rects.push({kit,direction,clip,rect:[i*w,(kit*views.length+v)*h,w,h]})
}
await writeFile(dir+'/court.json',JSON.stringify(meta,null,2)+'\n')
const b=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await b.newPage()
  const preview=await page.evaluate(([buffer,atlasWidth,atlasHeight,w,h])=>{
    const original=document.createElement('canvas')
    original.width=atlasWidth;original.height=atlasHeight
    const pixels=Uint8ClampedArray.from(atob(buffer),v=>v.charCodeAt())
    original.getContext('2d').putImageData(new ImageData(pixels,atlasWidth,atlasHeight),0,0)
    const sample=document.createElement('canvas')
    sample.width=24*w;sample.height=8*h
    const g=sample.getContext('2d')
    g.fillStyle='#85a18d';g.fillRect(0,0,sample.width,sample.height)
    g.imageSmoothingEnabled=false
    for(let i=0;i<12;i++)for(let j=0;j<4;j++){
      const a=[0,0,0,0,1,2,3,4,5,6,7,10][i],k=j*4+(i<4?i:1)
      g.drawImage(original,a*w,k*h,w,h,i*2*w,j*2*h,2*w,2*h)
    }
    return [original,sample].map(canvas=>canvas.toDataURL().split(',')[1])
  },[Buffer.from(courtPixels()).toString('base64'),atlasWidth,atlasHeight,w,h])
  await Promise.all(preview.map((p,i)=>writeFile(dir+(i?'/players.png':'/court.png'),Buffer.from(p,'base64'))))
}finally{await b.close()}
