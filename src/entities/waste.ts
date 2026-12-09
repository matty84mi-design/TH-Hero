import type { Bulb, Game, Leak, Meter, Panel, SolarSite } from '../types';
import { allFixed } from '../economy';
import { sfx } from '../audio';
import { fixBulb } from './bulb';
import { tryFixPanel } from './panel';
import { fixLeak } from './leak';
import { openQuiz } from './meter';
import { tryInstall } from './wiring';
import { togglePlug } from './garage';
import { openSolar } from './solar';
import { pullLever } from './storage';

export function fixOne(g: Game) {
  g.fixed++;
  // l'avviso "corri dal Direttore" ha senso solo nei livelli che finiscono alla porta
  if (allFixed(g) && !g.level.timed && !g.level.storage && !g.level.roof) g.allDoneAt = g.time + 0.9;
}

export type Target =
  | { kind: 'bulb'; o: Bulb; x: number; y: number }
  | { kind: 'panel'; o: Panel; x: number; y: number }
  | { kind: 'leak'; o: Leak; x: number; y: number }
  | { kind: 'meter'; o: Meter; x: number; y: number }
  | { kind: 'install'; o: null; x: number; y: number }
  | { kind: 'car'; o: number; x: number; y: number }
  | { kind: 'solar'; o: SolarSite; x: number; y: number }
  | { kind: 'lever'; o: 'charge' | 'discharge'; x: number; y: number };

/** Lo spreco più vicino in orizzontale, entro la portata del giocatore. */
export function findTarget(g: Game): Target | null {
  const p = g.p, cx = p.x + 6, cy = p.y + 10;
  let best: Target | null = null, bd = 1e9;
  const t = (cand: Target, dx: number, dy: number) => {
    const ax = Math.abs(cand.x - cx), ay = Math.abs(cand.y - cy);
    if (ax < dx && ay < dy && ax < bd) { bd = ax; best = cand; }
  };
  g.bulbs.forEach((o) => { if (!o.led) t({ kind: 'bulb', o, x: o.x, y: o.y }, 22, 42); });
  g.panels.forEach((o) => { if (!o.fixed) t({ kind: 'panel', o, x: o.x + 12, y: o.y + 12 }, 22, 30); });
  g.leaks.forEach((o) => { if (!o.fixed) t({ kind: 'leak', o, x: o.x, y: o.y }, 20, 30); });
  g.meters.forEach((o) => { if (!o.fixed) t({ kind: 'meter', o, x: o.x + 12, y: o.y + 12 }, 22, 30); });
  g.spots.forEach((s, i) => { if (s.car >= 0 && g.cars[s.car].state === 'park') t({ kind: 'car', o: i, x: s.x, y: s.y - 10 }, 26, 22); });
  const S = g.level.storage;
  if (S) { t({ kind: 'lever', o: 'charge', x: S.charge.x, y: S.charge.y + 10 }, 22, 30); t({ kind: 'lever', o: 'discharge', x: S.discharge.x, y: S.discharge.y + 10 }, 22, 30); }
  g.sites.forEach((o) => { if (!o.done) t({ kind: 'solar', o, x: o.x, y: o.y + 8 }, 22, 30); });
  const I = g.level.install; if (I && !g.installed) t({ kind: 'install', o: null, x: I.x + 15, y: I.y + 18 }, 22, 30);
  return best;
}

export function doAction(g: Game) {
  const tg = findTarget(g); g.p.act = 0.25;
  if (!tg) { sfx.no(); return; }
  if (tg.kind === 'bulb') fixBulb(g, tg.o);
  else if (tg.kind === 'panel') tryFixPanel(g, tg.o);
  else if (tg.kind === 'leak') fixLeak(g, tg.o);
  else if (tg.kind === 'meter') openQuiz(g, tg.o);
  else if (tg.kind === 'car') togglePlug(g, tg.o);
  else if (tg.kind === 'solar') openSolar(g, tg.o);
  else if (tg.kind === 'lever') pullLever(g, tg.o);
  else tryInstall(g);
}
