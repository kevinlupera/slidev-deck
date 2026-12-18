// Screenshots slides from dist/ and audits them, so the result is judged by evidence, not by eye.
// Usage: pnpm build && pnpm shoot [slide numbers...]   (default: every slide; needs routerMode: hash)
// Writes shots/NN.png plus color-vision variants (protanopia, deuteranopia, tritanopia, achromatopsia)
// and fails when text is under 14px or below WCAG contrast (4.5:1, or 3:1 for large text).
// ponytail: contrast reads the first painted layer under each text's center; gradients and images count as unknown.
import { createServer } from 'node:http'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { chromium } from 'playwright-chromium'

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2' }
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  const file = join('dist', path.endsWith('/') ? 'index.html' : path)
  try { res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file)) }
  catch { res.writeHead(404).end() }
}).listen(0)
const base = `http://localhost:${server.address().port}/`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })
const cdp = await page.context().newCDPSession(page)
await page.goto(`${base}#/overview`) // the overview mounts every slide
await page.waitForTimeout(2000)
const total = await page.evaluate(() => document.querySelectorAll('.slidev-page').length)
const slides = process.argv.slice(2).map(Number).filter(Boolean)
const targets = slides.length ? slides : Array.from({ length: total }, (_, i) => i + 1)

function audit(n) {
  const rgb = c => (c.match(/[\d.]+/g) ?? []).map(Number)
  const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
  const root = document.querySelector(`.slidev-page-${n}`) ?? document.body
  const pageBg = rgb(getComputedStyle(document.querySelector('.slidev-layout') ?? document.body).backgroundColor)
  const issues = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const seen = new Set()
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement
    if (!walker.currentNode.textContent.trim() || seen.has(el)) continue
    seen.add(el)
    const box = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    if (!box.width || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue
    const svg = el instanceof SVGElement
    const fg = rgb(svg ? cs.fill : cs.color)
    let bg = null
    // Topmost painted layer under the text center: an SVG shape fill or an HTML background.
    for (const under of document.elementsFromPoint(box.x + box.width / 2, box.y + box.height / 2)) {
      if (['text', 'tspan', 'svg', 'g'].includes(under.localName)) continue // the text's own HTML background counts
      const u = getComputedStyle(under)
      const paint = under instanceof SVGElement ? (u.fill === 'none' ? [] : rgb(u.fill)) : rgb(u.backgroundColor)
      if (paint.length >= 3 && (paint[3] ?? 1) > 0) { bg = paint; break }
    }
    bg ??= pageBg
    const size = parseFloat(cs.fontSize)
    const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700)
    const r = ratio(fg, bg)
    const text = el.textContent.trim().slice(0, 40)
    if (size < 14) issues.push(`font ${size}px < 14px: "${text}"`)
    if (r < (large ? 3 : 4.5)) issues.push(`contrast ${r.toFixed(2)}:1 < ${large ? 3 : 4.5}:1: "${text}"`)
  }
  return issues
}

await mkdir('shots', { recursive: true })
const report = {}
for (const n of targets) {
  await page.goto(`${base}#/${n}`)
  await page.waitForTimeout(3000)
  const nn = String(n).padStart(2, '0')
  await page.screenshot({ path: `shots/${nn}.png` })
  for (const type of ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia']) {
    await cdp.send('Emulation.setEmulatedVisionDeficiency', { type })
    await page.screenshot({ path: `shots/${nn}-${type}.png` })
  }
  await cdp.send('Emulation.setEmulatedVisionDeficiency', { type: 'none' })
  report[n] = await page.evaluate(audit, n)
  console.log(`${nn} ${report[n].length ? report[n].map(i => `\n   ${i}`).join('') : 'ok'}`)
}
await writeFile('shots/report.json', JSON.stringify(report, null, 2))
await browser.close()
server.close()
process.exit(Object.values(report).some(r => r.length) ? 1 : 0)
