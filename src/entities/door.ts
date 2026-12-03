import type { Game } from '../types';
import { overlap } from '../physics';
import { catNames, counts, totals, type Counts } from '../economy';
import { sfx } from '../audio';
import { toast } from '../ui/island';
import { TXT } from '../ui/messages';
import { enterRoof } from './roof';

/** Porta della Direzione: vittoria solo con tutti gli sprechi risolti. Ritorna true se si vince. */
export function updateDoor(g: Game, dt: number): boolean {
  g.doorCd -= dt;
  if (!overlap(g.p, g.level.door) || g.doorCd > 0) return false;
  // Livello 3: la porta è la botola del tetto e apre il mini-gioco dei pannelli
  if (g.level.roof) { if (!g.roof) enterRoof(g); return false; }
  const c = counts(g), t = totals(g);
  const keys = Object.keys(t) as (keyof Counts)[];
  if (keys.every((k) => c[k] === t[k])) return true;
  const names = catNames(g);
  const m = keys.filter((k) => c[k] < t[k]).map((k) => { const n = t[k] - c[k]; return `${n} ${n > 1 ? names[k][1] : names[k][0]}`; });
  toast('boss', TXT.door(m.join(', '))); sfx.no(); g.doorCd = 3;
  return false;
}
