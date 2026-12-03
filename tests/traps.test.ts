import '../src/dev/fakeDom';
import { describe, expect, it } from 'vitest';
import { LEVELS, createGame } from '../src/level';
import { findTraps } from '../src/dev/traps';
import { Nav } from '../src/dev/sim/nav';

describe('nessuna trappola: da ovunque si arrivi, si può ancora finire il livello', () => {
  for (const L of LEVELS) for (const ph of (L.components ? ['locked', 'open'] : ['open']) as ('locked' | 'open')[]) {
    it(`Livello ${L.id} (${ph === 'locked' ? 'sbarra chiusa' : 'tutto aperto'})`, () => {
      const t = findTraps(L, ph);
      const msg = t.slice(0, 3).map((x) => `da x ${x.x} y ${x.y} non si raggiunge: ${x.cannotReach.join(', ')}`).join(' | ');
      expect(t.length, msg).toBe(0);
    }, 60000);
  }
});

describe('Livello 3: senza impianto acceso non si sale', () => {
  it('con la sbarra chiusa si resta al piano terra', () => {
    const L = LEVELS[2], g = createGame(L);
    const nav = new Nav(g.solids.map((s) => ({ ...s, off: !!s.gate })), g.ramps.map((r) => ({ ...r, locked: !!r.gate })), L.width, L.viewHeight + 30, []);
    const seen = new Set<string>(), q = [nav.node(L.start.x, L.start.y)];
    let highest = L.viewHeight;
    while (q.length && seen.size < 20000) { const n = q.pop()!; if (seen.has(n.key)) continue; seen.add(n.key); highest = Math.min(highest, n.y); for (const e of nav.out(n)) if (e.end) q.push(nav.nodes.get(e.end)!); }
    // y = testa del personaggio. In piedi sullo scaffale più alto del piano terra (640) la testa è a 620;
    // sul primo soppalco (620) sarebbe a 600: quindi deve restare sopra 600.
    expect(highest).toBeGreaterThan(600);
  }, 60000);
});
