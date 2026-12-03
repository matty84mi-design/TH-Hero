import type { Game, Viewport } from '../types';
import { carPath, pointOnPath } from '../entities/garage';
import { circle, rect, rr, type Ctx } from './shapes';

// Livello 4 (parcheggio): sfondo, colonnine, auto, cavi e bigliettini di ricarica.

const BODY = new Path2D('M4 34q-2-12 10-14l20-12q5-4 12-4h34q9 0 15 6l12 10q12 2 13 10v4q0 4-4 4H8q-4 0-4-4z');
const GLASS = new Path2D('M38 10h18v12H26zM60 10h18q6 0 10 5l6 7H60z');

export function drawGarageBackground(ctx: Ctx, g: Game, vp: Viewport) {
  const L = g.level, x0 = g.cam, y0 = g.camY;
  const wall = ctx.createLinearGradient(0, 0, 0, L.ground);
  wall.addColorStop(0, '#2B3756'); wall.addColorStop(1, '#1A2134');
  ctx.fillStyle = wall; ctx.fillRect(x0, y0, vp.viewW, vp.viewH);
  for (let x = 120; x < L.width; x += 250) rect(ctx, x, 16, 5, L.ground - 16, '#34405C');
  for (let x = 60; x < L.width; x += 160) {
    rr(ctx, x, 16, 22, 2, 1, '#E8F2FF');
    const lg = ctx.createRadialGradient(x + 11, 20, 0, x + 11, 20, 50); lg.addColorStop(0, 'rgba(234,246,255,.14)'); lg.addColorStop(1, 'rgba(234,246,255,0)');
    ctx.fillStyle = lg; ctx.fillRect(x - 40, 16, 102, 60);
  }
  // linee dei posti auto
  for (const s of g.spots) { rect(ctx, s.x - 24, s.y, 1, 3, 'rgba(232,238,249,.5)'); rect(ctx, s.x + 24, s.y, 1, 3, 'rgba(232,238,249,.5)'); }
  // portone dell'ingresso al piano 1, sulla parete di destra (le auto del piano 1 arrivano da qui)
  const up = g.spots.find((s) => s.y < L.ground);
  if (up) {
    const x = L.width - 14, y = up.y - 34;
    rect(ctx, x - 3, y - 3, 17, 37, '#34405C');
    const sky = ctx.createLinearGradient(0, y, 0, up.y); sky.addColorStop(0, '#3E5C8A'); sky.addColorStop(1, '#6A86B4');
    ctx.fillStyle = sky; ctx.fillRect(x, y, 14, 34);
    for (let k = 0; k < 34; k += 6) rect(ctx, x, y + k, 14, 0.8, 'rgba(26,33,52,.5)');
  }
  // pilastro sotto l'inizio della rampa (decorativo: si passa davanti)
  for (const r of g.ramps) { const lx = r.y1 > r.y2 ? r.x1 : r.x2, ly = Math.max(r.y1, r.y2); rect(ctx, lx + 2, ly + 6, 4, L.ground - ly - 6, '#2C3650'); }
  if (y0 < 16) rect(ctx, x0, Math.min(0, y0), vp.viewW, 16 - Math.min(0, y0), '#2A3348');
}

/** Dove si trova l'auto: entra dall'ingresso e, per il piano 1, sale la rampa inclinata. */
function carPos(g: Game, ci: number) {
  const c = g.cars[ci], s = g.spots[c.spot];
  if (c.state !== 'in' && c.state !== 'out') return { x: s.x, y: s.y, ang: 0 };
  const k = c.anim / c.animT, ease = (t: number) => t * t * (3 - 2 * t);
  const f = c.state === 'in' ? ease(1 - k) : ease(k);
  const p = pointOnPath(carPath(g, c.spot), f);
  // in uscita rifà la stessa strada al contrario (in retromarcia fino all'ingresso)
  return p;
}

export function drawGarage(ctx: Ctx, g: Game) {
  const T = g.level.timed!, dark = g.blackout > 0;
  // colonnine
  for (const s of g.spots) {
    const x = s.x - 30, y = s.y - 18;
    rr(ctx, x, y, 6, 18, 1.8, dark ? '#2A3142' : '#E4E8EF');
    rr(ctx, x + 1, y + 2, 4, 4, 0.8, dark ? '#FF453A' : '#0F1A14');
    if (!dark) { ctx.font = '700 2.4px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = s.kw > 11 ? '#5CFF9A' : '#7FC4FF'; ctx.fillText(String(s.kw), x + 3, y + 5); ctx.textAlign = 'left'; }
    circle(ctx, x + 3, y + 12, 1, dark ? '#5A1A1A' : s.plugged ? '#34C759' : '#7FC4FF');
  }
  // auto
  g.cars.forEach((c, i) => {
    if (c.spot < 0 || c.state === 'wait' || c.state === 'gone') return;
    const s = g.spots[c.spot], pos = carPos(g, i);
    ctx.save(); ctx.translate(pos.x, pos.y); ctx.rotate(pos.ang); ctx.translate(-20, -16); ctx.scale(1 / 3, 1 / 3);
    ctx.fillStyle = dark ? '#202838' : c.data.color; ctx.fill(BODY);
    ctx.fillStyle = 'rgba(26,34,54,.85)'; ctx.fill(GLASS);
    for (const wx of [28, 94]) { ctx.fillStyle = '#15181F'; ctx.beginPath(); ctx.arc(wx, 38, 9, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#8A94AE'; ctx.beginPath(); ctx.arc(wx, 38, 3.5, 0, Math.PI * 2); ctx.fill(); }
    if (!dark) { ctx.fillStyle = '#FFF3B0'; ctx.fillRect(114, 26, 6, 4); ctx.fillStyle = '#FF6B5A'; ctx.fillRect(4, 25, 5, 4); }
    ctx.restore();
    // cavo
    if (g.spots[c.spot].plugged && c.state === 'park') {
      const x1 = s.x - 27, y1 = s.y - 8, x2 = s.x - 18, y2 = s.y - 8;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#2A2E38'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(x1 + 3, y1 + 6, x2 - 3, y2 + 6, x2, y2); ctx.stroke();
      if (!dark && c.battery < 100) { ctx.strokeStyle = '#34C759'; ctx.lineWidth = 0.6; ctx.setLineDash([1.5, 2]); ctx.lineDashOffset = -g.time * 8; ctx.stroke(); ctx.setLineDash([]); }
    }
  });
  void T;
}

/** Bigliettini sopra le auto parcheggiate: batteria, obiettivo, tempo alla partenza. */
export function drawTickets(ctx: Ctx, g: Game) {
  const T = g.level.timed!;
  g.cars.forEach((c) => {
    if (c.state !== 'park') return;
    const s = g.spots[c.spot], x = s.x - 17, y = s.y - 32, w = 34, h = 12;
    const urgent = c.battery < T.target && c.left < 8, done = c.battery >= T.target;
    if (urgent && Math.floor(g.time * 4) % 2) { rr(ctx, x - 1, y - 1, w + 2, h + 2, 4, 'rgba(255,69,58,.45)'); }
    rr(ctx, x, y, w, h, 3, '#F5F7FB');
    if (urgent) { ctx.strokeStyle = '#FF453A'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 3) : ctx.rect(x, y, w, h); ctx.stroke(); }
    ctx.fillStyle = '#F5F7FB'; ctx.beginPath(); ctx.moveTo(x + w / 2 - 2, y + h); ctx.lineTo(x + w / 2, y + h + 2); ctx.lineTo(x + w / 2 + 2, y + h); ctx.fill();
    const col = done ? '#34C759' : urgent ? '#FF453A' : '#FFB340';
    ctx.font = '600 4.2px Fredoka, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#1A2236';
    ctx.fillText(`${Math.floor(c.battery)}%`, x + 2.5, y + 5.2);
    ctx.textAlign = 'right'; ctx.fillStyle = urgent ? '#D63A3A' : '#5A6478';
    ctx.fillText(`0:${String(Math.max(0, Math.ceil(c.left))).padStart(2, '0')}`, x + w - 2.5, y + 5.2);
    ctx.textAlign = 'left';
    rr(ctx, x + 2.5, y + 7.5, w - 5, 2, 1, '#DCE2EC');
    rr(ctx, x + 2.5, y + 7.5, Math.max(1, (w - 5) * c.battery / 100), 2, 1, col);
    rect(ctx, x + 2.5 + (w - 5) * T.target / 100, y + 7, 0.5, 3, '#1A2236');
  });
}
