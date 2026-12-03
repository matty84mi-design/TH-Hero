import type { Game, Mover, Viewport } from '../types';
import { moverBox, ventBox, ventState, VENT_H } from '../entities/hazards';
import { circle, rect, rr, type Ctx } from './shapes';

// Ostacoli mobili e getti di vapore. Disegnati in coordinate di mondo.

function chair(ctx: Ctx, m: Mover) {
  const { x, y, w, h } = moverBox(m), spin = m.x * 0.4;
  rr(ctx, x + 2, y, w - 4, 7, 2, '#E0533D');            // schienale rosso: si vede anche al buio
  rr(ctx, x + 3, y + 1, w - 6, 1.2, 0.6, '#FF8A70');
  rr(ctx, x + 1, y + 7, w - 2, 3, 1.2, '#B83A28');      // seduta
  rect(ctx, x + w / 2 - 0.8, y + 10, 1.6, 3, '#8A93A6'); // pistone
  rect(ctx, x + 1, y + 13, w - 2, 1.2, '#5A6272');
  for (const k of [0, 1]) { const cx = x + 2.5 + k * (w - 5); circle(ctx, cx, y + h - 1.4, 1.4, '#1B2230'); rect(ctx, cx - 0.2 + Math.cos(spin) * 0.8, y + h - 1.6, 0.4, 0.4, '#8A93A6'); }
}
function forklift(ctx: Ctx, m: Mover) {
  const { x, y, w, h } = moverBox(m), f = m.dir;
  const fx = f > 0 ? x + w - 3 : x;                      // forche davanti
  rect(ctx, fx, y + 4, 3, h - 6, '#5A6272');
  rect(ctx, f > 0 ? x + w - 1 : x - 6, y + h - 5, 7, 1.6, '#8A93A6');
  rr(ctx, x + 3, y + 8, w - 8, h - 12, 2, '#F2B01E');  // carrozzeria gialla
  rr(ctx, x + (f > 0 ? 5 : 12), y, 14, 9, 1.5, 'rgba(160,210,240,.55)'); // cabina
  rect(ctx, x + (f > 0 ? 5 : 12), y, 14, 1.2, '#3A4150');
  for (let k = 0; k < w - 10; k += 8) rect(ctx, x + 5 + k, y + 8, 4, 1.4, k % 16 ? '#1B1B1B' : '#F2B01E');
  for (const k of [0, 1]) circle(ctx, x + 8 + k * (w - 16), y + h - 3, 3, '#1B2230');
  if (Math.floor(m.t * 3) % 2) circle(ctx, x + w / 2, y - 1, 1.2, '#FF9500'); // lampeggiante
}
function cart(ctx: Ctx, m: Mover) {
  const { x, y, w, h } = moverBox(m);
  rect(ctx, x + 1, y + 1, 1.4, h - 4, '#C8A64A'); rect(ctx, x + w - 2.4, y + 1, 1.4, h - 4, '#C8A64A');
  rr(ctx, x - 1, y, w + 2, 1.8, 0.9, '#E2C26A');          // maniglione dorato da hotel
  rr(ctx, x + 3, y + 3, 9, 8, 1.2, '#C0396B'); rr(ctx, x + 13, y + 5, 9, 6, 1.2, '#2E6DB4'); // valigie
  rect(ctx, x, y + h - 5, w, 2, '#8A6A2A');
  for (const k of [0, 1]) circle(ctx, x + 4 + k * (w - 8), y + h - 1.6, 1.6, '#1B2230');
}
function pigeon(ctx: Ctx, m: Mover) {
  const { x, y, w } = moverBox(m), flap = Math.sin(m.t * 14), f = m.dir;
  ctx.save(); ctx.translate(x + w / 2, y + 4); ctx.scale(f, 1);
  ctx.fillStyle = '#8A93A6'; ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, 4.8, -1.6, 2.2, '#6E7790'); circle(ctx, 5.6, -2, 0.5, '#FFB340');
  ctx.fillStyle = '#FFB340'; ctx.beginPath(); ctx.moveTo(6.8, -1.6); ctx.lineTo(8.6, -1); ctx.lineTo(6.8, -0.8); ctx.fill();
  ctx.fillStyle = '#B3BACB'; ctx.beginPath(); ctx.moveTo(-1, -1); ctx.lineTo(2.5, -1); ctx.lineTo(0, -1 - 5 * flap); ctx.fill();
  ctx.fillStyle = '#5A6272'; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-8, -1.5); ctx.lineTo(-8, 1.5); ctx.fill();
  ctx.restore();
}

export function drawHazards2(ctx: Ctx, g: Game, vp: Viewport) {
  const vis = (x: number, w: number) => x + w > g.cam - 20 && x < g.cam + vp.viewW + 20;
  for (const v of g.level.vents ?? []) {
    if (!vis(v.x - 10, 20)) continue;
    const st = ventState(v, g.time), b = ventBox(g, v), G = g.level.ground;
    rr(ctx, v.x - 7, G - 2.5, 14, 3, 1, '#46525F'); // griglia
    for (let k = -5; k <= 4; k += 3) rect(ctx, v.x + k, G - 2, 1.2, 2, '#2C333E');
    if (st === 'off') continue;
    const n = st === 'on' ? 9 : 3;
    for (let i = 0; i < n; i++) {
      const ph = (g.time * (st === 'on' ? 2.2 : 1) + i / n) % 1, yy = G - 2 - ph * (st === 'on' ? VENT_H : 10);
      const r = 2.5 + ph * (st === 'on' ? 5 : 2), dx = Math.sin(i * 2.3 + g.time * 3) * 2 * ph;
      circle(ctx, v.x + dx, yy, r, `rgba(235,240,248,${(st === 'on' ? 0.75 : 0.45) * (1 - ph * 0.7)})`);
    }
    void b;
  }
  for (const m of g.movers) {
    const b = moverBox(m); if (!vis(b.x, b.w)) continue;
    const k = m.data.kind;
    if (k !== 'pigeon') { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, b.y + b.h + 0.5, b.w / 2, 1.2, 0, 0, Math.PI * 2); ctx.fill(); }
    if (k === 'chair') chair(ctx, m); else if (k === 'forklift') forklift(ctx, m); else if (k === 'cart') cart(ctx, m); else pigeon(ctx, m);
  }
}
