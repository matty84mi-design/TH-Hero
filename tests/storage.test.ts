import '../src/dev/fakeDom';
import { describe, expect, it } from 'vitest';
import { LEVELS, createGame } from '../src/level';
import { dayWithout, hourAt, pullLever, stepStorage, updateStorage } from '../src/entities/storage';

const L6 = LEVELS[5], S = L6.storage!;

describe('Livello 6: accumulo', () => {
  it('senza toccare le leve si perde: la bolletta supera il budget', () => {
    const d = dayWithout(L6);
    expect(d.bill).toBeGreaterThan(L6.budget); expect(d.trips).toBeGreaterThan(0);
  });
  it('le leve: CARICA, di nuovo CARICA = riposo, SCARICA', () => {
    const g = createGame(L6);
    pullLever(g, 'charge'); expect(g.bat!.mode).toBe('charge');
    pullLever(g, 'charge'); expect(g.bat!.mode).toBe('idle');
    pullLever(g, 'discharge'); expect(g.bat!.mode).toBe('discharge');
  });
  it('in carica la rete prende di più, in scarica di meno; la batteria si riempie e si svuota', () => {
    const b = { mode: 'charge' as const, soc: 100, grid: 0, trips: 0, tripCd: 0, hourly: [] };
    stepStorage(S, b, 0, 1); expect(b.grid).toBeCloseTo(S.load[0] + S.power, 0); expect(b.soc).toBeGreaterThan(100);
    const c = { mode: 'discharge' as const, soc: 100, grid: 0, trips: 0, tripCd: 0, hourly: [] };
    stepStorage(S, c, 0, 1); expect(c.grid).toBeLessThan(S.load[0]); expect(c.soc).toBeLessThan(100);
  });
  it('oltre il contratto scatta: +500 € una volta, poi qualche secondo di tregua', () => {
    const g = createGame(L6); g.time = (18 / 24) * S.duration; // forno acceso, 460 kW
    updateStorage(g, 0.016); const b1 = g.bill;
    updateStorage(g, 0.016);
    expect(g.bat!.trips).toBe(1); expect(b1).toBeGreaterThan(S.tripCost); expect(g.bill - b1).toBeLessThan(10);
  });
  it('scaricando nel picco non scatta', () => {
    const g = createGame(L6); g.time = (18 / 24) * S.duration; g.bat!.mode = 'discharge'; g.bat!.soc = S.capacity;
    for (let i = 0; i < 60; i++) { updateStorage(g, 1 / 60); g.time += 1 / 60; }
    expect(g.bat!.trips).toBe(0);
  });
  it('a mezzanotte la giornata è finita: vittoria', () => {
    const g = createGame(L6); g.time = S.duration;
    expect(updateStorage(g, 0.016)).toBe('win'); expect(hourAt(S, g.time)).toBe(24);
  });
});
