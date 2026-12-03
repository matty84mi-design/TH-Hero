import type { Game, Solid, SolarSite, Viewport } from '../types';
import { hash } from '../util';
import { circle, rect, rr, type Ctx } from './shapes';

// Livello 5: tetti del quartiere di giorno. Cielo, case lontane, tetti, camini, serbatoi, leggii del progetto.

export function drawRooftopsBackground(ctx: Ctx, g: Game, vp: Viewport) {
  const x0 = g.cam, y0 = g.camY;
  const sky = ctx.createLinearGradient(0, 0, 0, 270);
  sky.addColorStop(0, '#6FBDEB'); sky.addColorStop(1, '#D3ECF7');
  ctx.fillStyle = sky; ctx.fillRect(x0, y0, vp.viewW, vp.viewH);
  // sole fermo nel cielo (parallasse 0,05)
  const sx = x0 + vp.viewW * 0.78 - g.cam * 0.05 % 40;
  circle(ctx, sx, 46, 22, 'rgba(255,210,58,.18)'); circle(ctx, sx, 46, 13, '#FFD23A');
  // nuvole (parallasse 0,15)
  const o0 = g.cam * 0.15, s0 = 140;
  for (let i = Math.floor(o0 / s0) - 1; i < Math.floor((o0 + vp.viewW) / s0) + 2; i++) {
    const x = x0 + i * s0 - o0 + hash(i + 3) * 60, y = 30 + hash(i + 9) * 50;
    for (let k = 0; k < 3; k++) circle(ctx, x + k * 9, y - (k === 1 ? 4 : 0), 7 + (k === 1 ? 3 : 0), 'rgba(255,255,255,.75)');
  }
  // case lontane con tetti a falda (parallasse 0,3)
  const o1 = g.cam * 0.3, s1 = 46;
  for (let i = Math.floor(o1 / s1) - 1; i < Math.floor((o1 + vp.viewW) / s1) + 2; i++) {
    const x = x0 + i * s1 - o1, h = 40 + hash(i + 40) * 50, w = 30 + hash(i + 7) * 14, top = 250 - h;
    rect(ctx, x, top, w, h + 30, '#A9C3D6');
    ctx.fillStyle = '#8FAAC0'; ctx.beginPath(); ctx.moveTo(x - 3, top); ctx.lineTo(x + w / 2, top - 12 - hash(i) * 6); ctx.lineTo(x + w + 3, top); ctx.fill();
    for (let k = 0; k < 4; k++) if (hash(i * 5 + k) > 0.4) rect(ctx, x + 5 + (k % 2) * (w - 16), top + 8 + Math.floor(k / 2) * 16, 6, 8, '#C6D9E6');
  }
  // alberi del parco (parallasse 0,55)
  const o2 = g.cam * 0.55, s2 = 90;
  for (let i = Math.floor(o2 / s2) - 1; i < Math.floor((o2 + vp.viewW) / s2) + 2; i++) {
    if (hash(i + 21) < 0.45) continue;
    const x = x0 + i * s2 - o2 + hash(i) * 40;
    rect(ctx, x - 1.5, 214, 3, 30, '#6E7F6A'); circle(ctx, x, 208, 13, '#7FA67A'); circle(ctx, x + 7, 214, 9, '#8DB487');
  }
}

/** Tetto piano su cui si cammina: guaina chiara, ghiaia e parapetto; sotto la facciata. */
export function drawRoofGround(ctx: Ctx, g: Game, vp: Viewport, s: Solid) {
  rect(ctx, s.x, s.y + 6, s.w, 40, '#E2D6C2');
  for (let x = Math.floor(s.x / 26) * 26 + 6; x < s.x + s.w - 10; x += 26) if (x > g.cam - 30 && x < g.cam + vp.viewW + 30) rr(ctx, x, s.y + 12, 12, 14, 1, '#FFE7A3');
  rect(ctx, s.x, s.y, s.w, 6, '#B9B4AA');
  rect(ctx, s.x, s.y, s.w, 1.3, '#D9D4C8');
  const a = Math.max(s.x, g.cam - 8), b = Math.min(s.x + s.w, g.cam + vp.viewW + 8);
  for (let x = Math.floor(a / 9) * 9; x < b; x += 9) circle(ctx, x + hash(x) * 6, s.y + 2.5 + hash(x + 1) * 2.5, 0.6, '#8E897F');
}

/** Cortile tra due palazzi: si vede il fondo, lontano. */
export function drawYard(ctx: Ctx, g: Game, x: number, w: number) {
  const G = g.level.ground;
  const og = ctx.createLinearGradient(0, G, 0, G + 40);
  og.addColorStop(0, '#5D6778'); og.addColorStop(1, '#2E3440');
  ctx.fillStyle = og; ctx.fillRect(x, G, w, 40);
  for (let k = 0; k < 3; k++) rect(ctx, x + 4 + k * (w / 3), G + 4, 1.2, 36, 'rgba(255,255,255,.12)'); // grondaie
}

export function drawRooftopSolid(ctx: Ctx, g: Game, s: Solid) {
  const G = g.level.ground;
  if (s.t === 'building') {
    // palazzo più alto: facciata fino al tetto di sotto, cornicione in cima
    rect(ctx, s.x, s.y, s.w, G - s.y, '#D9DDE6');
    for (let x = s.x + 8; x < s.x + s.w - 12; x += 22) for (let y = s.y + 12; y < G - 10; y += 20) rr(ctx, x, y, 10, 12, 1, '#FFE7A3');
    rr(ctx, s.x - 2, s.y, s.w + 4, 4, 1, '#A9B0BE');
    rect(ctx, s.x - 2, s.y, s.w + 4, 1, '#C8CED9');
  } else if (s.t === 'chimney') {
    rect(ctx, s.x, s.y + 3, s.w, s.h - 3, '#9A5040');
    for (let y = s.y + 7; y < s.y + s.h; y += 6) rect(ctx, s.x, y, s.w, 0.6, '#7A3E32');
    rr(ctx, s.x - 1.5, s.y, s.w + 3, 4, 0.8, '#6E3A2E');
  } else {
    // serbatoio dell'acqua su gambe
    rect(ctx, s.x + 3, s.y + s.h - 2, 1.6, G - s.y - s.h + 2, '#5A6272'); rect(ctx, s.x + s.w - 4.6, s.y + s.h - 2, 1.6, G - s.y - s.h + 2, '#5A6272');
    rr(ctx, s.x, s.y, s.w, s.h, 4, '#8A93A6'); rr(ctx, s.x, s.y, s.w, 2.4, 1.2, '#B3BACB');
    rect(ctx, s.x, s.y + s.h * 0.45, s.w, 1, '#6E7790');
  }
}

/** Leggio del progetto: palo, tablet con il sole; verde quando il progetto è approvato. */
export function drawSite(ctx: Ctx, o: SolarSite, time: number) {
  const x = o.x, y = o.y;
  rect(ctx, x - 1, y + 8, 2, 16, '#5A6272');
  rr(ctx, x - 6, y + 22.5, 12, 1.6, 0.8, '#5A6272');
  rr(ctx, x - 9, y - 4, 18, 13, 2, '#1B2230');
  rr(ctx, x - 7.6, y - 2.6, 15.2, 10.2, 1.2, o.done ? '#1F3D2A' : '#5FD4FF');
  if (o.done) {
    ctx.strokeStyle = '#34C759'; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - 3, y + 2.5); ctx.lineTo(x - 0.8, y + 4.8); ctx.lineTo(x + 3.4, y); ctx.stroke();
  } else {
    const p = 1 + Math.sin(time * 4) * 0.15;
    circle(ctx, x, y + 2.4, 2.4 * p, '#FFD23A');
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; rect(ctx, x + Math.cos(a) * 3.8 - 0.35, y + 2.4 + Math.sin(a) * 3.8 - 0.35, 0.7, 0.7, '#FFD23A'); }
  }
}
