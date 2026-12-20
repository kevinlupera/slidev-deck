// Renders the same sampler slides in every style preset, so the style is chosen by looking, not by name.
// Usage: pnpm previews <sampler.md> [preset ...]     (presets = styles/presets/*.css; default: all)
// Writes previews/<preset>-NN.png and previews/index.html. Each preset builds in a temp copy of the project.
// ponytail: sequential builds (about 15 s per preset); parallelize only if a deck needs many presets.
import { cp, copyFile, mkdir, mkdtemp, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const run = promisify(execFile)
const [sampler, ...asked] = process.argv.slice(2)
if (!sampler || !existsSync(sampler)) throw new Error('usage: pnpm previews <sampler.md> [preset ...]')
const all = (await readdir('styles/presets')).filter(f => f.endsWith('.css')).map(f => f.slice(0, -4))
const presets = asked.length ? asked : all
for (const p of presets) if (!all.includes(p)) throw new Error(`no styles/presets/${p}.css (have: ${all.join(', ')})`)

await mkdir('previews', { recursive: true })
for (const f of await readdir('previews')) if (/\.png$|^index\.html$/.test(f)) await rm(`previews/${f}`) // keep the sampler
const rows = []
for (const p of presets) {
  const tmp = await mkdtemp(join(tmpdir(), `preview-${p}-`))
  try {
    for (const d of ['components', 'layouts', 'setup', 'public', 'diagrams']) if (existsSync(d)) await cp(d, join(tmp, d), { recursive: true })
    await mkdir(join(tmp, 'styles'), { recursive: true })
    await mkdir(join(tmp, 'scripts'), { recursive: true })
    await copyFile(`styles/presets/${p}.css`, join(tmp, 'styles/index.css'))
    await copyFile(sampler, join(tmp, 'slides.md'))
    await copyFile('package.json', join(tmp, 'package.json'))
    await copyFile('scripts/shoot.mjs', join(tmp, 'scripts/shoot.mjs'))
    await symlink(join(process.cwd(), 'node_modules'), join(tmp, 'node_modules'))
    await run('pnpm', ['exec', 'slidev', 'build'], { cwd: tmp })
    let audit = ''
    try { await run('node', ['scripts/shoot.mjs'], { cwd: tmp }) } catch (e) { audit = String(e.stdout ?? '').split('\n').filter(l => /^\s{3}/.test(l)).join('\n') }
    const shots = (await readdir(join(tmp, 'shots'))).filter(f => /^\d+\.png$/.test(f)).sort()
    for (const f of shots) await copyFile(join(tmp, 'shots', f), `previews/${p}-${f}`)
    rows.push({ p, shots: shots.map(f => `${p}-${f}`), audit })
    console.log(`${p}: ${shots.length} slides${audit ? ' (audit issues, see index.html)' : ''}`)
  } finally { await rm(tmp, { recursive: true, force: true }) }
}
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
await writeFile('previews/index.html', `<!doctype html><meta charset="utf-8"><title>Style previews</title>
<style>body{font:16px system-ui;margin:24px;background:#f4f4f5;color:#111}h2{margin:32px 0 8px}.row{display:flex;gap:12px;flex-wrap:wrap}img{width:460px;border:1px solid #ccc;border-radius:6px}pre{color:#b91c1c;font-size:13px}</style>
<h1>Pick a style</h1>${rows.map(r => `<h2>${esc(r.p)}</h2><div class="row">${r.shots.map(s => `<img src="${s}" alt="${esc(r.p)}">`).join('')}</div>${r.audit ? `<pre>${esc(r.audit)}</pre>` : ''}`).join('')}`)
console.log('open previews/index.html')
