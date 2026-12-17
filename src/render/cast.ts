import type { Game, Viewport } from '../types';
import { charById, FORCES } from '../characters';
import { CAMEO_NEAR, cameosOf } from '../entities/cast';
import { fullImage } from './portraits';
import { rr, type Ctx } from './shapes';

// Cameo dei colleghi con il fumetto del consiglio, collega chiamato in aiuto accanto al giocatore.

function wrap(ctx: Ctx, s: string, max: number) {
  const words = s.split(' '), lines: string[] = [];
  let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines;
}

function bubble(ctx: Ctx, x: number, y: number, text: string) {
  ctx.font = '600 4.6px Inter, system-ui, sans-serif';
  const lines = wrap(ctx, text, 70), w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 8, h = lines.length * 6 + 5;
  const bx = x - w / 2, by = y - h - 4;
  ctx.globalAlpha = 0.96; rr(ctx, bx, by, w, h, 3, '#FFFFFF');
  ctx.beginPath(); ctx.moveTo(x - 2.5, by + h); ctx.lineTo(x, by + h + 3.5); ctx.lineTo(x + 2.5, by + h); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#1B1B1B'; ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, x, by + 7 + i * 6));
  ctx.textAlign = 'left';
}

/** Figura intera del collega con i piedi in (x, y), alta come nel gioco (62 unità arte = 20 di mondo). */
function figure(ctx: Ctx, id: string, x: number, y: number, face: 1 | -1, alpha = 1) {
  const f = fullImage(id); if (!f.img) return;
  const k = 1 / 3, h = (64 - f.top) * k;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(face, 1);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, -0.3, 4.6, 0.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(f.img, -6, -h + 2 * k, 12, h); ctx.restore();
}

export function drawCast(ctx: Ctx, g: Game, vp: Viewport) {
  const vis = (x: number) => x > g.cam - 40 && x < g.cam + vp.viewW + 40;
  for (const c of cameosOf(g)) {
    if (!vis(c.x)) continue;
    const face = g.p.x + 6 < c.x ? -1 : 1;
    figure(ctx, c.id, c.x, c.y, face);
    if (Math.abs(g.p.x + 6 - c.x) < CAMEO_NEAR && Math.abs(g.p.y + 20 - c.y) < 30) bubble(ctx, c.x, c.y - 22, charById(c.id).tip);
  }
  // collega chiamato in aiuto: corre dietro al giocatore finché dura
  if (g.help && g.help.t > 0) {
    const p = g.p, fade = Math.min(1, g.help.t / 0.6, (20 - g.help.t) / 0.4 + 0.2);
    const x = p.x + 6 - p.face * 16;
    ctx.save(); ctx.globalAlpha = 0.25 * fade; ctx.fillStyle = FORCES[charById(g.help.id).force].color;
    ctx.beginPath(); ctx.ellipse(x, p.y + 19, 8, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    figure(ctx, g.help.id, x, p.y + 20, p.face, fade);
  }
}
