import '../src/dev/fakeDom';
import { describe, expect, it } from 'vitest';
import { LEVELS, createGame } from '../src/level';
import { HAZARD_COST, moverBox, updateHazards, ventBox, ventState } from '../src/entities/hazards';
import { updateEnemies } from '../src/entities/plug';

describe('ostacoli e spine che saltano', () => {
  it('ogni livello ha più spine o ostacoli nuovi', () => {
    expect(LEVELS.map((L) => L.enemies.length)).toEqual([7, 8, 2, 1, 7, 3, 8]);
    expect(LEVELS.map((L) => (L.movers?.length ?? 0) + (L.vents?.length ?? 0))).toEqual([3, 2, 1, 1, 2, 1, 2]);
  });
  it('il vapore: acceso, avviso prima di ripartire, spento', () => {
    const v = { x: 0, every: 3, on: 1, offset: 0 };
    expect([ventState(v, 0.5), ventState(v, 1.5), ventState(v, 2.7)]).toEqual(['on', 'off', 'warn']);
  });
  it('vapore acceso addosso = +300 €, una volta sola grazie all\'invulnerabilità', () => {
    const g = createGame(LEVELS[0]), v = LEVELS[0].vents![0], b = ventBox(g, v);
    g.time = 0.1; g.p.x = v.x - 6; g.p.y = b.y + b.h - g.p.h;
    updateHazards(g, 0.016); updateHazards(g, 0.016);
    expect(g.bill).toBe(HAZARD_COST);
  });
  it('la sedia che rotola fa male e torna indietro ai bordi', () => {
    const g = createGame(LEVELS[1]), m = g.movers[0];
    const b = moverBox(m); g.p.x = b.x; g.p.y = b.y;
    updateHazards(g, 0.016); expect(g.bill).toBe(HAZARD_COST);
    m.x = m.data.max; m.dir = 1; updateHazards(g, 0.016); expect(m.dir).toBe(-1);
  });
  it('la spina con il saltello salta quando ti avvicini, quella normale no', () => {
    const g = createGame(LEVELS[0]), hop = g.enemies.find((e) => e.hop)!, flat = g.enemies.find((e) => !e.hop)!;
    g.p.x = hop.x + 30; g.p.y = hop.y + 13 - g.p.h;
    for (let i = 0; i < 10; i++) updateEnemies(g, 0.016);
    expect(hop.hy).toBeGreaterThan(0); expect(flat.hy).toBe(0);
  });
});
