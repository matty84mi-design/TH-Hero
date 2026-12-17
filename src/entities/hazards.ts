import type { Box, Game, Mover, MoverKind, VentData } from '../types';
import { overlap } from '../physics';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { battleCry, hitCost, smashes } from '../perks';
import { toast } from '../ui/island';
import { TXT } from '../ui/messages';

// Ostacoli che non si staccano: sedie che rotolano, muletto, carrello dei bagagli, piccioni, getti di vapore.
// Colpo = +300 € e una spinta. Si saltano o si aspetta il momento giusto.

export const HAZARD_COST = 300;
/** Ingombro di ogni ostacolo (larghezza, altezza). */
const SIZE: Record<MoverKind, [number, number]> = { chair: [14, 16], forklift: [34, 24], cart: [26, 16], pigeon: [12, 8] };
export const moverSize = (k: MoverKind) => SIZE[k];
/** Il vapore sale dal pavimento per VENT_H unità; WARN secondi prima sbuffa (avviso). */
export const VENT_H = 46, VENT_W = 10, VENT_WARN = 0.6;

export const moverBox = (m: Mover): Box => { const [w, h] = SIZE[m.data.kind]; return { x: m.x, y: m.y, w, h }; };

/** Stato del getto al tempo t: 'on' (fa male), 'warn' (sta per partire) o 'off'. */
export function ventState(v: VentData, t: number): 'on' | 'warn' | 'off' {
  const ph = (((t + v.offset) % v.every) + v.every) % v.every;
  if (ph < v.on) return 'on';
  return ph > v.every - VENT_WARN ? 'warn' : 'off';
}
export const ventBox = (g: Game, v: VentData): Box => ({ x: v.x - VENT_W / 2, y: g.level.ground - VENT_H, w: VENT_W, h: VENT_H });

/** true se Luca l'ha disintegrato. */
function hit(g: Game, fromX: number, msg: string, smashable = true): boolean {
  const p = g.p;
  if (smashable && smashes(g)) { burst(g, fromX, p.y + 8, '#ffd23a', 18, 120); sfx.stomp(); battleCry(g); return true; }
  if (p.inv > 0) return false;
  const cost = hitCost(g, HAZARD_COST);
  g.bill += cost; g.hits++; p.inv = 1.3;
  p.vx = (p.x + 6 < fromX ? -1 : 1) * 160; p.vy = -200; sfx.hurt();
  floatText(g, p.x + 6, p.y - 6, `+${cost} €`, '#ff6b6b');
  toast('bite', msg, 'Colpito!');
  return false;
}

export function updateHazards(g: Game, dt: number) {
  for (const m of g.movers) {
    const d = m.data, [w] = SIZE[d.kind];
    m.t += dt;
    m.x += m.dir * d.speed * dt;
    if (m.x < d.min) { m.x = d.min; m.dir = 1; }
    if (m.x + w > d.max) { m.x = d.max - w; m.dir = -1; }
    // il piccione vola a onde: scende fino all'altezza della testa e risale
    if (d.kind === 'pigeon') m.y = d.y + Math.sin(m.t * 2.4) * 13;
    if (overlap(g.p, moverBox(m)) && hit(g, m.x + w / 2, TXT.hazard[d.kind])) m.gone = true;
  }
  for (const v of g.level.vents ?? []) if (ventState(v, g.time) === 'on' && overlap(g.p, ventBox(g, v))) hit(g, v.x, TXT.steam, false); // il vapore non si disintegra
  g.movers = g.movers.filter((m) => !m.gone);
}
