// Fetches the official cloud icons your specs reference into public/icons/<provider>/<stem>.svg, unmodified.
// Usage: pnpm icons [aws|azure|gcp ...] [--from <unzipped-package-dir>]
//   no provider  -> every provider found in diagrams/*.diagram.json and icons.json
//   --from <dir> -> use an already unzipped package instead of downloading (one provider only)
// Stems: diagrams (node.icon, group.icon; provider = node.provider ?? spec.provider ?? "aws") and icons.json
//   { "aws": ["AWS-Lambda"], "azure": ["Function-Apps"], "gcp": ["Cloud-Run"] } for icons used in components.
// The download goes to a temp dir outside the project and only the referenced SVGs are copied.
import { copyFile, mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { findZipUrl, matchIcon, SOURCES } from './icon-sources.mjs'

const args = process.argv.slice(2)
const fromAt = args.indexOf('--from')
const from = fromAt >= 0 ? args.splice(fromAt, 2)[1] : undefined

const wanted = new Map() // provider -> Set(stem)
const want = (p, s) => s && wanted.set(p, (wanted.get(p) ?? new Set()).add(s))
if (existsSync('diagrams')) {
  for (const f of await readdir('diagrams')) {
    if (!f.endsWith('.diagram.json')) continue
    const spec = JSON.parse(await readFile(join('diagrams', f), 'utf8'))
    const def = spec.provider ?? 'aws'
    for (const n of spec.nodes ?? []) want(n.provider ?? def, n.icon)
    want(def, spec.group?.icon)
  }
}
if (existsSync('icons.json')) {
  for (const [p, stems] of Object.entries(JSON.parse(await readFile('icons.json', 'utf8')))) for (const s of stems) want(p, s)
}

const providers = args.length ? args : [...wanted.keys()]
if (!providers.length) throw new Error('no icons referenced: add nodes to diagrams/*.diagram.json or stems to icons.json')
if (from && providers.length !== 1) throw new Error('--from needs exactly one provider')

let failed = false
for (const p of providers) {
  if (!SOURCES[p]) throw new Error(`unknown provider "${p}" (aws, azure, gcp)`)
  let dir = from
  if (!dir) {
    const url = findZipUrl(p, SOURCES[p].page ? await (await fetch(SOURCES[p].page)).text() : '')
    dir = await mkdtemp(join(tmpdir(), `icons-${p}-`))
    const res = await fetch(url)
    if (!res.ok) throw new Error(`download failed (${res.status}): ${url}`)
    await writeFile(join(dir, 'pkg.zip'), Buffer.from(await res.arrayBuffer()))
    await promisify(execFile)('unzip', ['-q', '-o', join(dir, 'pkg.zip'), '-d', join(dir, 'x')])
    console.log(`${p}: ${url}`)
    dir = join(dir, 'x')
  }
  const files = await readdir(dir, { recursive: true })
  await mkdir(`public/icons/${p}`, { recursive: true })
  for (const stem of wanted.get(p) ?? []) {
    const hit = matchIcon(p, stem, files)
    if (!hit) { console.error(`${p}: "${stem}" not in package`); failed = true; continue }
    await copyFile(join(dir, hit), `public/icons/${p}/${stem}.svg`)
    console.log(`icons/${p}/${stem}.svg <- ${hit}`)
  }
}
if (failed) process.exit(1)
