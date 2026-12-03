import { describe, expect, it } from 'vitest';
import { billRate, classIndex, starsFor } from '../src/economy';
import { LEVELS, createGame } from '../src/level';

const L = LEVELS[0];

describe('economia (stessi numeri del prototipo)', () => {
  it('bolletta: 250 €/s con tutto aperto, 20 €/s con tutto risolto', () => {
    expect(billRate(L, 0, 15)).toBe(250);
    expect(billRate(L, 15, 15)).toBe(20);
  });
  it('classe: G a 0, B a 14/15, A solo a 15/15', () => {
    expect(classIndex(0, 15)).toBe(0);
    expect(classIndex(14, 15)).toBe(5);
    expect(classIndex(15, 15)).toBe(6);
  });
  it('stelle (numeri di Fase 2): 3 sotto 6.000, 2 sotto 8.000, altrimenti 1', () => {
    expect(starsFor(5999, L)).toBe(3);
    expect(starsFor(6000, L)).toBe(2);
    expect(starsFor(7999, L)).toBe(2);
    expect(starsFor(8000, L)).toBe(1);
  });
  it('Livello 4: stelle dalle auto cariche (10 = 3, 9 = 2, meno = 1)', () => {
    const L4 = LEVELS[3];
    expect([starsFor(99999, L4, 10), starsFor(0, L4, 9), starsFor(0, L4, 8)]).toEqual([3, 2, 1]);
  });
});

describe('Livello 1', () => {
  it('ha 15 sprechi: 8 lampadine, 3 quadri caldi (+2 esche), 4 perdite', () => {
    const g = createGame(L);
    expect(g.total).toBe(15);
    expect(L.bulbs).toHaveLength(8);
    expect(L.panels.filter((p) => p.hot)).toHaveLength(3);
    expect(L.panels.filter((p) => !p.hot)).toHaveLength(2);
    expect(L.leaks).toHaveLength(4);
  });
  it('ha 24 piattaforme, 2 vasche, 7 nemici, lunghezza 3.520 e budget 15.000 (Fase 2)', () => {
    expect(L.platforms).toHaveLength(24);
    expect(L.pits).toHaveLength(2);
    expect(L.enemies).toHaveLength(7);
    expect(L.width).toBe(3520);
    expect(L.budget).toBe(15000);
  });
});
