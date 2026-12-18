// Pins the AwsDiagram layout rules. Run: pnpm test (node --test).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FS, layout } from '../components/aws-diagram-layout.mjs'

const node = (id, extra = {}) => ({ id, label: id, ...extra })
const byId = (view, id) => view.nodes.find(n => n.id === id)

test('rank is the longest path over flow and dep edges', () => {
  const v = layout({ nodes: ['a', 'b', 'c'].map(id => node(id)), edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c', kind: 'dep' }, { from: 'a', to: 'c' }] })
  assert.deepEqual(['a', 'b', 'c'].map(id => byId(v, id).rank), [0, 1, 2])
})

test('a node linked only by assoc shares its partner rank, one row below', () => {
  const v = layout({ nodes: ['a', 'b', 'note'].map(id => node(id)), edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'note', kind: 'assoc' }] })
  assert.equal(byId(v, 'note').rank, byId(v, 'b').rank)
  assert.equal(byId(v, 'note').row, byId(v, 'b').row + 1)
})

test('nodes without edges go to a bottom row', () => {
  const v = layout({ nodes: ['a', 'b', 'x', 'y'].map(id => node(id)), edges: [{ from: 'a', to: 'b' }] })
  assert.deepEqual([byId(v, 'x').row, byId(v, 'y').row], [1, 1])
  assert.deepEqual([byId(v, 'x').rank, byId(v, 'y').rank], [0, 1])
})

test('a same-row edge is straight and a fan-out shows its shared label once', () => {
  const v = layout({ nodes: ['a', 'b', 'c'].map(id => node(id)), edges: [{ from: 'a', to: 'b', label: 'finding' }, { from: 'a', to: 'c', label: 'finding' }] })
  assert.match(v.paths[0].d, /^M [\d.]+ [\d.]+ H [\d.]+$/)
  assert.deepEqual(v.paths.map(p => p.label), ['finding', undefined])
})

test('every text line sits inside its card', () => {
  for (const card of ['tall', 'wide']) {
    const v = layout({ card, nodes: [node('a', { label: 'Lambda function', sub: 'isolates EC2 or blocks IAM', icon: 'AWS-Lambda' }), node('b')], edges: [{ from: 'a', to: 'b' }] })
    for (const n of v.nodes) for (const l of n.text) {
      const size = l.cls === 'label' ? FS.label : FS.sub
      assert.ok(l.y - size >= n.y && l.y <= n.y + v.h, `${card} card: "${l.t}" baseline ${l.y} outside ${n.y}..${n.y + v.h}`)
    }
  }
})

test('a single long word widens the cards so it fits', () => {
  const spec = { card: 'wide', nodes: ['GuardDutyStack', 'SecurityHubStack', 'NotificationStack'].map(id => node(id, { icon: 'x' })), edges: [{ from: 'GuardDutyStack', to: 'SecurityHubStack', kind: 'dep' }, { from: 'SecurityHubStack', to: 'NotificationStack', kind: 'dep' }] }
  const v = layout(spec)
  const textW = v.w - (14 + 40 + 12 + 14)
  assert.ok('NotificationStack'.length * FS.label * 0.6 <= textW, `textW ${textW} too narrow`)
  assert.ok(v.nodes.every(n => n.lines.length === 1))
})

test('a word that cannot fit even at the narrowest gaps fails loudly', () => {
  const huge = 'X'.repeat(60)
  assert.throws(() => layout({ nodes: [node('a', { label: huge }), node('b')], edges: [{ from: 'a', to: 'b' }] }), /shorten it or split the diagram/)
})

test('an edge to an unknown node fails loudly', () => {
  assert.throws(() => layout({ nodes: [node('a')], edges: [{ from: 'a', to: 'ghost' }] }), /edge a->ghost: unknown node/)
})
