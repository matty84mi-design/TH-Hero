import type { Game } from '../types';
import { sfx } from '../audio';
import { hideCoach, renderCoach } from '../ui/coach';
import { setTutorialDone } from '../storage';

// Tutorial di 20 secondi (Livello 1, prima partita): 4 passi che avanzano quando li fai davvero.
// Durante il tutorial la bolletta è ferma. Passo 5 = messaggio finale per qualche secondo.

export const TUT_STEPS = 4, TUT_END = 3;

export function startTutorial(g: Game) {
  g.tut = { step: 1, x0: g.p.x, t: 0 };
  renderCoach(1);
}

function next(g: Game) {
  const t = g.tut!; t.step++; t.t = 0; sfx.fix();
  if (t.step > TUT_STEPS) setTutorialDone();
  renderCoach(t.step);
}

export function updateTutorial(g: Game, dt: number) {
  const t = g.tut; if (!t) return;
  t.t += dt;
  if (t.step === 1 && Math.abs(g.p.x - t.x0) > 40) next(g);
  else if (t.step === 2 && !g.p.onGround && g.p.vy < -100) next(g);
  else if (t.step === 3 && g.bulbs.some((b) => b.led)) next(g);
  else if (t.step === 4 && g.thermal) next(g);
  else if (t.step > TUT_STEPS && t.t > TUT_END) endTutorial(g);
}

/** La bolletta resta ferma finché il tutorial non è finito (o saltato). */
export const billPaused = (g: Game) => !!g.tut && g.tut.step <= TUT_STEPS;

export function endTutorial(g: Game) {
  if (g.tut && g.tut.step <= TUT_STEPS) setTutorialDone();
  g.tut = null; hideCoach();
}
