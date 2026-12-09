import type { Game, Viewport } from '../types';
import { allFixed } from '../economy';
import { findTarget } from '../entities/waste';
import { circle, rr, text, type Ctx } from './shapes';
import { drawBackground, drawDoor, drawPipes, drawSigns, drawSolids } from './world';
import { drawBulb, drawMeter, drawPanel, drawPlayer, drawPlug } from './sprites';
import { drawLighting } from './lighting';
import { drawThermal } from './thermal';
import { drawGarage, drawTickets } from './garage';
import { drawSite } from './rooftops';
import { drawHazards2 } from './hazards';
import { drawCast } from './cast';
import { drawStorage } from './storage';
import { drawAtmosBack, drawAtmosLight, drawLightPools, drawVignette } from './atmos';
import { drawConveyor, drawDpi, drawHazards, drawInverterSite, drawRamps } from './warehouse';

const WRENCH = new Path2D('M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z');
const PLUG = new Path2D('M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3');

export interface Surface { ctx: Ctx; lc: HTMLCanvasElement; lctx: Ctx }

export function draw(s: Surface, g: Game, vp: Viewport, showPrompt: boolean) {
  const { ctx } = s, k = vp.scale * vp.dpr;
  // camera arrotondata al pixel del dispositivo: niente tremolii
  const cx = Math.round(g.cam * k) / k, cy = Math.round(g.camY * k) / k;
  const cam = g.cam, camY = g.camY; g.cam = cx; g.camY = cy;
  ctx.setTransform(k, 0, 0, k, -cx * k, -cy * k);

  drawBackground(ctx, g, vp);
  drawAtmosBack(ctx, g, vp);
  drawSigns(ctx, g, vp);
  drawPipes(ctx, g, vp);
  const office = g.level.theme === 'office';
  for (const b of g.bulbs) if (b.x > cx - 20 && b.x < cx + vp.viewW + 20) drawBulb(ctx, b, office);
  if (!g.level.timed && !g.level.storage) drawDoor(ctx, g, vp, allFixed(g) || (!!g.level.roof && g.dpi.every((d) => d.got)));
  for (const q of g.panels) if (q.x > cx - 30 && q.x < cx + vp.viewW + 30) drawPanel(ctx, q, g.time);
  for (const m of g.meters) if (m.x > cx - 30 && m.x < cx + vp.viewW + 30) drawMeter(ctx, m, g.time);
  drawSolids(ctx, g, vp);
  drawStorage(ctx, g);
  for (const o of g.sites) if (o.x > cx - 30 && o.x < cx + vp.viewW + 30) drawSite(ctx, o, g.time);
  if (g.ramps.length) { drawRamps(ctx, g); drawConveyor(ctx, g); if (g.comps.length) drawInverterSite(ctx, g); else drawDpi(ctx, g); drawHazards(ctx, g); }
  for (const e of g.enemies) if (!e.dead && e.x > cx - 20 && e.x < cx + vp.viewW + 20) drawPlug(ctx, e, g.time);
  if (g.level.timed) drawGarage(ctx, g);
  drawHazards2(ctx, g, vp);
  drawCast(ctx, g, vp);
  drawPlayer(ctx, g);
  for (const q of g.parts) { ctx.globalAlpha = Math.min(1, q.t * 2); circle(ctx, q.x, q.y, q.sz * 0.6, q.c); }
  ctx.globalAlpha = 1;

  if (g.thermal) drawThermal(ctx, g, vp, vp.dpr);
  else { if (g.bulbs.length) drawLighting(ctx, s.lc, s.lctx, g, vp, k); drawLightPools(ctx, g, vp); drawAtmosLight(ctx, g, vp); }

  if (g.level.timed) {
    drawTickets(ctx, g);
    if (g.blackout > 0) { ctx.fillStyle = 'rgba(5,8,18,.55)'; ctx.fillRect(g.cam, g.camY, vp.viewW, vp.viewH); }
  }
  if (showPrompt && !g.quiz && !g.solar) {
    const t = findTarget(g);
    if (t) {
      // sopra le auto il tasto sta più in alto, per non coprire il bigliettino
      const x = t.x, y = t.y - (t.kind === 'car' ? 36 : 22) + Math.sin(g.time * 8) * 1.5;
      rr(ctx, x - 5.5, y - 5.5, 11, 10, 3, '#FFFFFF');
      rr(ctx, x - 4.8, y - 4.8, 9.6, 8.6, 2.5, '#0A84FF');
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(x - 1.6, y + 4.5); ctx.lineTo(x, y + 6.6); ctx.lineTo(x + 1.6, y + 4.5); ctx.fill();
      ctx.save(); ctx.translate(x - 3.6, y - 4.1); ctx.scale(0.3, 0.3);
      if (t.kind === 'car') { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(PLUG); } else ctx.fill(WRENCH);
      ctx.restore();
    }
  }
  drawVignette(ctx, g);
  for (const f of g.floats) { ctx.globalAlpha = Math.min(1, f.t * 1.5); text(ctx, f.txt, f.x, f.y, f.c, 5.5, 'center'); }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
  g.cam = cam; g.camY = camY;
}
