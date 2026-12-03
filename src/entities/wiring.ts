import type { Game } from '../types';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { clearHeld } from '../input';
import { toast } from '../ui/island';
import { TXT } from '../ui/messages';
import { hideWiring, renderWiring } from '../ui/wiring';
import { fixOne } from './waste';

// Impianto inverter (Livello 3): si seziona, si collegano 4 cavi ai morsetti giusti, si riaccende.
// Torna la corrente: l'armadietto dei DPI (serratura elettrica) si apre e la sbarra si alza.

export const WRONG_WIRE = 300;
/** Cavi (a sinistra) e morsetti (a destra): il cavo i va sul morsetto i. */
export const CABLES = [
  { name: 'Stringa FV +', sub: 'dai pannelli del tetto', color: '#D63A3A' },
  { name: 'Stringa FV −', sub: 'dai pannelli del tetto', color: '#2A2E38' },
  { name: 'Linea AC', sub: 'verso il quadro generale', color: '#8A5A30' },
  { name: 'Conduttore di terra', sub: 'giallo-verde, sempre', color: 'repeating-linear-gradient(90deg,#F2C230 0 5px,#2E8F57 5px 10px)' },
];
export const TERMINALS = ['DC +', 'DC −', 'AC L-N', 'PE ⏚'];

function shuffle(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const allComps = (g: Game) => g.comps.every((c) => c.got);
export const wireDone = (g: Game) => !!g.wire && g.wire.conn.every((t, i) => t === i);

export function tryInstall(g: Game) {
  if (g.installed) return;
  const left = g.comps.filter((c) => !c.got).length;
  if (left) { toast('think', TXT.installMissing(left), 'Quadro inverter'); sfx.no(); return; }
  g.wire = { sel: -1, conn: CABLES.map(() => -1), order: shuffle(TERMINALS.length), iso: false };
  clearHeld(); sfx.cam(); renderWiring(g);
}

function spark(g: Game, msg: string) {
  g.bill += WRONG_WIRE; sfx.hurt();
  floatText(g, g.p.x + 6, g.p.y - 6, `+${WRONG_WIRE} €`, '#ff6b6b');
  toast('wrong', msg, 'Scintilla!');
}

export function toggleIso(g: Game) {
  const w = g.wire; if (!w) return;
  if (!w.iso) { w.iso = true; sfx.fix(); }
  else if (wireDone(g)) { finishWiring(g); return; }
  renderWiring(g);
}

export function selectCable(g: Game, c: number) {
  const w = g.wire; if (!w || w.conn[c] === c) return;
  if (!w.iso) { spark(g, TXT.wireLive); renderWiring(g); return; }
  w.sel = c; renderWiring(g);
}

export function selectTerminal(g: Game, t: number) {
  const w = g.wire; if (!w || w.sel < 0 || w.conn.includes(t)) return;
  if (t === w.sel) { w.conn[w.sel] = t; sfx.fix(); }
  else spark(g, TXT.wireWrong(CABLES[w.sel].name, TERMINALS[t]));
  w.sel = -1; renderWiring(g);
}

function finishWiring(g: Game) {
  g.wire = null; hideWiring();
  g.installed = true; fixOne(g); sfx.big();
  g.dpi.forEach((d) => { d.got = true; if (g.gear) g.gear[d.kind] = true; });
  g.ramps.forEach((r) => { if (r.gate) r.locked = false; }); g.solids.forEach((s) => { if (s.gate) s.off = false; });
  const L = g.level;
  if (L.install) { burst(g, L.install.x + 15, L.install.y + 14, '#7fe3a0', 22, 100); floatText(g, L.install.x + 15, L.install.y - 6, 'Corrente tornata', '#7fe3a0'); }
  toast('dpi', TXT.lockerOpen, 'Armadietto DPI aperto');
}

export function closeWiring(g: Game) { g.wire = null; hideWiring(); }
