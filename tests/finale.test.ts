import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/level';
import { buildFinale, finaleTitle } from '../src/finale';
import type { Best } from '../src/storage';

describe('finale', () => {
  it('3 titoli: tutte le stelle, almeno 2/3, il resto', () => {
    expect(finaleTitle(15, 15).title).toBe('Leggenda dell\'efficienza');
    expect(finaleTitle(10, 15).title).toBe('PM dell\'anno');
    expect(finaleTitle(14, 15).title).toBe('PM dell\'anno');
    expect(finaleTitle(9, 15).title).toBe('Stagista promettente');
  });
  it('somma i record, conta le spine e dice cosa manca', () => {
    const rec: Record<number, Best> = {
      1: { bill: 5000, time: 80, stars: 3, stomps: 7, enemies: 7 }, 2: { bill: 8000, time: 90, stars: 2, stomps: 6, enemies: 8 },
      3: { bill: 14000, time: 200, stars: 3, stomps: 2, enemies: 2 }, 4: { bill: 11000, time: 120, stars: 3, stomps: 1, enemies: 1, charged: 10, cars: 10 },
      5: { bill: 10000, time: 100, stars: 2, stomps: 7, enemies: 7 },
    };
    const F5 = LEVELS.slice(0, 5); // i record dell'esempio coprono i primi 5 livelli
    const f = buildFinale(F5, (id) => rec[id] ?? null);
    expect(f.stars).toBe(13); expect(f.title).toBe('PM dell\'anno');
    expect(f.bills).toBe(48000);
    expect(f.saved).toBe(F5.reduce((a, L) => a + L.budget, 0) - 48000);
    expect([f.stomps, f.enemies]).toEqual([23, 25]);
    expect(f.rows[3].result).toBe('10/10 auto');
    expect(f.hint).toBe('Mancano 2 stelle per «Leggenda dell\'efficienza». I livelli 2 e 5 ti aspettano.');
  });
  it('record vecchi senza spine o livelli mai vinti non rompono il riepilogo', () => {
    const f = buildFinale(LEVELS, (id) => (id === 1 ? { bill: 5000, time: 80, stars: 3 } : null));
    expect(f.stomps).toBeNull(); expect(f.rows[1].result).toBe('—'); expect(f.title).toBe('Stagista promettente');
  });
});
