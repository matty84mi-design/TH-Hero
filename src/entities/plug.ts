import { battleCry, hitCost, smashes } from '../perks';
import type { Game } from '../types';
import { overlap } from '../physics';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { toast } from '../ui/island';
import { MSG, TXT } from '../ui/messages';
import { pick } from '../util';

export const PLUG_W = 14, PLUG_H = 13;
/** Saltello: parte quando sei entro HOP_RANGE in orizzontale; spinta, gravità e pausa tra un salto e l'altro. */
export const HOP_RANGE = 46, HOP_V = 165, HOP_G = 620, HOP_CD = 1.3;

/** Spine vampire: pattugliano il pavimento. Salto sopra = staccata; contatto = +300 €. */
export function updateEnemies(g: Game, dt: number) {
  const p = g.p;
  for (const e of g.enemies) {
    if (e.dead) continue;
    e.x += e.dir * 28 * dt;
    if (e.x < e.min) { e.x = e.min; e.dir = 1; }
    if (e.x > e.max) { e.x = e.max; e.dir = -1; }
    if (e.hop) {
      e.hcd -= dt;
      if (e.hy === 0 && e.hcd <= 0 && Math.abs(p.x + 6 - (e.x + 7)) < HOP_RANGE && Math.abs(p.y + p.h - (e.y + PLUG_H)) < 40) { e.hv = HOP_V; e.hcd = HOP_CD; }
      if (e.hv !== 0 || e.hy > 0) { e.hy += e.hv * dt; e.hv -= HOP_G * dt; if (e.hy <= 0) { e.hy = 0; e.hv = 0; } }
    }
    const eb = { x: e.x, y: e.y - e.hy, w: PLUG_W, h: PLUG_H };
    if (!overlap(p, eb)) continue;
    if (smashes(g) || (p.vy > 40 && p.y + p.h - eb.y < 10)) {
      const boss = smashes(g) && !(p.vy > 40 && p.y + p.h - eb.y < 10);
      e.dead = true; g.stomps++; if (!boss) p.vy = -270; sfx.stomp();
      if (boss) battleCry(g);
      burst(g, e.x + 7, e.y + 6, '#e6e9f2', 18); floatText(g, e.x + 7, e.y - 6, '−50 W', '#c8d2ea');
      toast('stomp', pick(MSG.stomp));
    } else if (p.inv <= 0) {
      const cost = hitCost(g, 300);
      g.bill += cost; p.inv = 1.3; p.vx = (p.x < e.x ? -1 : 1) * 170; p.vy = -190; sfx.hurt();
      floatText(g, p.x + 6, p.y - 6, `+${cost} €`, '#ff6b6b'); toast('bite', TXT.bite(cost));
    }
  }
}
