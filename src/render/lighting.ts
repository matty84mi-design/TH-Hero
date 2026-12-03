import type { Game, Viewport } from '../types';
import { glow, type Ctx } from './shapes';

/**
 * Buio della fabbrica: un velo scuro con "buchi" di luce. Più sprechi risolti, meno buio.
 * Il velo si disegna a metà risoluzione (è sfumato: non si vede la differenza, si risparmia).
 */
export function drawLighting(ctx: Ctx, lc: HTMLCanvasElement, lctx: Ctx, g: Game, vp: Viewport, k: number) {
  const fr = g.fixed / g.total, hk = k / 2;
  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.globalCompositeOperation = 'source-over';
  lctx.clearRect(0, 0, lc.width, lc.height);
  lctx.fillStyle = `rgba(4,6,18,${0.52 - 0.36 * fr})`;
  lctx.fillRect(0, 0, lc.width, lc.height);
  lctx.setTransform(hk, 0, 0, hk, -g.cam * hk, -g.camY * hk);
  lctx.globalCompositeOperation = 'destination-out';
  const hole = (x: number, y: number, r: number, a: number) => {
    if (r <= 0) return;
    const gr = lctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = gr; lctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const near = (x: number, m: number) => x > g.cam - m && x < g.cam + vp.viewW + m;
  for (const b of g.bulbs) { if (!near(b.x, 130)) continue; if (b.led) hole(b.x, b.y + 20, 110, 0.95); else hole(b.x, b.y + 10, 58 * b.fl, 0.75 * b.fl); }
  const p = g.p; hole(p.x + 6 + p.face * 16, p.y + 8, 42, 0.55);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(lc, 0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  // bagliori additivi + cono delle LED
  ctx.globalCompositeOperation = 'lighter';
  for (const b of g.bulbs) {
    if (!near(b.x, 100)) continue;
    if (b.led) {
      const cg = ctx.createLinearGradient(0, b.y, 0, g.level.ground);
      cg.addColorStop(0, 'rgba(234,246,255,.16)'); cg.addColorStop(1, 'rgba(234,246,255,0)');
      ctx.fillStyle = cg; ctx.beginPath();
      ctx.moveTo(b.x - 4, b.y); ctx.lineTo(b.x + 4, b.y); ctx.lineTo(b.x + 30, g.level.ground); ctx.lineTo(b.x - 30, g.level.ground); ctx.fill();
      glow(ctx, b.x, b.y, 70, 'rgba(160,210,255,.13)');
    } else glow(ctx, b.x, b.y, 46 * b.fl, g.level.theme === 'office' ? 'rgba(200,255,140,.2)' : 'rgba(255,140,30,.24)');
  }
  ctx.globalCompositeOperation = 'source-over';
}
