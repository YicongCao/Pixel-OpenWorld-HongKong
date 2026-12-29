// Run after npm run build. No source mutation or simulated clock.
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { route } from '../src/walk.ts'

const seconds = Number(process.env.OBSERVE_SECONDS ?? 0)
const out = '../.local/three-frontages'
await mkdir(out, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4196 } })
const errors = []
const checkpoints = []
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('requestfailed', req => errors.push(new URL(req.url()).pathname))
  await page.goto(server.resolvedUrls.local[0] + '?inspect&autoplay=0', { waitUntil: 'networkidle' })
  await page.waitForSelector('canvas[data-walk]', { timeout: 10000 })
  const state = () => page.locator('canvas').evaluate(c => JSON.parse(c.dataset.walk))
  const snap = async name => {
    await page.waitForTimeout(550)
    await page.screenshot({ path: out + '/' + name + '.png' })
    const { x, z, facing, time, yaw } = await state()
    checkpoints.push({ name, x, z, facing, time, yaw })
    console.log(name, x, z)
  }
  const moveTo = async (axis, target) => {
    const delta = target - (await state())[axis]
    if (Math.abs(delta) < 0.19) return
    const key = axis === 'x' ? (delta > 0 ? 'KeyD' : 'ArrowLeft') : (delta > 0 ? 'ArrowDown' : 'KeyW')
    await page.keyboard.down(key)
    try {
      await page.waitForFunction(({ axis, target, delta }) =>
        (JSON.parse(document.querySelector('canvas').dataset.walk)[axis] - target) * Math.sign(delta) >= -0.06,
        { axis, target, delta }, { timeout: 24000 })
    } finally {
      await page.keyboard.up(key)
    }
    assert(Math.abs((await state())[axis] - target) < 0.36)
  }
  const glance = async (key, name) => {
    await page.keyboard.down(key)
    await snap(name)
    await page.keyboard.up(key)
    const yaw = checkpoints.at(-1).yaw
    assert((key === 'KeyE' ? yaw : -yaw) > 0.29)
    await page.waitForFunction(() => Math.abs(JSON.parse(document.querySelector('canvas').dataset.walk).yaw) < 0.01)
  }
  await snap('start')
  const renderer = await page.locator('canvas').evaluate(c => {
    const gl = c.getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return { renderWidth: c.width, renderHeight: c.height, gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) }
  })
  await page.keyboard.press('KeyF')
  await page.keyboard.press('KeyV')
  await snap('close')
  await page.keyboard.press('KeyV')
  await page.waitForTimeout(600)
  await snap('baseline')
  await page.keyboard.press('KeyV')
  await page.keyboard.press('KeyF')
  // The offscreen station queue warms even while paused. Wait until
  // its last render target has been released for the full-state comparison.
  await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.walk).railReady)
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog[open]')
  const paused = await state()
  await page.keyboard.down('KeyD')
  await page.waitForTimeout(350)
  await page.keyboard.up('KeyD')
  assert.deepEqual(await state(), paused)
  await page.keyboard.press('Escape')
  await page.waitForSelector('#pauseSheet:not([open])', { state:'attached' })
  await page.keyboard.down('Shift')
  for (const [i, point] of [...route, ...route.toReversed()].entries()) {
    if (i === 1) {
      await moveTo('x', -12)
      await snap('apple')
      await glance('KeyQ', 'showroom')
    }
    if (i === 2) {
      for (const [x, name] of [[6, 'manley'], [14, 'plaza'], [22, 'imperial']]) {
        await moveTo('x', x)
        await snap(name)
        if (x === 6) await glance('KeyQ', 'street')
        if (x === 22) await glance('KeyE', 'corner')
      }
    }
    await moveTo('x', point.x)
    await moveTo('z', point.z)
    await snap('route-' + i)
    if (i === 3) {
      await page.keyboard.down('KeyE')
      await page.waitForTimeout(480)
      assert.equal(Math.abs((await state()).yaw), 0)
      await page.keyboard.up('KeyE')
    }
    if (i === 0 || i === 5) {
      // The widest lens at both ends exposes the limits of the background geometry.
      await page.keyboard.press('KeyV')
      await page.keyboard.press('KeyV')
      await page.waitForTimeout(600)
      await glance(i === 0 ? 'KeyE' : 'KeyQ', 'wide-' + i)
      await page.keyboard.press('KeyV')
    }
  }
  await page.keyboard.up('Shift')
  await page.locator('#pause').click()
  await page.locator('#reset').click()
  await page.waitForTimeout(450)
  assert.equal((await state()).x, -5)
  await page.setViewportSize({ width: 390, height: 844 })
  await snap('portrait')
  await page.mouse.move(140, 600)
  await page.mouse.down()
  await page.mouse.move(218, 600)
  await page.waitForTimeout(550)
  await page.mouse.up()
  await page.waitForTimeout(120)
  const moved = await state()
  assert(moved.x > -4 && !moved.moving)
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.locator('#pause').click()
  await page.locator('#reset').click()
  await page.waitForTimeout(700)
  await page.waitForFunction(() => JSON.parse(document.querySelector('canvas').dataset.walk).time >= 8.15)
  await snap('pass')
  const observation = seconds ? await page.evaluate(async seconds => {
    const times = []
    let first, last
    await new Promise(resolve => {
      function frame(now) {
        first ??= now
        if (last) times.push(now - last)
        last = now
        if (now - first < seconds * 1000) requestAnimationFrame(frame)
        else resolve()
      }
      requestAnimationFrame(frame)
    })
    times.sort((a, b) => a - b)
    return { width: innerWidth, height: innerHeight, seconds: (last - first) / 1000, frames: times.length,
      p50Ms: times[Math.floor(times.length * 0.5)], p95Ms: times[Math.floor(times.length * 0.95)],
      heapBytesAtEnd: performance.memory?.usedJSHeapSize }
  }, seconds) : null
  await snap('returned')
  const result = { browser: browser.version(), renderer, checkpoints, observation, errors }
  await writeFile(out + '/result.json', JSON.stringify(result, null, 2) + '\n')
  console.log({ renderer, observation, errors })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
