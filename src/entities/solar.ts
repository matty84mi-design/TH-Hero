import type { Game, ShadeObstacle, SolarSite, SolarSiteData } from '../types';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { clearHeld } from '../input';
import { toast } from '../ui/island';
import { MSG, TXT } from '../ui/messages';
import { hideSolar, renderSolar, renderSun } from '../ui/solar';
import { pick, num } from '../util';
import { fixOne } from './waste';
import { ghostTime } from '../perks';

// Livello 5: progetto di un impianto. Il sole attraversa il cielo in SUN_TIME secondi e le ombre di camini,
// antenne e alberi passano sulla griglia del tetto. Poi si posano i pannelli (tutti sulla stessa falda)
// e si conferma: serve almeno il PASS della produzione migliore possibile.

export const sunTime = (_g: Game) => SUN_TIME;
export const SUN_TIME = 6, PASS = 0.9, WRONG_PROJECT = 300, DONE_DELAY = 1.6;
/** kWh all'anno di un pannello in pieno sole sulla falda sud; la falda nord rende NORTH. */
export const KWH = 450, NORTH = 0.6;
/** Distanza tra le due falde (colmo), in caselle: serve anche al disegno. */
export const RIDGE = 0.35;

/** Posizione del sole al momento s (0 = 8:00, 1 = 18:00): azimut (negativo = est, a sinistra) ed elevazione in radianti. */
export function sunAt(s: number) {
  return { az: (s - 0.5) * Math.PI * 0.85, el: Math.sin(Math.PI * (0.06 + 0.88 * s)) * (Math.PI / 3) };
}

/** Spostamento dell'ombra di un ostacolo alto `height` caselle (in caselle, y verso nord = verso il basso). */
export function shadowOffset(height: number, s: number) {
  const { az, el } = sunAt(s), len = Math.min(7, height / Math.tan(Math.max(0.12, el)));
  return { dx: -len * Math.sin(az), dy: len * Math.cos(az) };
}

/** y della riga r sul disegno (la falda nord comincia dopo il colmo). */
export const rowY = (S: SolarSiteData, r: number) => r + (r >= S.split ? RIDGE : 0);

const box = (S: SolarSiteData, o: ShadeObstacle) => ({ x: o.c, y: rowY(S, o.r), w: o.w, h: o.h });

/** Il punto (px, py) è nell'ombra dell'ostacolo? Ombra = l'ingombro trascinato lungo lo spostamento. */
function inShadow(S: SolarSiteData, o: ShadeObstacle, px: number, py: number, s: number) {
  const b = box(S, o), { dx, dy } = shadowOffset(o.height, s);
  let lo = 0, hi = 1;
  const clip = (p: number, min: number, max: number, d: number) => {
    // vogliamo min <= p - t*d <= max
    if (Math.abs(d) < 1e-9) return p >= min && p <= max;
    let a = (p - max) / d, z = (p - min) / d;
    if (a > z) [a, z] = [z, a];
    lo = Math.max(lo, a); hi = Math.min(hi, z);
    return lo <= hi;
  };
  return clip(px, b.x, b.x + b.w, dx) && clip(py, b.y, b.y + b.h, dy) && lo <= hi;
}

/** Caselle occupate da un ostacolo (lì non si posa). */
export function blocked(S: SolarSiteData) {
  const out = new Set<number>();
  for (const o of S.obstacles) for (let r = o.r; r < o.r + o.h; r++) for (let c = o.c; c < o.c + o.w; c++)
    if (c >= 0 && c < S.cols && r >= 0 && r < S.rows) out.add(r * S.cols + c);
  return out;
}

const SAMPLES = 24;
const cache = new WeakMap<SolarSiteData, number[]>();

/** Resa di ogni casella da 0 a 1 (sole della giornata pesato per l'altezza del sole, meno le ombre, per la falda). -1 = occupata. */
export function cellYields(S: SolarSiteData): number[] {
  const hit = cache.get(S); if (hit) return hit;
  const occ = blocked(S), out: number[] = [];
  const pts = [0.2, 0.5, 0.8];
  for (let r = 0; r < S.rows; r++) for (let c = 0; c < S.cols; c++) {
    const i = r * S.cols + c;
    if (occ.has(i)) { out.push(-1); continue; }
    let sum = 0, wsum = 0;
    for (let k = 0; k < SAMPLES; k++) {
      const s = (k + 0.5) / SAMPLES, w = Math.sin(sunAt(s).el);
      let lit = 0;
      for (const fx of pts) for (const fy of pts) {
        const px = c + fx, py = rowY(S, r) + fy;
        if (!S.obstacles.some((o) => inShadow(S, o, px, py, s))) lit++;
      }
      sum += w * (lit / 9); wsum += w;
    }
    out.push((sum / wsum) * (r < S.split ? 1 : NORTH));
  }
  cache.set(S, out);
  return out;
}

export const faldaOf = (S: SolarSiteData, i: number) => (Math.floor(i / S.cols) < S.split ? 0 : 1);

/** kWh all'anno dei pannelli posati. */
export const production = (S: SolarSiteData, placed: number[]) => Math.round(placed.reduce((a, i) => a + Math.max(0, cellYields(S)[i]), 0) * KWH);

/** La produzione migliore possibile con `need` pannelli su una sola falda. */
export function bestProduction(S: SolarSiteData) {
  const y = cellYields(S);
  let best = 0;
  for (const f of [0, 1]) {
    const v = y.map((v, i) => ({ v, i })).filter((o) => o.v >= 0 && faldaOf(S, o.i) === f).map((o) => o.v).sort((a, b) => b - a);
    if (v.length >= S.need) best = Math.max(best, v.slice(0, S.need).reduce((a, b) => a + b, 0));
  }
  return Math.round(best * KWH);
}
export const targetProduction = (S: SolarSiteData) => Math.ceil((bestProduction(S) * PASS) / 10) * 10;

/** Si può posare (o togliere) un pannello sulla casella i? */
export function canPlace(S: SolarSiteData, placed: number[], i: number) {
  if (placed.includes(i)) return true; // togliere si può sempre
  if (blocked(S).has(i) || placed.length >= S.need) return false;
  return !placed.length || faldaOf(S, placed[0]) === faldaOf(S, i);
}

export function openSolar(g: Game, site: SolarSite) {
  clearHeld(); g.thermal = false; sfx.cam();
  g.solar = { site, phase: 'sun', t: 0, placed: [], tries: 0, last: null };
  toast('sun', TXT.solarOpen(site.data.name, site.data.need), 'Progetto');
  renderSolar(g);
}

export function replaySun(g: Game) {
  const p = g.solar; if (!p || p.phase !== 'place') return;
  p.phase = 'sun'; p.t = 0; sfx.cam(); renderSolar(g);
}

export function tapCell(g: Game, i: number) {
  const p = g.solar; if (!p || p.phase !== 'place') return;
  const S = p.site.data;
  if (!canPlace(S, p.placed, i)) { sfx.no(); return; }
  if (p.placed.includes(i)) p.placed = p.placed.filter((k) => k !== i);
  else { p.placed.push(i); sfx.fix(); }
  renderSolar(g);
}

export function confirmSolar(g: Game) {
  const p = g.solar; if (!p || p.phase !== 'place' || p.placed.length < p.site.data.need) return;
  const S = p.site.data, kwh = production(S, p.placed), target = targetProduction(S);
  p.tries++; p.last = kwh;
  if (kwh >= target) {
    p.phase = 'done'; p.t = DONE_DELAY; p.site.done = true;
    fixOne(g); sfx.big();
    burst(g, p.site.x, p.site.y, '#FFD23A', 22, 100);
    floatText(g, p.site.x, p.site.y - 14, `${num(kwh)} kWh`, '#FFE27A');
    toast('sun', pick(MSG.solar), `Progetto approvato: ${num(kwh)} kWh`);
  } else {
    g.bill += WRONG_PROJECT; sfx.hurt();
    toast('wrong', TXT.solarLow(kwh, target), `Progetto bocciato: +${WRONG_PROJECT} €`);
  }
  renderSolar(g);
}

/** Avanza il sole e chiude il progetto superato. */
export function updateSolar(g: Game, dt: number) {
  const p = g.solar; if (!p) return;
  if (p.phase === 'sun') {
    p.t += dt;
    if (p.t >= sunTime(g)) { p.phase = 'place'; p.ghost = ghostTime(g); renderSolar(g); } else renderSun(g);
  } else if (p.phase === 'place' && p.ghost && p.ghost > 0) {
    p.ghost -= dt; renderSun(g);
  } else if (p.phase === 'done') {
    p.t -= dt;
    if (p.t <= 0) closeSolar(g);
  }
}

export function closeSolar(g: Game) { g.solar = null; hideSolar(); }
