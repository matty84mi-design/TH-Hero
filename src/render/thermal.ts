import type { Game, Viewport } from '../types';
import { glow, rr, type Ctx } from './shapes';

let scan: CanvasPattern | null = null;

/** Vista termica: bassa temperatura = viola, alta = giallo. Perdite = punti freddi azzurri. */
export function drawThermal(ctx: Ctx, g: Game, vp: Viewport, dpr: number) {
  ctx.fillStyle = 'rgba(16,4,56,.88)'; ctx.fillRect(g.cam, g.camY, vp.viewW, vp.viewH);
  for (const s of g.solids) {
    if (s.x > g.cam + vp.viewW || s.x + s.w < g.cam) continue;
    rr(ctx, s.x, s.y, s.w, s.h, s.t === 'ground' || s.t === undefined ? 0 : 1.5, 'rgba(80,30,150,.55)');
    ctx.fillStyle = 'rgba(150,90,255,.6)'; ctx.fillRect(s.x, s.y, s.w, 0.8);
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const b of g.bulbs) {
    if (b.led) glow(ctx, b.x, b.y, 9, 'rgba(255,50,130,.5)');
    else { glow(ctx, b.x, b.y, 24, 'rgba(255,110,0,.9)'); glow(ctx, b.x, b.y, 8, 'rgba(255,255,170,.95)'); }
  }
  for (const q of g.panels) {
    const x = q.x + 12;
    glow(ctx, x, q.y + 17, 18, 'rgba(130,0,170,.55)');
    if (q.hot && !q.fixed) { const pu = 1 + Math.sin(g.time * 6) * 0.12; glow(ctx, x, q.y + 12, 32 * pu, 'rgba(255,40,0,.9)'); glow(ctx, x, q.y + 12, 11, 'rgba(255,255,200,1)'); }
  }
  for (const m of g.meters) glow(ctx, m.x + 12, m.y + 17, 18, 'rgba(130,0,170,.55)');
  const p = g.p;
  glow(ctx, p.x + 6, p.y + 10, 14, 'rgba(255,60,90,.85)'); glow(ctx, p.x + 6, p.y + 7, 5, 'rgba(255,220,90,.9)');
  for (const e of g.enemies) if (!e.dead) glow(ctx, e.x + 7, e.y + 9, 11, 'rgba(255,80,60,.6)');
  ctx.globalCompositeOperation = 'source-over';
  for (const l of g.leaks) if (!l.fixed) glow(ctx, l.x, l.y, 14, 'rgba(60,210,255,.55)');

  // righe di scansione e scala delle temperature, in coordinate schermo
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!scan) {
    const c = document.createElement('canvas'); c.width = 1; c.height = 3;
    const x = c.getContext('2d')!; x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, 0, 1, 1);
    scan = ctx.createPattern(c, 'repeat');
  }
  if (scan) { ctx.fillStyle = scan; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sx = vp.cssW - 18, sy = 76, sh = Math.min(170, vp.cssH - 120);
  const sg = ctx.createLinearGradient(0, sy + sh, 0, sy);
  sg.addColorStop(0, '#3A0A8C'); sg.addColorStop(0.35, '#C0158C'); sg.addColorStop(0.7, '#FF6A00'); sg.addColorStop(1, '#FFF06A');
  rr(ctx, sx, sy, 7, sh, 3.5, '#000'); ctx.fillStyle = sg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(sx, sy, 7, sh, 3.5) : ctx.rect(sx, sy, 7, sh); ctx.fill();
  ctx.font = '600 10px Inter, system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillStyle = '#FFF06A'; ctx.fillText('95°', sx - 5, sy + 9);
  ctx.fillStyle = '#C7A8FF'; ctx.fillText('15°', sx - 5, sy + sh);
  ctx.restore();
}
