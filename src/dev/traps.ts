// Controllo "trappole": da ogni posizione in cui il giocatore può arrivare, deve poter ancora raggiungere
// tutti i bersagli (sprechi, componenti, colonnine, porta). Se no, il livello si può rovinare senza rimedio.
import type { LevelData } from '../types';
import { createGame } from '../level';
import { Nav, type Target } from './sim/nav';

export interface Trap { x: number; y: number; cannotReach: string[] }

export function findTraps(L: LevelData, phase: 'locked' | 'open' = 'open'): Trap[] {
  const g = createGame(L);
  const targets: Target[] = [], names: string[] = [];
  const add = (t: Target, n: string) => { targets.push(t); names.push(n); };
  L.bulbs.forEach((b, i) => add({ kind: 'reach', x: b.x, y: b.y, dx: 22, dy: 42 }, `lampadina ${i + 1}`));
  L.panels.forEach((q, i) => { if (q.hot) add({ kind: 'reach', x: q.x + 12, y: q.y + 12, dx: 22, dy: 30 }, `quadro ${i + 1}`); });
  L.leaks.forEach((l, i) => add({ kind: 'reach', x: l.x, y: l.y, dx: 20, dy: 30 }, `perdita ${i + 1}`));
  L.meters.forEach((m, i) => add({ kind: 'reach', x: m.x + 12, y: m.y + 12, dx: 22, dy: 30 }, `misuratore ${i + 1}`));
  if (L.storage) { add({ kind: 'reach', x: L.storage.charge.x, y: L.storage.charge.y + 10, dx: 22, dy: 30 }, 'leva CARICA'); add({ kind: 'reach', x: L.storage.discharge.x, y: L.storage.discharge.y + 10, dx: 22, dy: 30 }, 'leva SCARICA'); }
  (L.spots ?? []).forEach((s, i) => add({ kind: 'reach', x: s.x, y: s.y - 10, dx: 26, dy: 22 }, `colonnina ${i + 1}`));
  if (phase === 'locked') {
    (L.components ?? []).forEach((c, i) => add({ kind: 'box', box: { x: c.x - 6, y: c.y - 7, w: 12, h: 14 } }, `componente ${i + 1}`));
    if (L.install) add({ kind: 'reach', x: L.install.x + 15, y: L.install.y + 18, dx: 22, dy: 30 }, 'quadro inverter');
  } else if (!L.timed && !L.storage) add({ kind: 'box', box: L.door }, L.roof ? 'tetto' : 'porta');
  const ramps = g.ramps.map((r) => ({ ...r, locked: phase === 'locked' && !!r.gate }));
  const solids = g.solids.map((s) => ({ ...s, off: phase === 'locked' && !!s.gate }));
  const nav = new Nav(solids, ramps, L.width, L.viewHeight + 30, targets);

  // 1) tutte le posizioni raggiungibili dalla partenza (nella fase "open", si parte da dove finisce la fase chiusa: ovunque al piano terra)
  const start = { x: L.start.x, y: L.start.y };
  let n0 = nav.node(start.x, start.y);
  { const p = { x: start.x, y: start.y, w: 12, h: 20, vx: 0, vy: 0, onGround: false, face: 1 as const, coyote: 0, jbuf: 0, inv: 0, act: 0 };
    // lascia cadere fino a terra
    const e = nav.out(nav.node(p.x, p.y)); void e; n0 = nav.node(p.x, p.y); }
  const seen = new Set<string>([n0.key]), order = [n0.key];
  const rev = new Map<string, Set<string>>();
  const hits = new Map<number, Set<string>>(); // bersaglio -> nodi da cui lo si raggiunge direttamente
  for (let i = 0; i < order.length && order.length < 40000; i++) {
    const n = nav.nodes.get(order[i])!;
    for (const e of nav.out(n)) {
      for (const t of e.reach.keys()) { if (!hits.has(t)) hits.set(t, new Set()); hits.get(t)!.add(n.key); }
      if (!e.end) continue;
      if (!rev.has(e.end)) rev.set(e.end, new Set());
      rev.get(e.end)!.add(n.key);
      if (!seen.has(e.end)) { seen.add(e.end); order.push(e.end); }
    }
  }
  // 2) per ogni bersaglio, all'indietro: da quali nodi ci si arriva
  const can = targets.map((_, t) => {
    const ok = new Set<string>(hits.get(t) ?? []), q = [...ok];
    while (q.length) { const k = q.pop()!; for (const p of rev.get(k) ?? []) if (!ok.has(p)) { ok.add(p); q.push(p); } }
    return ok;
  });
  // 3) trappole: nodi raggiungibili da cui almeno un bersaglio non si raggiunge più
  const traps: Trap[] = [];
  for (const k of seen) {
    const miss = targets.map((_, t) => (can[t].has(k) ? null : names[t])).filter((x): x is string => !!x);
    if (miss.length) { const n = nav.nodes.get(k)!; traps.push({ x: Math.round(n.x), y: Math.round(n.y), cannotReach: miss }); }
  }
  return traps;
}
