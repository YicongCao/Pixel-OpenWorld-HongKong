import assert from 'node:assert/strict'

// Read the render buffer in the same animation frame, before WebGL
// discards it. Ignore the wizard, reticle and screen edges. A visible
// hero against a dark, empty background still has nonzero draw calls.
export async function checkStreet(page,where){
  const stats=await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
    const c=document.createElement('canvas')
    c.width=96;c.height=54
    const ctx=c.getContext('2d')
    ctx.drawImage(document.querySelector('canvas'),0,0,c.width,c.height)
    const bytes=ctx.getImageData(0,0,c.width,c.height).data
    const levels=new Set()
    let low=255,high=0,count=0
    for(let y=5;y<47;y++)for(let x=6;x<90;x++){
      if(x>35&&x<62)continue
      const i=(y*c.width+x)*4
      const l=(bytes[i]+2*bytes[i+1]+bytes[i+2])/4
      low=Math.min(low,l);high=Math.max(high,l)
      levels.add(Math.round(l/4))
      count++
    }
    resolve({count,levels:levels.size,range:high-low})
  })))
  console.log(where,stats)
  assert(stats.levels>=12&&stats.range>60,where+' '+JSON.stringify(stats))
  return stats
}
