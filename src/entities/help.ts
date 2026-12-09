import type { Game } from '../types';
import { CHARACTERS, FORCES, charById, type Force } from '../characters';
import { HELP_TIME } from '../perks';
import { clearHeld } from '../input';
import { sfx } from '../audio';
import { burst } from '../fx';
import { toast } from '../ui/island';
import { TXT } from '../ui/messages';

// "Chiama un collega": una volta per livello. Il collega arriva e per 20 secondi presta il suo punto di forza.

/** Punti di forza utili in un livello, dal più utile. */
export function usefulForces(g: Game): Force[] {
  const L = g.level, out: Force[] = [];
  if (L.timed) out.push('mobilita', 'velocista');
  if (L.storage) out.push('negoziatore', 'velocista', 'sicurezza');
  if (L.meters.some((m) => m.pitch)) out.push('analista', 'negoziatore');
  else if (L.meters.length) out.push('analista');
  if (L.roof || L.solar) out.push('memoria');
  if (L.panels.some((p) => p.hot)) out.push('termico');
  if (L.enemies.length || L.movers?.length || L.reels) out.push('sicurezza');
  out.push('negoziatore', 'velocista', 'saltatore');
  return [...new Set(out)];
}

/** Colleghi suggeriti (escluso chi gioca): uno per ciascuno dei punti di forza più utili. */
export function suggested(g: Game, n = 3) {
  const used = new Set<string>(), out: string[] = [];
  for (const f of usefulForces(g)) {
    const c = CHARACTERS.find((x) => x.force === f && x.id !== g.char && !used.has(x.id));
    if (c) { out.push(c.id); used.add(c.id); }
    if (out.length >= n) break;
  }
  return out;
}

export function canCallHelp(g: Game) { return !g.helpUsed && g.state === 'play' && !g.quiz && !g.wire && !g.roof && !g.solar; }

export function callHelp(g: Game, id: string) {
  if (g.helpUsed) return;
  const c = charById(id);
  g.help = { id, t: HELP_TIME }; g.helpUsed = true; g.helpOpen = false;
  clearHeld(); sfx.big();
  burst(g, g.p.x + 6, g.p.y + 4, FORCES[c.force].color, 22, 110);
  toast('boss', TXT.helpOn(c.name, FORCES[c.force].name), `Arriva ${c.name}`);
}

export function updateHelp(g: Game, dt: number) {
  if (!g.help || g.help.t <= 0) return;
  g.help.t -= dt;
  if (g.help.t <= 0) toast('boss', TXT.helpOff(charById(g.help.id).name), 'Aiuto finito');
}
