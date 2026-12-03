import '../src/dev/fakeDom';
import { describe, expect, it } from 'vitest';
import { LEVELS, createGame } from '../src/level';
import { WRONG_PROJECT, bestProduction, blocked, canPlace, cellYields, confirmSolar, faldaOf, openSolar, production, replaySun, tapCell, targetProduction, updateSolar, SUN_TIME } from '../src/entities/solar';

const L5 = LEVELS[4];

describe('Livello 5: progetto con il sole', () => {
  it('ha 3 progetti, 2 quadri caldi e un\'esca', () => {
    expect(L5.solar!.length).toBe(3);
    expect(L5.panels.filter((p) => p.hot).length).toBe(2);
    expect(createGame(L5).total).toBe(5);
  });
  it('le caselle sotto un ostacolo non si possono usare e quella dietro il camino rende meno', () => {
    const S = L5.solar![0], y = cellYields(S);
    expect(blocked(S).has(2)).toBe(true);
    expect(y[2]).toBe(-1);
    expect(y[2 + S.cols]).toBeLessThan(0.5); // subito a nord del camino
    expect(y[5]).toBeGreaterThan(0.95); // angolo libero della falda sud
  });
  it('la falda nord rende meno della sud', () => {
    for (const S of L5.solar!) {
      const y = cellYields(S), sud = Math.max(...y.filter((v, i) => v >= 0 && faldaOf(S, i) === 0)), nord = Math.max(...y.filter((v, i) => v >= 0 && faldaOf(S, i) === 1));
      expect(nord).toBeLessThanOrEqual(0.6 + 1e-9); expect(sud).toBeGreaterThan(nord);
    }
  });
  it('stringa su una sola falda, al massimo N pannelli, si possono sempre togliere', () => {
    const S = L5.solar![0];
    expect(canPlace(S, [0], S.cols * 3)).toBe(false); // falda nord con un pannello già a sud
    expect(canPlace(S, [0], 1)).toBe(true);
    const full = [0, 1, 3, 4, 5, 6];
    expect(canPlace(S, full, 7)).toBe(false);
    expect(canPlace(S, full, 0)).toBe(true);
  });
  it('durante il sole non si posa; dopo SUN_TIME secondi sì', () => {
    const g = createGame(L5); openSolar(g, g.sites[0]);
    tapCell(g, 0); expect(g.solar!.placed).toEqual([]);
    updateSolar(g, SUN_TIME + 0.01); expect(g.solar!.phase).toBe('place');
    tapCell(g, 0); expect(g.solar!.placed).toEqual([0]);
  });
  it('progetto in ombra: +300 € e si riprova; progetto migliore: approvato', () => {
    const g = createGame(L5), S = g.sites[0].data, y = cellYields(S);
    openSolar(g, g.sites[0]); updateSolar(g, SUN_TIME + 0.01);
    const sud = y.map((v, i) => ({ v, i })).filter((o) => o.v >= 0 && faldaOf(S, o.i) === 0);
    const worst = [...sud].sort((a, b) => a.v - b.v).slice(0, S.need).map((o) => o.i);
    worst.forEach((i) => tapCell(g, i));
    expect(production(S, worst)).toBeLessThan(targetProduction(S));
    confirmSolar(g);
    expect(g.bill).toBe(WRONG_PROJECT); expect(g.fixed).toBe(0); expect(g.solar!.phase).toBe('place');
    replaySun(g); expect(g.solar!.phase).toBe('sun'); updateSolar(g, SUN_TIME + 0.01);
    worst.forEach((i) => tapCell(g, i)); // li toglie tutti
    const best = [...sud].sort((a, b) => b.v - a.v).slice(0, S.need).map((o) => o.i);
    best.forEach((i) => tapCell(g, i));
    expect(production(S, best)).toBe(bestProduction(S));
    confirmSolar(g);
    expect(g.fixed).toBe(1); expect(g.sites[0].done).toBe(true);
    updateSolar(g, 2); expect(g.solar).toBeNull();
  });
});
