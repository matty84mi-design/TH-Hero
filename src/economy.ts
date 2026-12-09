import type { Game, LevelData } from './types';

/** € al secondo: base + quota di sprechi ancora aperti. */
export const billRate = (L: LevelData, fixed: number, total: number) => L.bill.base + L.bill.waste * Math.max(0, 1 - fixed / total);

/** Colori dell'etichetta energetica UE, da G ad A. */
export const CLASSES: [string, string][] = [
  ['G', '#ed1c24'], ['F', '#f37021'], ['E', '#fdb913'], ['D', '#e6d600'], ['C', '#bed630'], ['B', '#50b848'], ['A', '#00a651'],
];

/** G→B in proporzione agli sprechi risolti, A solo con tutto risolto. */
export const classIndex = (fixed: number, total: number) => (fixed >= total ? 6 : Math.min(5, Math.floor((fixed / total) * 6)));

/** Stelle: dalla bolletta; nei livelli a tempo dalle auto cariche (tutte = 3, una in meno = 2, altrimenti 1). */
export const starsFor = (bill: number, L: LevelData, charged = 0) =>
  L.timed ? (charged >= (L.cars?.length ?? 10) ? 3 : charged >= (L.cars?.length ?? 10) - 1 ? 2 : 1)
    : bill < L.stars.three ? 3 : bill < L.stars.two ? 2 : 1;

export interface Counts { b: number; p: number; l: number; m: number; r: number; s: number }
export const counts = (g: Game): Counts => ({
  b: g.bulbs.filter((b) => b.led).length,
  p: g.panels.filter((p) => p.hot && p.fixed).length,
  l: g.leaks.filter((l) => l.fixed).length,
  m: g.meters.filter((m) => m.fixed).length,
  r: g.roofDone,
  s: g.sites.filter((s) => s.done).length,
});
export const totals = (g: Game): Counts => ({ b: g.bulbs.length, p: g.panels.filter((p) => p.hot).length, l: g.leaks.length, m: g.meters.length, r: g.level.roof?.rounds.length ?? 0, s: g.sites.length });

/** Nomi delle categorie di sprechi (singolare, plurale), per tema. */
export const catNames = (g: Game): Record<keyof Counts, [string, string]> => ({
  b: g.level.theme === 'office' ? ['tubo al neon', 'tubi al neon'] : ['lampadina', 'lampadine'],
  p: ['quadro', 'quadri'],
  l: ['perdita', 'perdite'],
  m: g.level.meters.some((x) => x.pitch) ? ['cliente', 'clienti'] : ['misuratore', 'misuratori'],
  r: ['manche sul tetto', 'manche sul tetto'],
  s: ['progetto', 'progetti'],
});

export const allFixed = (g: Game) => g.fixed >= g.total;
