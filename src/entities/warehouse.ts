import { battleCry, hitCost, smashes } from '../perks';
import type { Game, Reel } from '../types';
import { overlap } from '../physics';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { toast } from '../ui/island';
import { COMP_NAMES, DPI_NAMES, MSG, TXT } from '../ui/messages';

// Livello 3 (magazzino): DPI da raccogliere, sbarra della prima rampa, bobine di cavo e pacchi che cadono.

export const REEL_R = 6, BOX_W = 12, BOX_H = 10, HIT_COST = 300, BOX_WARN = 1.2;

export const dpiComplete = (g: Game) => g.dpi.every((d) => d.got);

// --- percorso delle bobine: lunghezze cumulative dei tratti ---
const pathCache = new WeakMap<object, { pts: [number, number][]; cum: number[]; total: number }>();
function pathOf(g: Game) {
  const raw = g.level.reels!.path;
  let c = pathCache.get(raw);
  if (!c) {
    const cum = [0];
    for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    c = { pts: raw, cum, total: cum[cum.length - 1] };
    pathCache.set(raw, c);
  }
  return c;
}
/** Posizione del centro della bobina e pendenza del tratto (dy/lunghezza: >0 = in discesa). */
export function reelPos(g: Game, r: Reel) {
  const { pts, cum } = pathOf(g);
  let i = 1; while (i < cum.length - 1 && cum[i] < r.d) i++;
  const len = cum[i] - cum[i - 1] || 1, f = Math.min(1, Math.max(0, (r.d - cum[i - 1]) / len));
  const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
  return { x: ax + (bx - ax) * f, y: ay + (by - ay) * f - REEL_R, slope: (by - ay) / len, dir: Math.sign(bx - ax) || 1 };
}

/** Ritorna true se il colpo è stato assorbito da Luca (l'oggetto si disintegra). */
function hit(g: Game, fromX: number, msg: string): boolean {
  const p = g.p;
  if (smashes(g)) { burst(g, fromX, p.y + 8, '#ffd23a', 16, 110); sfx.stomp(); battleCry(g); return true; }
  if (p.inv > 0) return false;
  const cost = hitCost(g, HIT_COST);
  g.bill += cost; g.hits++; p.inv = 1.3;
  p.vx = (p.x + 6 < fromX ? -1 : 1) * 160; p.vy = -200; sfx.hurt();
  floatText(g, p.x + 6, p.y - 6, `+${cost} €`, '#ff6b6b');
  toast('bite', msg, 'Colpito!');
  return false;
}

export function updateWarehouse(g: Game, dt: number) {
  const p = g.p;
  // Componenti dell'impianto inverter: si raccolgono passandoci sopra
  for (const c of g.comps) {
    if (c.got || !overlap(p, { x: c.x - 6, y: c.y - 7, w: 12, h: 14 })) continue;
    c.got = true; sfx.fix(); burst(g, c.x, c.y, '#ffd23a', 14, 70);
    const left = g.comps.filter((x) => !x.got).length;
    toast('comp', left ? MSG.comp[c.kind] : TXT.compsDone, COMP_NAMES[c.kind]);
  }
  // DPI sparsi (solo nei livelli senza impianto da montare): si raccolgono passandoci sopra
  for (const d of g.dpi) {
    if (g.comps.length) break;
    if (d.got || !overlap(p, { x: d.x - 6, y: d.y - 7, w: 12, h: 14 })) continue;
    d.got = true; if (g.gear) g.gear[d.kind] = true; sfx.fix();
    burst(g, d.x, d.y, '#7fe3a0', 14, 70);
    const left = g.dpi.filter((x) => !x.got).length;
    if (left === 0) {
      g.ramps.forEach((r) => { if (r.gate) r.locked = false; }); g.solids.forEach((s) => { if (s.gate) s.off = false; });
      sfx.big(); toast('dpi', TXT.gateOpen, 'DPI completi');
    } else toast('dpi', MSG.dpi[d.kind], DPI_NAMES[d.kind]);
  }
  // Sbarra chiusa: avviso se provi a salire senza DPI
  g.gateCd -= dt;
  const gate = g.ramps.find((r) => r.gate && r.locked);
  if (gate && g.gateCd <= 0 && Math.abs(p.x + 6 - Math.min(gate.x1, gate.x2)) < 14 && p.onGround) {
    const n = g.dpi.filter((x) => !x.got).length;
    toast('boss', g.comps.length ? TXT.gateLockedInverter : TXT.gateLocked(n), 'Il capocantiere'); sfx.no(); g.gateCd = 3.5;
  }
  if (g.level.reels && dpiComplete(g)) updateReels(g, dt);
  updateBoxes(g);
}

function updateReels(g: Game, dt: number) {
  const L = g.level.reels!, total = pathOf(g).total;
  g.reelT -= dt;
  if (g.reelT <= 0) { g.reels.push({ d: 0, v: 40, ang: 0 }); g.reelT = L.every; }
  const p = g.p;
  for (const r of g.reels) {
    const pos = reelPos(g, r);
    // in discesa accelera, in piano rallenta verso una velocità di crociera
    if (pos.slope > 0.05) r.v = Math.min(95, r.v + 170 * pos.slope * dt);
    else r.v += (45 - r.v) * Math.min(1, dt * 1.5);
    r.d += r.v * dt; r.ang += (r.v / REEL_R) * dt * pos.dir;
    const n = reelPos(g, r);
    // contatto cerchio-rettangolo col giocatore
    const qx = Math.max(p.x, Math.min(n.x, p.x + p.w)), qy = Math.max(p.y, Math.min(n.y, p.y + p.h));
    if (Math.hypot(n.x - qx, n.y - qy) < REEL_R - 0.5 && hit(g, n.x, TXT.reelHit)) r.d = total; // disintegrata da Luca
  }
  g.reels = g.reels.filter((r) => r.d < total);
}

/** Stato del pacco di uno scaffale: 'wait' (niente), 'warn' (ombra), 'fall' (in caduta, con y). */
export function boxPhase(g: Game, i: number) {
  const s = g.boxes[i].s, t = (((g.time + s.offset) % s.every) + s.every) % s.every;
  if (t < BOX_WARN) return { phase: 'warn' as const, y: s.top, k: t / BOX_WARN };
  const y = s.top + 0.5 * 600 * (t - BOX_WARN) ** 2;
  return y + BOX_H >= s.land ? { phase: 'wait' as const, y: s.land - BOX_H, k: 0 } : { phase: 'fall' as const, y, k: 0 };
}

function updateBoxes(g: Game) {
  g.boxes.forEach((b, i) => {
    const s = b.s, cycle = Math.floor((g.time + s.offset) / s.every), ph = boxPhase(g, i);
    if (cycle !== b.cycle) { b.cycle = cycle; b.landed = false; }
    if (ph.phase === 'fall' && b.smashed !== b.cycle && overlap(g.p, { x: s.x - BOX_W / 2, y: ph.y, w: BOX_W, h: BOX_H }) && hit(g, s.x, TXT.boxHit)) b.smashed = b.cycle;
    if (ph.phase === 'wait' && !b.landed) {
      b.landed = true;
      if (b.cycle >= 0 && g.time > 0.5) burst(g, s.x, s.land - 2, '#c89a5b', 12, 70);
    }
  });
}
