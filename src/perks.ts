import type { Game } from './types';
import { charById, type Force } from './characters';

// Punti di forza: quello del personaggio scelto più, per 20 secondi, quello del collega chiamato in aiuto.
// Senza personaggio (bot, test) nessun bonus: i numeri restano quelli di Fase 2.

export const HELP_TIME = 20;

export function has(g: Game, f: Force): boolean {
  const own = g.char ? charById(g.char).force : null;
  const help = g.help && g.help.t > 0 ? charById(g.help.id).force : null;
  const on = (x: Force | null) => x === f || (x === 'capo' && f === 'velocista');
  return on(own) || on(help);
}
/** Luca (o Luca chiamato in aiuto): spine e ostacoli si disintegrano al contatto. */
export const smashes = (g: Game) => has(g, 'capo');
/** Frase di battaglia sopra la testa quando Luca disintegra qualcosa (al massimo una ogni 2 s). */
export function battleCry(g: Game) {
  if (g.char !== 'luca' || g.time < (g.cryAt ?? 0)) return;
  g.cryAt = g.time + 2;
  g.floats.push({ x: g.p.x + 6, y: g.p.y - 10, txt: 'Io non dormo mai!', c: '#FFD23A', t: 1.2 });
}

export const speedMul = (g: Game) => (has(g, 'velocista') ? 1.12 : 1);
/** +10% di altezza del salto = velocità iniziale × √1,1. */
export const jumpMul = (g: Game) => (has(g, 'saltatore') ? Math.sqrt(1.1) : 1);
export const thermalDrain = (g: Game) => (has(g, 'termico') ? 5.5 : 11);
/** Memoria: dopo la termografia o il sole, i punti caldi e le ombre restano visibili in trasparenza per qualche secondo (senza attese in più). */
export const ghostTime = (g: Game) => (has(g, 'memoria') ? 3 : 0);
/** Analista: 5 secondi in più per leggere (quadri 10 → 15, riunioni 20 → 25). */
export const quizTime = (g: Game, base: number) => (has(g, 'analista') ? base + 5 : base);
export const hitCost = (g: Game, base: number) => (has(g, 'sicurezza') ? Math.round(base / 2) : base);
export const chargeMul = (g: Game) => (has(g, 'mobilita') ? 1.15 : 1);
export const billMul = (g: Game) => (has(g, 'negoziatore') ? 0.9 : 1);
