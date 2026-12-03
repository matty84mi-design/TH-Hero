import { LEVELS } from '../src/level';
import { findTraps } from '../src/dev/traps';
for (const L of LEVELS) for (const ph of (L.components ? ['locked', 'open'] : ['open']) as ('locked' | 'open')[]) {
  const t0 = Date.now(), tr = findTraps(L, ph);
  const groups = new Map<string, { n: number; xs: number[] }>();
  for (const t of tr) { const k = t.cannotReach.join(', '); const gg = groups.get(k) ?? { n: 0, xs: [] }; gg.n++; gg.xs.push(t.x); groups.set(k, gg); }
  console.log(`L${L.id} ${ph}: ${tr.length} posizioni-trappola (${Date.now() - t0} ms)`);
  for (const [k, v] of groups) console.log(`   da x ${Math.min(...v.xs)}-${Math.max(...v.xs)} (${v.n}) non si raggiunge: ${k.slice(0, 160)}`);
}
