import type { Game, Meter } from '../types';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { clearHeld } from '../input';
import { toast } from '../ui/island';
import { MSG, TXT } from '../ui/messages';
import { hideQuiz, renderQuiz, setQuizTimer } from '../ui/quiz';
import { pick } from '../util';
import { fixOne } from './waste';
import { quizTime } from '../perks';

/** Secondi per scegliere il circuito e costo di un errore (anche a tempo scaduto). */
export const QUIZ_TIME = 10, WRONG_COST = 200;

const kw = (v: number) => v.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Apre la lettura del quadro. Il giocatore e le spine vampire si fermano, la bolletta no. */
export function openQuiz(g: Game, m: Meter) {
  const t = quizTime(g, m.data.limit ?? QUIZ_TIME);
  g.quiz = { m, sel: 0, t, max: t, wrong: [] };
  clearHeld(); sfx.cam();
  renderQuiz(g.quiz);
}

export function selectCircuit(g: Game, i: number) {
  const q = g.quiz; if (!q || q.wrong.includes(i)) return;
  q.sel = i; renderQuiz(q);
}

/** Sposta la selezione di +1/-1 saltando i circuiti già scartati. */
export function moveSelection(g: Game, d: 1 | -1) {
  const q = g.quiz; if (!q) return;
  const n = q.m.data.circuits.length, start = q.sel < 0 ? (d > 0 ? -1 : n) : q.sel;
  for (let k = 1; k <= n; k++) { const i = (((start + d * k) % n) + n) % n; if (!q.wrong.includes(i)) { q.sel = i; break; } }
  renderQuiz(q);
}

export function confirmCircuit(g: Game) {
  const q = g.quiz; if (!q || q.sel < 0) return; // niente selezione: non si stacca niente
  const c = q.m.data.circuits[q.sel];
  if (c.waste) {
    const m = q.m; closeQuiz(g);
    m.fixed = true; fixOne(g); sfx.big();
    burst(g, m.x + 12, m.y + 8, '#7fc4ff', 20, 100);
    floatText(g, m.x + 12, m.y - 6, m.data.pitch ? 'Firmato!' : `−${kw(c.kw)} kW`, '#7fe3ff');
    toast('meter', pick(m.data.pitch ? MSG.pitch : MSG.meter), m.data.pitch ? 'Contratto firmato' : undefined);
    return;
  }
  if (q.wrong.includes(q.sel)) return;
  q.wrong.push(q.sel); g.bill += WRONG_COST; sfx.hurt();
  floatText(g, g.p.x + 6, g.p.y - 6, `+${WRONG_COST} €`, '#ff6b6b');
  toast('wrong', q.m.data.pitch ? TXT.wrongPitch(c.name) : TXT.wrongCircuit(c.name), q.m.data.pitch ? 'Proposta sbagliata' : undefined);
  // dopo un errore nessuna riga resta selezionata: un secondo tocco non deve pagare un circuito non scelto
  q.sel = -1; renderQuiz(q);
}

export function updateQuiz(g: Game, dt: number) {
  const q = g.quiz; if (!q) return;
  q.t -= dt;
  if (q.t <= 0) {
    closeQuiz(g); g.bill += WRONG_COST; sfx.no();
    floatText(g, g.p.x + 6, g.p.y - 6, `+${WRONG_COST} €`, '#ff6b6b');
    toast('timeout', q.m.data.pitch ? TXT.pitchTimeout : TXT.quizTimeout);
    return;
  }
  setQuizTimer(q.t / q.max);
}

export function closeQuiz(g: Game) { g.quiz = null; hideQuiz(); }
