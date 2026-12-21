// Screenshots slides from dist/ and audits them, so the result is judged by evidence, not by eye.
// Usage: pnpm build && pnpm shoot [slide numbers...]   (default: every slide; needs routerMode: hash)
// Writes shots/NN.png, shots/sheet.png (contact sheet) plus color-vision variants (protanopia, deuteranopia, tritanopia, achromatopsia)
// and fails on broken images, when text is under 14px, below WCAG contrast (4.5:1, or 3:1 for large text), off the slide,
// clipped by an overflow-hidden container, or on top of other text.
// ponytail: contrast reads the first painted layer under each text's center; gradients and images count as unknown.
import { createServer } from 'node:http'
import { once } from 'node:events'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { chromium } from 'playwright-chromium'

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2' }
// A failed or skipped build leaves an old dist/ behind; auditing it would pass for the wrong deck.
const [built, edited] = await Promise.all([stat('dist/index.html'), stat('slides.md')]).catch(() => { console.error('shoot: dist/index.html or slides.md missing; run pnpm build first'); process.exit(2) })
if (built.mtimeMs < edited.mtimeMs) { console.error('shoot: dist/ is older than slides.md; run pnpm build first'); process.exit(2) }
// Serves dist/ to this machine only; any path that resolves outside dist/ (e.g. %2e%2e/) is refused.
const root = resolve('dist')
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const file = resolve(root, `.${path.endsWith('/') ? '/index.html' : path}`)
    if (!file.startsWith(root + sep)) throw new Error('outside dist')
    const body = await readFile(file) // read before writing headers, so a missing file can still answer 404
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' }).end(body)
  } catch { res.writeHead(404).end() }
}).listen(0, '127.0.0.1')
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}/`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })
const cdp = await page.context().newCDPSession(page)
await page.goto(`${base}#/overview`) // the overview mounts every slide
await page.waitForTimeout(2000)
const total = await page.evaluate(() => document.querySelectorAll('.slidev-page').length)
const fail = (msg) => { console.error(`shoot: ${msg}`); process.exit(2) }
// An audit that checked nothing must not pass.
if (!total) fail('no slides found on #/overview; build with routerMode: hash and run pnpm build first')
const args = process.argv.slice(2)
for (const a of args) if (!/^\d+$/.test(a) || +a < 1 || +a > total) fail(`"${a}" is not a slide number between 1 and ${total}`)
const targets = args.length ? args.map(Number) : Array.from({ length: total }, (_, i) => i + 1)

async function audit() {
  const rgb = c => (c.match(/[\d.]+/g) ?? []).map(Number)
  const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
  // #slide-content holds the active page plus global layers (global-top.vue); hidden pages have no box.
  const root = document.querySelector('#slide-content') ?? document.body
  const pageBg = rgb(getComputedStyle(document.querySelector('.slidev-layout') ?? document.body).backgroundColor)
  const issues = []
  const glyphs = []
  const slide = root.getBoundingClientRect()
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const seen = new Set()
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement
    if (!walker.currentNode.textContent.replace(/[\s\u200b]/g, '') || seen.has(el)) continue // blank or zero-width spaces (KaTeX struts)
    seen.add(el)
    const box = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    if (!box.width || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue
    if (box.width <= 1 || box.height <= 1 || el.closest('.katex-mathml')) continue // sr-only and KaTeX's MathML copy are not on the slide
    const svg = el instanceof SVGElement
    const fg = rgb(svg ? cs.fill : cs.color)
    // Painted layers under the text center (SVG shape fills, HTML backgrounds), top-down until an opaque one,
    // then composited bottom-up so translucent tints (rgba(..., 0.1)) blend with what is below them.
    const layers = []
    for (const under of document.elementsFromPoint(box.x + box.width / 2, box.y + box.height / 2)) {
      if (['text', 'tspan', 'svg', 'g'].includes(under.localName)) continue // the text's own HTML background counts
      const u = getComputedStyle(under)
      const paint = under instanceof SVGElement ? (u.fill === 'none' ? [] : rgb(u.fill)) : rgb(u.backgroundColor)
      if (paint.length < 3 || (paint[3] ?? 1) === 0) continue
      layers.push(paint)
      if ((paint[3] ?? 1) >= 1) break
    }
    let bg = layers.length && (layers.at(-1)[3] ?? 1) >= 1 ? layers.pop() : pageBg
    for (const l of layers.reverse()) bg = bg.map((c, i) => (i < 3 ? l[i] * l[3] + c * (1 - l[3]) : c))
    const size = parseFloat(cs.fontSize)
    const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700)
    const text = el.textContent.trim().slice(0, 40)
    if (size < 14) issues.push(`font ${size}px < 14px: "${text}"`)
    // Fail closed: a paint the audit cannot read (url(), none, keywords) is reported, never assumed fine.
    if (fg.length < 3 || bg.length < 3) issues.push(`contrast unknown (text paint "${svg ? cs.fill : cs.color}"): "${text}"`)
    else {
      const a = fg[3] ?? 1 // translucent text blends with its background
      const r = ratio(fg.map((c, i) => (i < 3 ? c * a + bg[i] * (1 - a) : c)), bg)
      if (r < (large ? 3 : 4.5)) issues.push(`contrast ${r.toFixed(2)}:1 < ${large ? 3 : 4.5}:1: "${text}"`)
    }

    // Layout: the glyph box must stay on the slide and inside the nearest visible box around it
    // (an element with a border, a background, or overflow clipping).
    const range = document.createRange()
    range.selectNodeContents(walker.currentNode)
    let g = range.getBoundingClientRect()
    if (cs.textOverflow === 'ellipsis') g = box // truncated on purpose: only the visible part counts
    const out = (a, b) => a.left < b.left - 1 || a.right > b.right + 1 || a.top < b.top - 1 || a.bottom > b.bottom + 1
    if (out(g, slide)) issues.push(`outside the slide: "${text}"`)
    if (svg) {
      // SVG text inside a card: the card is the rect drawn first in the same <g>.
      const card = el.closest('g:has(> rect)')?.querySelector(':scope > rect')
      if (card && out(g, card.getBoundingClientRect())) issues.push(`overflows its box: "${text}"`)
    }
    // KaTeX sizes its own glyph boxes (tall symbols exceed their clipping boxes by design): skip the box check, keep font and contrast.
    for (let a = el.closest('.katex') ? null : el; a && a !== root && !(a instanceof SVGElement); a = a.parentElement) {
      const s = getComputedStyle(a)
      const bgPaint = rgb(s.backgroundColor)
      const hasBorder = parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderLeftWidth) > 0
      const hasBackground = bgPaint.length >= 3 && (bgPaint[3] ?? 1) > 0
      const clips = /hidden|clip/.test(s.overflow)
      if (!(hasBorder || hasBackground || clips) || s.display === 'inline') continue
      if (out(g, a.getBoundingClientRect()) && cs.textOverflow !== 'ellipsis') issues.push(`overflows its box: "${text}"`)
      break
    }
    glyphs.push({ el, g, text })
  }
  // Text on top of other text: glyph boxes of unrelated elements overlapping more than a quarter of the smaller one.
  for (let i = 0; i < glyphs.length; i++) for (let j = i + 1; j < glyphs.length; j++) {
    const [a, b] = [glyphs[i], glyphs[j]]
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue
    const w = Math.min(a.g.right, b.g.right) - Math.max(a.g.left, b.g.left)
    const h = Math.min(a.g.bottom, b.g.bottom) - Math.max(a.g.top, b.g.top)
    if (w > 0 && h > 0 && w * h > 0.25 * Math.min(a.g.width * a.g.height, b.g.width * b.g.height))
      issues.push(`text overlaps text: "${a.text}" × "${b.text}"`)
  }
  // Broken images: <img src> and SVG <image href> must resolve to an image (the SPA fallback answers 200 with HTML).
  const srcs = new Set([...root.querySelectorAll('img[src], image')].filter(e => e.getClientRects().length).map(e => e.getAttribute('src') ?? e.getAttribute('href') ?? e.getAttribute('xlink:href')).filter(Boolean))
  await Promise.all([...srcs].map(async u => {
    const r = await fetch(u).catch(() => null)
    if (!r || !r.ok || !(r.headers.get('content-type') ?? '').startsWith('image/')) issues.push(`broken image: ${u}`)
  }))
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
  report[n] = await page.evaluate(audit)
  console.log(`${nn} ${report[n].length ? report[n].map(i => `\n   ${i}`).join('') : 'ok'}`)
}
await writeFile('shots/report.json', JSON.stringify(report, null, 2))

// Contact sheet: every shot on one page, to catch what the audit cannot see (crowding, misalignment, text in images).
const cells = []
for (const n of targets) {
  const nn = String(n).padStart(2, '0')
  const b64 = (await readFile(`shots/${nn}.png`)).toString('base64')
  cells.push(`<figure style="position:relative;margin:0"><img src="data:image/png;base64,${b64}" style="width:640px;display:block"><b style="position:absolute;left:6px;top:4px;color:#ff0;font:20px sans-serif">${nn}</b></figure>`)
}
const sheet = await browser.newPage({ viewport: { width: 1928, height: 400 } })
await sheet.setContent(`<body style="margin:0;background:#333;display:grid;grid-template-columns:repeat(3,640px);gap:4px">${cells.join('')}</body>`)
await sheet.screenshot({ path: 'shots/sheet.png', fullPage: true })
await browser.close()
server.close()
process.exit(Object.values(report).some(r => r.length) ? 1 : 0)
