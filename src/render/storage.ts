import type { Game } from '../types';
import { hourAt } from '../entities/storage';
import { circle, rect, rr, text, type Ctx } from './shapes';

// Livello 6: container dell'accumulo (con la carica visibile), leve CARICA e SCARICA, forno che si accende nel picco.

function lever(ctx: Ctx, x: number, y: number, label: string, col: string, on: boolean, t: number) {
  rr(ctx, x - 9, y, 18, 26, 2.5, '#2A3248'); rr(ctx, x - 9, y, 18, 26, 2.5, 'rgba(255,255,255,.04)');
  rr(ctx, x - 7, y + 2.5, 14, 6, 1.2, col); if (!on) rr(ctx, x - 7, y + 2.5, 14, 6, 1.2, 'rgba(11,15,25,.6)');
  ctx.font = '800 3.6px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#0B0F19'; ctx.fillText(label, x, y + 6.8); ctx.textAlign = 'left';
  ctx.save(); ctx.translate(x, y + 20); ctx.rotate(on ? -0.5 : 0.5); rr(ctx, -1.1, -10, 2.2, 10, 1, '#AEB6C6'); circle(ctx, 0, -10, 1.8, on ? col : '#6B7590'); ctx.restore();
  circle(ctx, x, y + 20, 2.4, '#5A6272');
  if (on) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 6); circle(ctx, x, y + 5.5, 12, col); ctx.globalAlpha = 1; }
}

export function drawStorage(ctx: Ctx, g: Game) {
  const S = g.level.storage, b = g.bat; if (!S || !b) return;
  const c = S.container, k = b.soc / S.capacity;
  // container
  rr(ctx, c.x, c.y, c.w, c.h, 2, '#E8EEF5'); rect(ctx, c.x, c.y, c.w, 5, '#C8D2E0');
  for (let x = c.x + 6; x < c.x + c.w - 34; x += 11) rr(ctx, x, c.y + 9, 7, c.h - 14, 1, '#D0D8E4');
  const sx = c.x + c.w - 30, sy = c.y + 10;
  rr(ctx, sx, sy, 24, 14, 2, '#0B0F19'); rr(ctx, sx + 2, sy + 2, 20 * k, 10, 1.2, k > 0.25 ? '#34C759' : '#FF9F0A'); rect(ctx, sx + 24, sy + 4, 1.6, 6, '#0B0F19');
  if (b.mode !== 'idle') { // frecce che si muovono: verso la batteria in carica, verso la fabbrica in scarica
    const dir = b.mode === 'charge' ? 1 : -1, ph = (g.time * 2) % 1;
    for (let i = 0; i < 3; i++) { const xx = sx + 4 + ((i / 3 + ph * dir + 1) % 1) * 16; ctx.fillStyle = b.mode === 'charge' ? '#7FE3A0' : '#FFB340'; ctx.beginPath(); ctx.moveTo(xx, sy + 30); ctx.lineTo(xx - 2.5 * dir, sy + 28); ctx.lineTo(xx - 2.5 * dir, sy + 32); ctx.fill(); }
  }
  text(ctx, `${Math.round(k * 100)}%`, sx + 12, sy + 22, '#0B0F19', 5, 'center');
  ctx.fillStyle = '#FFD23A'; ctx.beginPath(); ctx.moveTo(c.x + 30, c.y + 14); ctx.lineTo(c.x + 25, c.y + 26); ctx.lineTo(c.x + 29, c.y + 26); ctx.lineTo(c.x + 26, c.y + 36); ctx.lineTo(c.x + 33, c.y + 23); ctx.lineTo(c.x + 29, c.y + 23); ctx.closePath(); ctx.fill();
  lever(ctx, S.charge.x, S.charge.y, 'CARICA', '#34C759', b.mode === 'charge', g.time);
  lever(ctx, S.discharge.x, S.discharge.y, 'SCARICA', '#FF9F0A', b.mode === 'discharge', g.time);
  // forno: si accende nel picco della sera
  const F = S.furnace;
  if (F) {
    const h = hourAt(S, g.time), on = h >= F.from && h < F.to, warn = h >= F.from - 1 && h < F.from;
    rr(ctx, F.x, F.y, 46, 44, 3, '#353D4A'); rr(ctx, F.x + 6, F.y + 14, 34, 22, 2, on ? '#FF6A1A' : '#2A2F3A');
    if (on) { ctx.globalAlpha = 0.3 + 0.2 * Math.sin(g.time * 9); circle(ctx, F.x + 23, F.y + 25, 22, '#FF8A3D'); ctx.globalAlpha = 1; }
    rect(ctx, F.x, F.y, 46, 3, '#FFCC00');
    text(ctx, 'FORNO', F.x + 23, F.y + 10, on ? '#FFD23A' : warn && Math.floor(g.time * 4) % 2 ? '#FF6B5A' : '#9AA6BF', 5, 'center');
  }
}
