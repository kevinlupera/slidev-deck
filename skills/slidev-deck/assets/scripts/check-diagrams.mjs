// Checks every diagrams/*.diagram.json against the real infrastructure in a CDK cloud assembly.
// Usage: pnpm check-diagrams <path/to/cdk.out>   (run `cdk synth` there first)
// - Nodes with "cfn": "AWS::CloudFormation::Stack": their ids must equal the synthesized stacks, and their
//   "dep" edges (prerequisite -> dependent) must equal the manifest dependencies. Nothing missing, nothing extra.
// - Any other "cfn" type must exist in at least one synthesized template (no invented resources).
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const out = process.argv[2]
if (!out) throw new Error('usage: pnpm check-diagrams <path/to/cdk.out>')
const read = async p => JSON.parse(await readFile(p, 'utf8'))

const manifest = await read(join(out, 'manifest.json'))
const stacks = Object.entries(manifest.artifacts).filter(([, a]) => a.type === 'aws:cloudformation:stack')
const stackIds = new Set(stacks.map(([id]) => id))
const deps = new Set(stacks.flatMap(([id, a]) => (a.dependencies ?? []).filter(d => stackIds.has(d)).map(d => `${d} -> ${id}`)))
const types = new Set()
for (const [, a] of stacks) {
  const t = await read(join(out, a.properties.templateFile))
  for (const r of Object.values(t.Resources ?? {})) types.add(r.Type)
}

const diff = (want, got) => [[...want].filter(x => !got.has(x)), [...got].filter(x => !want.has(x))]
let failures = 0
const fail = msg => { failures++; console.error(`  FAIL ${msg}`) }

for (const f of (await readdir('diagrams')).filter(f => f.endsWith('.diagram.json'))) {
  const s = await read(join('diagrams', f))
  console.log(f)
  const stackNodes = s.nodes.filter(n => n.cfn === 'AWS::CloudFormation::Stack')
  if (stackNodes.length) {
    const [missing, extra] = diff(stackIds, new Set(stackNodes.map(n => n.id)))
    missing.forEach(id => fail(`stack ${id} is synthesized but not drawn`))
    extra.forEach(id => fail(`stack ${id} is drawn but not synthesized`))
    const drawn = new Set(s.edges.filter(e => e.kind === 'dep').map(e => `${e.from} -> ${e.to}`))
    const [missingDeps, extraDeps] = diff(deps, drawn)
    missingDeps.forEach(d => fail(`dependency ${d} is in the manifest but not drawn`))
    extraDeps.forEach(d => fail(`dependency ${d} is drawn but not in the manifest`))
  }
  for (const n of s.nodes.filter(n => n.cfn && n.cfn !== 'AWS::CloudFormation::Stack'))
    if (!types.has(n.cfn)) fail(`node ${n.id}: no ${n.cfn} in any template`)
}
console.log(failures ? `${failures} failure(s)` : 'diagrams match the cloud assembly')
process.exit(failures ? 1 : 0)
