// Pure layout for AwsDiagram.vue: spec in, positioned cards, text lines, edges, and legend out.
// Kept free of Vue so `node --test` can pin it (scripts/aws-diagram-layout.test.mjs).
// .mjs on purpose: Slidev auto-registers components/*.{vue,md,js,ts,jsx,tsx} as components, not .mjs.
// ponytail: left-to-right layered layout only (rank = longest path, row = spec order).
// Add a top-to-bottom mode or ELK.js when a diagram outgrows ~7 nodes or needs a vertical flow.

// Projector minimum on the 960px canvas: no text under 14px.
export const FS = { label: 16, sub: 14, edge: 14 }
export const LH = { label: 20, sub: 18 }
// Average glyph width as a share of the font size (bold label, regular sub, mono edge label).
const K = { label: 0.6, sub: 0.52, edge: 0.6 }
const ICON = 40

export function wrap(text = '', px, fs, k) {
  const max = Math.max(1, Math.floor(px / (fs * k)))
  const lines = []
  let line = ''
  for (const word of text.split(' ').filter(Boolean)) {
    const next = line ? `${line} ${word}` : word
    if (next.length > max && line) { lines.push(line); line = word } else line = next
  }
  if (line) lines.push(line)
  return lines
}

const longestWord = (text = '', fs, k) => Math.max(0, ...text.split(' ').map(w => w.length * fs * k))

export function layout(spec, width = 854) {
  const tall = (spec.card ?? 'tall') === 'tall'
  const edges = spec.edges.map(e => ({ kind: 'flow', ...e }))
  const ids = new Set(spec.nodes.map(n => n.id))
  for (const e of edges) if (!ids.has(e.from) || !ids.has(e.to)) throw new Error(`edge ${e.from}->${e.to}: unknown node`)

  // Rank = longest path over flow/dep edges; nodes linked only by assoc share their partner's rank.
  const ranked = edges.filter(e => e.kind !== 'assoc')
  const rank = Object.fromEntries(spec.nodes.map(n => [n.id, 0]))
  for (let i = 0; i < spec.nodes.length; i++)
    for (const e of ranked) rank[e.to] = Math.max(rank[e.to], rank[e.from] + 1)
  const lone = id => !ranked.some(e => e.from === id || e.to === id)
  for (const e of edges.filter(e => e.kind === 'assoc')) {
    if (lone(e.to)) rank[e.to] = rank[e.from]
    else if (lone(e.from)) rank[e.from] = rank[e.to]
  }
  const ranks = Math.max(...Object.values(rank)) + 1
  // Nodes without any edge go to a bottom row so no edge has to cross them.
  const isolated = spec.nodes.filter(n => !edges.some(e => e.from === n.id || e.to === n.id))
  const used = Array(ranks).fill(0)
  const row = {}
  for (const n of spec.nodes) if (!isolated.includes(n)) row[n.id] = used[rank[n.id]]++
  const linkedRows = Math.max(...used)
  isolated.forEach((n, i) => { rank[n.id] = i % ranks; row[n.id] = linkedRows + Math.floor(i / ranks) })
  const rows = linkedRows + Math.ceil(isolated.length / ranks)

  const kinds = [...new Set(edges.map(e => e.kind))].filter(k => spec.legend?.[k])
  const pad = spec.group ? 18 : 0
  const top = pad + (spec.group || kinds.length ? 34 : 0)
  const avail = width - 2 * pad
  const minGap = tall ? 64 : 72
  const chrome = tall ? 12 : 14 + ICON + 12 + 14 // horizontal space a card spends outside its text
  let w = Math.floor(Math.min(tall ? 150 : 240, (avail - (ranks - 1) * minGap) / ranks))
  // A single word wider than the text area cannot wrap: widen every card (down to 40px gaps), or fail loudly.
  const needed = Math.ceil(Math.max(...spec.nodes.map(n => Math.max(longestWord(n.label, FS.label, K.label), longestWord(n.sub, FS.sub, K.sub))))) + chrome
  if (needed > w) {
    const widest = Math.floor((avail - (ranks - 1) * 40) / ranks)
    if (needed > widest) throw new Error(`a label word needs ${needed}px but cards can be at most ${widest}px: shorten it or split the diagram`)
    w = needed
  }
  const gap = ranks > 1 ? (avail - ranks * w) / (ranks - 1) : 0
  const textW = w - chrome

  const sized = spec.nodes.map(n => ({
    ...n,
    lines: wrap(n.label, textW, FS.label, K.label),
    subLines: wrap(n.sub, textW, FS.sub, K.sub),
    rank: rank[n.id],
    row: row[n.id],
  }))
  const textH = Math.max(...sized.map(n => n.lines.length * LH.label + n.subLines.length * LH.sub))
  const head = 12 + ICON + 8 // tall card: padding, icon, gap above the text
  const h = tall ? head + textH + 10 : Math.max(60, 16 + textH + 16)
  const gapY = tall ? 32 : 22

  const nodes = sized.map((n) => {
    const x = pad + n.rank * (w + gap)
    const y = top + n.row * (h + gapY)
    const block = n.lines.length * LH.label + n.subLines.length * LH.sub
    const first = tall ? y + head + 16 : y + h / 2 - block / 2 + 15 // baseline of the first line
    const textX = tall ? x + w / 2 : x + (n.icon ? 14 + ICON + 12 : 14)
    const text = [
      ...n.lines.map((t, j) => ({ t, cls: 'label', y: first + j * LH.label })),
      ...n.subLines.map((t, j) => ({ t, cls: 'sub', y: first + n.lines.length * LH.label + j * LH.sub })),
    ]
    const iconBox = n.icon ? (tall ? { x: x + w / 2 - ICON / 2, y: y + 12 } : { x: x + 14, y: y + h / 2 - ICON / 2 }) : null
    return { ...n, x, y, text, textX, anchor: tall ? 'middle' : 'start', iconBox }
  })
  const at = Object.fromEntries(nodes.map(n => [n.id, n]))

  // Spread ports when several edges leave or enter the same side.
  const portY = (id, side, e) => {
    const list = ranked.filter(x => (side === 'out' ? x.from : x.to) === id)
    const i = list.indexOf(e)
    return at[id].y + h / 2 + (i - (list.length - 1) / 2) * 18
  }

  // One label per source: a fan-out of edges with the same label shows it once.
  const shown = new Set()
  const paths = edges.map((e, i) => {
    const key = `${e.from}|${e.label}`
    const label = e.label && !shown.has(key) ? (shown.add(key), e.label) : undefined
    const a = at[e.from]
    const b = at[e.to]
    const delay = (b.rank + 0.5) * 140
    if (e.kind === 'assoc') {
      const [up, down] = a.y < b.y ? [a, b] : [b, a]
      const x = up.x + w / 2
      return { ...e, i, label, delay, d: `M ${x} ${up.y + h} V ${down.y}`, lx: x + 8, ly: (up.y + h + down.y) / 2 + 5, anchor: 'start', labelLines: [label ?? ''] }
    }
    const sx = a.x + w
    const ex = b.x
    const ey = portY(e.to, 'in', e)
    let sy = portY(e.from, 'out', e)
    if (Math.abs(sy - ey) <= 18) sy = ey // same row: straight line, no small jog
    if (sy === ey) return { ...e, i, label, delay, d: `M ${sx} ${sy} H ${ex}`, lx: (sx + ex) / 2, ly: sy - 10, anchor: 'middle', labelLines: wrap(label, ex - sx - 8, FS.edge, K.edge) }
    // Bent edge: label sits right of the vertical segment, in the gap between rows.
    // ponytail: assumes adjacent rows; a label could hit a card when an edge spans several rows.
    const bend = ex - Math.min(gap / 2, 28)
    return { ...e, i, label, delay, d: `M ${sx} ${sy} H ${bend} V ${ey} H ${ex}`, lx: bend + 8, ly: (sy + ey) / 2 + 5, anchor: 'start', labelLines: [label ?? ''] }
  })

  const height = top + rows * h + (rows - 1) * gapY + pad
  // Legend sits right-aligned in the header row.
  let lx = width - pad
  const legend = kinds.slice().reverse().map((k) => {
    lx -= 46 + spec.legend[k].length * 8.4 + 18
    return { k, x: lx + 18, text: spec.legend[k] }
  }).reverse()

  return { tall, w, h, nodes, paths, legend, height, groupBox: spec.group ? { x: 1, y: 1, w: width - 2, h: height - 2 } : null }
}
