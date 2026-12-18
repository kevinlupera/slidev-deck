// Copies the official AWS Architecture Icons used by diagrams/*.diagram.json into public/icons/aws/, unmodified.
// Usage: pnpm aws-icons <unzipped-icon-package-dir>
// Package: https://aws.amazon.com/architecture/icons/ (quarterly release; download and unzip it yourself).
// Icon stems: service "AWS-Lambda" -> Arch_AWS-Lambda_48.svg; group "AWS-Cloud_32_Dark" -> AWS-Cloud_32_Dark.svg.
import { copyFile, mkdir, readdir, readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'

const pkg = process.argv[2]
if (!pkg) throw new Error('usage: pnpm aws-icons <unzipped-icon-package-dir>')

const files = new Map()
for (const f of await readdir(pkg, { recursive: true })) if (f.endsWith('.svg')) files.set(basename(f), f)

const stems = new Set()
for (const f of await readdir('diagrams')) {
  if (!f.endsWith('.diagram.json')) continue
  const s = JSON.parse(await readFile(join('diagrams', f), 'utf8'))
  for (const n of s.nodes) if (n.icon) stems.add(n.icon)
  if (s.group?.icon) stems.add(s.group.icon)
}

await mkdir('public/icons/aws', { recursive: true })
const missing = []
for (const stem of stems) {
  const hit = [`${stem}.svg`, `Arch_${stem}_48.svg`, `${stem}_32.svg`].find(n => files.has(n))
  if (!hit) { missing.push(stem); continue }
  await copyFile(join(pkg, files.get(hit)), `public/icons/aws/${stem}.svg`)
  console.log(`icons/aws/${stem}.svg <- ${files.get(hit)}`)
}
if (missing.length) { console.error(`not in package: ${missing.join(', ')}`); process.exit(1) }
