// Run against an existing build, from web/. No synthetic clock, forced GC,
// screenshots or other pages during measurement. --quick exercises the harness.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { REVISION } from 'three'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const quick = process.argv.includes('--quick')
const config = { quick, rounds: quick ? 1 : 3, seconds: quick ? 20 : 600,
  x: quick ? [-11, 1] : [-29, 29], viewport: { width: 1152, height: 648 } }
const dir = '../.local/street-soak'
await mkdir(dir, { recursive: true })
const report = { config, three: REVISION, errors: [], runs: [] }
const save = name => writeFile(dir + '/' + name + '.json', JSON.stringify(report, null, 2) + '\n')
const percentile = (a, p) => a.toSorted((x,y) => x-y)[Math.ceil(a.length*p)-1]
function summarize(times) {
  const ms = times.reduce((a,b) => a+b,0)
  return { frames: times.length, ms, fps: times.length*1000/ms, p50: percentile(times,.5),
    p95: percentile(times,.95), p99: percentile(times,.99), peak: percentile(times,1),
    over50: times.filter(t => t > 50).length }
}

// Installed before navigation so that Playwright polling delays do not count
// towards time from the navigation start to the first rendered walk state.
function firstFrame() {
  if (document.querySelector('canvas[data-walk]')) {
    window.firstWalkMs = performance.now()
    addEventListener('keydown', () => { window.keyMs = performance.now() }, { once:true })
  } else requestAnimationFrame(firstFrame)
}

// All timing and turnarounds stay inside the page. D starts walking at 1x.
// The first visit to either endpoint and the station warmup are counted even
// when they take unexpectedly long. Only then does the uninterrupted lap begin.
function walk({ config: { x:[left,right], seconds, quick }, long }) {
  const c = document.querySelector('canvas')
  const key = (type,code) => dispatchEvent(new KeyboardEvent(type,{code}))
  const result = { firstWalkMs: window.firstWalkMs, keyMs: window.keyMs, firstMoveMs: null,
    railReadyMs: null, entry: [], entryDistance: 0, warmup: [], switches: [],
    steady: [], slow: [], samples: [], turns: [], distance: 0 }
  const start = performance.now()
  let last, lastX, first, ready, stable, lastMotion = start, nextSample = 0
  let dx = 1, ends = 0, stage = result.entry
  return new Promise((resolve,reject) => {
    function frame(now) {
      const g = JSON.parse(c.dataset.walk)
      if (g.error || !g.heroTracked || !g.calls || g.phase !== 'foot' || g.speed !== 1 ||
          ![g.x,g.y,g.z,g.time].every(Number.isFinite) || Math.abs(g.z+2)>.01 ||
          g.x < left-.3 || g.x > right+.3 || document.hidden) {
        return reject(Error('Invalid street frame '+[g.error,g.x,g.y,g.z,g.phase,g.calls]))
      }
      const dt = last === undefined ? 0 : Math.round((now-last)*1000)/1000
      last = now
      if (dt > 0) stage.push(dt)
      const step = lastX === undefined ? 0 : Math.abs(g.x-lastX)
      lastX = g.x
      if (step > 0 || g.moving) result.firstMoveMs ??= performance.now()
      if (step > 0) lastMotion = now
      if (now-lastMotion > 2000) return reject(Error('No movement near x='+g.x))
      if (g.railReady) result.railReadyMs ??= performance.now()
      if (dx > 0 ? g.x >= right : g.x <= left) {
        ends++
        key('keyup',dx > 0 ? 'KeyD' : 'KeyA')
        dx *= -1
        key('keydown',dx > 0 ? 'KeyD' : 'KeyA')
        if (stable) result.turns.push({ ms:now-stable, x:g.x })
      }
      if (stage === result.entry) {
        result.entryDistance += step
        if (now-start >= (quick ? 2400 : 5000)) {
          if (!long) return resolve(result)
          stage = result.warmup
        }
      }
      if (now-start > 120000 && !stable) return reject(Error('Street warmup timeout'))
      if (stable) {
        const ms = now-stable
        result.distance += step
        if (dt > 50) result.slow.push({ms, dt, x:g.x, calls:g.calls, heap:performance.memory.usedJSHeapSize})
        if (ms >= nextSample) {
          const { x,y,z,hour,time,calls,gpu,crowd } = g
          result.samples.push({ms,x,y,z,hour,time,calls,gpu,crowd,heap:performance.memory.usedJSHeapSize})
          nextSample += 1000
          if (nextSample % 60000 === 0) console.debug('Street '+nextSample/1000+'s, '+result.distance.toFixed(1)+' m')
        }
        if (ms >= seconds*1000) {
          result.elapsedMs = ms
          result.simSeconds = g.time-first
          return resolve(result)
        }
      } else if (long && ends >= 2 && g.railReady && (!ready || now-ready >= 1100)) {
        ready = now
        if (result.switches.length < 3) {
          key('keydown','KeyV')
          key('keyup','KeyV')
          stage = []
          result.switches.push(stage)
        } else {
          stable = now
          first = g.time
          stage = result.steady
        }
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
}

function measure(s) {
  const summary = summarize(s.steady)
  const memory = (from,to) => {
    const heaps = s.samples.filter(r => r.ms>=from*1000 && r.ms<to*1000).map(r => r.heap)
    return {medianBytes:percentile(heaps,.5), lowBytes:percentile(heaps,.05), peakBytes:percentile(heaps,1)}
  }
  if (!quick) {
    const early=memory(60,300), late=memory(360,600)
    s.heap = { early, late, medianGrowthBytes:late.medianBytes-early.medianBytes }
  }
  s.windows = []
  let ms = 0, window = []
  for (const dt of s.steady) {
    ms += dt
    window.push(dt)
    if (ms >= (s.windows.length+1)*config.seconds*1000/3 && s.windows.length < 2) {
      s.windows.push(summarize(window))
      window = []
    }
  }
  s.windows.push(summarize(window))
  s.steady = summary
  s.targets = { p95:summary.p95<=16.7, p99:summary.p99<=25, noStalls:summary.over50===0 }
  console.log(quick ? 'Short check' : 'Steady', summary, s.targets, s.distance, s.heap ?? {})
  assert(s.turns.length>=1 && s.distance>config.seconds*1.8, 'Insufficient displacement')
  assert(Math.abs(s.simSeconds*2.2-s.distance)<.05, 'Unexpected walking speed')
  assert.equal(summary.over50,s.slow.length)
}

const server=await preview({preview:{host:'127.0.0.1',port:4288}})
try {
  for (let i=1; i<=config.rounds; i++) {
    // A fresh Chrome profile, then a normal reload in the same tab.
    const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-precise-memory-info']})
    try {
      report.browser=browser.version()
      const page=await browser.newPage({viewport:config.viewport})
      page.on('pageerror',e=>report.errors.push(e.message))
      page.on('console',m=>{
        if (m.type()==='error') report.errors.push(m.text().slice(0,400))
        if (m.type()==='debug' && m.text().startsWith('Street ')) console.log(m.text())
      })
      page.on('requestfailed',r=>report.errors.push(new URL(r.url()).pathname))
      await page.addInitScript(firstFrame)
      for (const kind of ['cold','warm']) {
        if (kind==='cold') await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'domcontentloaded'})
        else await page.reload({waitUntil:'domcontentloaded'})
        await page.waitForFunction(()=>window.firstWalkMs,null,{timeout:60000})
        const long=kind==='warm' && i===config.rounds
        await page.keyboard.down('KeyD')
        const r=await page.evaluate(walk,{config,long})
        await page.keyboard.up('KeyD')
        await page.keyboard.up('KeyA')
        r.entry=summarize(r.entry)
        r.warmup=long?summarize(r.warmup):null
        r.switches=r.switches.map(summarize)
        report.runs.push({kind,i,...r})
        console.log(i,kind,r.firstWalkMs,r.firstMoveMs,r.entry)
        if (!report.renderer) report.renderer=await page.locator('canvas').evaluate(c=>{
          const gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
          return {width:c.width,height:c.height,gpu:ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}
        })
        if (long) measure(report.runs.at(-1))
        assert(r.firstMoveMs>=r.keyMs && r.keyMs>=r.firstWalkMs && r.entryDistance>r.entry.ms*.0018)
        assert.deepEqual(report.errors,[])
      }
    } finally { await browser.close() }
  }
  await save(quick ? 'quick' : 'result')
} catch (e) {
  report.failure=e.message
  await save('failure')
  throw e
} finally { await server.close() }
