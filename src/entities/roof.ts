import type { Game } from '../types';
import { sfx } from '../audio';
import { clearHeld } from '../input';
import { toast } from '../ui/island';
import { pick } from '../util';
import { MSG, TXT } from '../ui/messages';
import { hideRoof, renderRoof } from '../ui/roof';
import { fixOne } from './waste';
import { ghostTime } from '../perks';

// Tetto: mini-gioco di memoria. A inizio manche la termocamera si accende da sola per N secondi, poi tocchi i pannelli guasti.

/** READY_DELAY: il "Pronti…" prima che la termocamera si accenda da sola. */
export const WRONG_PANEL = 300, NEXT_DELAY = 1.4, READY_DELAY = 1.2;

function pickHot(n: number, count: number) {
  const all = Array.from({ length: n }, (_, i) => i);
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all.slice(0, count).sort((a, b) => a - b);
}

function newRound(g: Game, round: number) {
  const R = g.level.roof!;
  g.roof = { round, phase: 'ready', t: READY_DELAY, hot: pickHot(R.cols * R.rows, R.rounds[round]), found: [], wrong: [] };
}

export function enterRoof(g: Game) {
  clearHeld(); g.thermal = false;
  newRound(g, 0);
  toast('roof', TXT.roofEnter, 'Sei sul tetto');
  renderRoof(g);
}

export function startIR(g: Game) {
  const r = g.roof; if (!r || r.phase !== 'ready') return;
  r.phase = 'ir'; r.t = g.level.roof!.memorize; sfx.cam();
  renderRoof(g);
}

export function tapPanel(g: Game, i: number) {
  const r = g.roof; if (!r || r.phase !== 'tap' || r.found.includes(i) || r.wrong.includes(i)) return;
  if (r.hot.includes(i)) {
    r.found.push(i); sfx.fix();
    if (r.found.length === r.hot.length) {
      fixOne(g); g.roofDone++; sfx.big();
      r.phase = 'next'; r.t = NEXT_DELAY;
      toast('roof', pick(MSG.roofRound), `Manche ${r.round + 1} superata`);
    }
  } else {
    r.wrong.push(i); g.bill += WRONG_PANEL; sfx.hurt();
    toast('wrong', TXT.roofWrong, `Pannello sano: +${WRONG_PANEL} €`);
  }
  renderRoof(g);
}

/** Ritorna true quando tutte le manche sono finite (livello vinto). */
export function updateRoof(g: Game, dt: number): boolean {
  const r = g.roof; if (!r) return false;
  if (r.phase === 'ready') {
    r.t -= dt;
    if (r.t <= 0) startIR(g);
  } else if (r.phase === 'ir') {
    const before = Math.ceil(r.t); r.t -= dt;
    if (r.t <= 0) { r.phase = 'tap'; r.ghost = ghostTime(g); sfx.cam(); renderRoof(g); }
    else if (Math.ceil(r.t) !== before) renderRoof(g);
  } else if (r.phase === 'tap' && r.ghost && r.ghost > 0) {
    r.ghost -= dt; if (r.ghost <= 0) renderRoof(g);
  } else if (r.phase === 'next') {
    r.t -= dt;
    if (r.t <= 0) {
      if (r.round + 1 >= g.level.roof!.rounds.length) { hideRoof(); return true; }
      newRound(g, r.round + 1); renderRoof(g);
    }
  }
  return false;
}
