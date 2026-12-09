import { chargeMul } from '../perks';
import type { Game } from '../types';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { toast } from '../ui/island';
import { pick } from '../util';
import { MSG, TXT } from '../ui/messages';
import { fixOne } from './waste';

// Livello 4 (parcheggio dell'hotel): turno a tempo. Auto in arrivo, colonnine da attaccare e staccare,
// contatore con un limite di potenza: se lo superi salta tutto per qualche secondo.

export const CAR_SPEED = 170;

/** Percorso dell'auto dal suo ingresso al posto: piano 0 da sinistra, piano 1 dal portone a destra (strada di sopra). */
export function carPath(g: Game, spot: number): [number, number][] {
  const s = g.spots[spot], G = g.level.ground;
  if (s.y >= G) return [[-60, G], [s.x, s.y]];
  return [[g.level.width + 50, s.y], [s.x, s.y]];
}
const pathLen = (pts: [number, number][]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

/** Posizione (centro in basso) e inclinazione dell'auto a una frazione f del percorso. */
export function pointOnPath(pts: [number, number][], f: number) {
  let d = f * pathLen(pts);
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay);
    if (d <= l || i === pts.length - 1) { const k = l ? Math.min(1, d / l) : 1; return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k, ang: Math.atan2(by - ay, bx - ax) }; }
    d -= l;
  }
  return { x: pts[0][0], y: pts[0][1], ang: 0 };
}
const travel = (g: Game, spot: number) => Math.max(1.2, pathLen(carPath(g, spot)) / CAR_SPEED);

/** Potenza assorbita adesso: colonnine collegate a un'auto non ancora piena. */
export function currentPower(g: Game) {
  let kw = 0;
  for (const s of g.spots) if (s.plugged && s.car >= 0 && g.cars[s.car].battery < 100) kw += s.kw;
  return kw;
}

export const shiftLeft = (g: Game) => Math.max(0, g.level.timed!.duration - g.time);

/** Attacca o stacca il cavo dell'auto parcheggiata in questo posto. */
export function togglePlug(g: Game, spot: number) {
  const s = g.spots[spot]; if (s.car < 0 || g.cars[s.car].state !== 'park') return;
  s.plugged = !s.plugged;
  if (s.plugged) { sfx.fix(); floatText(g, s.x, s.y - 30, `+${s.kw} kW`, '#7fc4ff'); }
  else { sfx.cam(); floatText(g, s.x, s.y - 30, `−${s.kw} kW`, '#c8d2ea'); }
}

function depart(g: Game, ci: number) {
  const T = g.level.timed!, c = g.cars[ci], s = g.spots[c.spot];
  c.ok = c.battery >= T.target; c.state = 'out'; c.anim = c.animT = travel(g, c.spot);
  s.plugged = false;
  if (c.ok) {
    g.charged++; fixOne(g); sfx.big();
    burst(g, s.x, s.y - 10, '#34c759', 16, 80);
    toast('car', pick(MSG.carOk), `Auto carica: ${Math.floor(c.battery)}%`);
  } else {
    g.missed++; g.bill += T.missCost; sfx.hurt();
    floatText(g, s.x, s.y - 30, `+${T.missCost} €`, '#ff6b6b');
    toast('wrong', pick(MSG.carReview), `Partita al ${Math.floor(c.battery)}%`);
  }
}

/** Ritorna 'win' o 'lose' a fine turno, altrimenti null. */
export function updateGarage(g: Game, dt: number): 'win' | 'lose' | null {
  const T = g.level.timed!;
  // arrivi: prima colonnina libera
  g.cars.forEach((c, i) => {
    if (c.state === 'wait' && g.time >= c.data.t) {
      const free = g.spots.findIndex((s) => s.car < 0);
      if (free < 0) return;
      c.state = 'in'; c.spot = free; c.anim = c.animT = travel(g, free); g.spots[free].car = i;
      toast('car', TXT.carIn(c.data.battery, c.data.stay, g.spots[free].kw, g.spots[free].y < g.level.ground), 'Nuova auto');
    }
  });
  // animazioni di entrata/uscita
  for (const c of g.cars) {
    if (c.state === 'in') { c.anim -= dt; if (c.anim <= 0) c.state = 'park'; }
    else if (c.state === 'out') { c.anim -= dt; if (c.anim <= 0) { c.state = 'gone'; g.spots[c.spot].car = -1; } }
  }
  // contatore
  g.power = currentPower(g);
  if (g.blackout > 0) {
    g.blackout -= dt;
  } else if (g.power > T.limit) {
    g.blackout = T.blackout; g.bill += T.blackoutCost; sfx.lose();
    floatText(g, g.p.x + 6, g.p.y - 6, `+${T.blackoutCost} €`, '#ff6b6b');
    toast('blackout', TXT.blackout(g.power, T.limit), `Contatore saltato: +${T.blackoutCost} €`);
  } else {
    for (const s of g.spots) {
      if (!s.plugged || s.car < 0) continue;
      const c = g.cars[s.car];
      if (c.state === 'park' && c.battery < 100) c.battery = Math.min(100, c.battery + s.kw * T.rate * chargeMul(g) * dt);
    }
  }
  // partenze
  g.cars.forEach((c, i) => {
    if (c.state !== 'park') return;
    c.left -= dt;
    if (c.left <= 0) depart(g, i);
  });
  // fine turno: tutte partite, o tempo scaduto (chi è ancora qui parte adesso)
  const over = g.time >= T.duration;
  if (over) g.cars.forEach((c, i) => { if (c.state === 'park' || c.state === 'in') { c.state = 'park'; depart(g, i); } });
  if (over || g.cars.every((c) => c.state === 'gone')) return g.charged >= T.goal ? 'win' : 'lose';
  return null;
}
