import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir } from 'node:fs/promises'

const out='../.local/menu'
await mkdir(out,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4223}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:360,height:760}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('requestfailed',r=>errors.push(r.url()))
  let downloads=0
  page.on('request',r=>{if(r.url().includes('network-index'))downloads++})
  await page.goto(server.resolvedUrls.local[0]+'?inspect',{waitUntil:'networkidle'})
  await page.waitForSelector('[data-walk]')
  assert.equal(downloads,0)
  const check=async(id,name)=>{
    const bounds=await page.locator(id).evaluate(el=>{
      const r=el.getBoundingClientRect()
      return {clipping:el.scrollWidth-el.clientWidth,visible:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}
    })
    assert(bounds.visible&&bounds.clipping<=1,name+' '+JSON.stringify(bounds))
    await page.screenshot({path:out+'/'+name+'.png'})
  }
  for(const [width,height] of [[360,760],[320,568],[760,360]]){
    await page.setViewportSize({width,height})
    await page.tap('#tours')
    await page.tap('#combo')
    await page.selectOption('#preset','23')
    await page.selectOption('#appendPlan','12')
    await check('#planner','combo-'+width)
    await page.tap('#catalogue')
    await page.selectOption('#transport','bus')
    await page.fill('#lookup','H2K')
    await page.locator('#results button').first().tap()
    await check('#directory','directory-'+width)
    await check('#results','stops-'+width)
    await page.tap('#allLines')
    await page.selectOption('#transport','mtr')
    await page.fill('#lookup','TWL')
    await page.locator('#results button').first().tap()
    await check('#results','rail-'+width)
    await page.tap('#closeDirectory')
    assert.equal(await page.inputValue('#appendPlan'),'12')
    await page.tap('#dismiss')
  }
  assert.equal(downloads,1)
  assert.deepEqual(errors,[])
  console.log('Pass · three touch sizes, selected connection preserved, one lazy directory request')
}finally{
  await browser.close()
  await server.close()
}
