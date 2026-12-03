import type { LevelData } from './types';
import type { Best } from './storage';
import { num } from './util';

// Riepilogo del finale: calcoli puri sui record di ogni livello (testabili senza browser).

export interface FinaleRow { id: number; name: string; stars: number; result: string; done: boolean }
export interface Finale { stars: number; max: number; title: string; line: string; bills: number; saved: number; stomps: number | null; enemies: number; rows: FinaleRow[]; hint: string }

/** Titolo in base alle stelle totali: tutte = leggenda, almeno 2 su 3 = PM dell'anno, altrimenti stagista. */
export function finaleTitle(stars: number, max: number) {
  if (stars >= max) return { title: 'Leggenda dell\'efficienza', line: 'Tutte le stelle. Il CFO ha fatto incorniciare la tua bolletta e la mostra ai nuovi assunti.' };
  if (stars >= Math.ceil((max * 2) / 3)) return { title: 'PM dell\'anno', line: 'Cinque aziende in classe A. Il CFO ha chiesto il tuo numero, per la prima volta senza minacce.' };
  return { title: 'Stagista promettente', line: 'Le aziende sono in classe A, le bollette un po\' meno. Il CFO ti ha regalato una calcolatrice, «per sicurezza».' };
}

const eur = (v: number) => num(v) + ' €';

export function buildFinale(levels: LevelData[], best: (id: number) => Best | null): Finale {
  const max = levels.length * 3;
  let stars = 0, bills = 0, saved = 0, stomps = 0, enemies = 0, stompsKnown = true;
  const rows = levels.map((L) => {
    const b = best(L.id);
    if (!b) return { id: L.id, name: L.name.replace(/ (S\.p\.A\.|S\.r\.l\.)$/, ''), stars: 0, result: '—', done: false };
    stars += b.stars; bills += b.bill; saved += Math.max(0, L.budget - b.bill);
    if (b.enemies === undefined) stompsKnown = stompsKnown && !L.enemies.length; else { stomps += b.stomps ?? 0; enemies += b.enemies; }
    const result = L.timed && b.charged !== undefined ? `${b.charged}/${b.cars ?? L.cars?.length ?? 0} auto` : eur(b.bill);
    return { id: L.id, name: L.name.replace(/ (S\.p\.A\.|S\.r\.l\.)$/, ''), stars: b.stars, result, done: true };
  });
  const t = finaleTitle(stars, max);
  const missing = rows.filter((r) => r.stars < 3).map((r) => r.id);
  const next = stars >= max ? null : stars >= Math.ceil((max * 2) / 3) ? 'Leggenda dell\'efficienza' : 'PM dell\'anno';
  const need = next === 'Leggenda dell\'efficienza' ? max - stars : Math.ceil((max * 2) / 3) - stars;
  const list = missing.length === 1 ? `Il Livello ${missing[0]} ti aspetta.` : `I livelli ${missing.slice(0, -1).join(', ')} e ${missing[missing.length - 1]} ti aspettano.`;
  const hint = next ? `Mancano ${need} ${need === 1 ? 'stella' : 'stelle'} per «${next}». ${list}` : 'Hai preso tutto. Puoi solo abbassare le bollette, per puro orgoglio.';
  return { stars, max, ...t, bills, saved, stomps: stompsKnown ? stomps : null, enemies, rows, hint };
}
