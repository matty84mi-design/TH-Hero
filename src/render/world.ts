import type { Game, Viewport } from '../types';
import { hash } from '../util';
import { circle, rect, rr, text, type Ctx } from './shapes';
import { drawDeck, drawWarehouseBackground } from './warehouse';
import { drawGarageBackground } from './garage';
import { drawRoofGround, drawRooftopSolid, drawRooftopsBackground, drawYard } from './rooftops';

const visible = (g: Game, vp: Viewport, x: number, w: number, m = 0) => x + w > g.cam - m && x < g.cam + vp.viewW + m;

function drawOfficeBackground(ctx: Ctx, g: Game, vp: Viewport) {
  const L = g.level, x0 = g.cam, y0 = g.camY;
  const wall = ctx.createLinearGradient(0, 16, 0, L.ground);
  wall.addColorStop(0, '#2C3B5E'); wall.addColorStop(1, '#1C2538');
  ctx.fillStyle = wall; ctx.fillRect(x0, y0, vp.viewW, vp.viewH);
  // vetrata continua con la città di sera (parallasse 0,3)
  const W0 = 118, W1 = 196; // vetrata: dall'alto in basso, sopra le scrivanie
  const sky = ctx.createLinearGradient(0, W0, 0, W1);
  sky.addColorStop(0, '#14213F'); sky.addColorStop(1, '#2B3D6B');
  ctx.fillStyle = sky; ctx.fillRect(x0, W0, vp.viewW, W1 - W0);
  const o1 = g.cam * 0.3, s1 = 22;
  for (let i = Math.floor(o1 / s1) - 1; i < Math.floor((o1 + vp.viewW) / s1) + 2; i++) {
    const x = x0 + i * s1 - o1, h = 18 + hash(i + 40) * 40, w = 14 + hash(i + 7) * 10;
    const hh = h * 1.15;
    rect(ctx, x, W1 - hh, w, hh, '#18233F');
    for (let k = 0; k < 7; k++) if (hash(i * 13 + k) > 0.5) rect(ctx, x + 2 + hash(i * 3 + k) * (w - 4), W1 - hh + 3 + hash(i * 7 + k) * (hh - 6), 1.2, 1.2, '#FFD77A');
  }
  circle(ctx, x0 + vp.viewW * 0.8, W0 + 12, 3.5, 'rgba(232,238,249,.8)');
  // montanti della vetrata e zoccolo
  const o2 = g.cam * 0.6, s2 = 50;
  for (let i = Math.floor(o2 / s2) - 1; i < Math.floor((o2 + vp.viewW) / s2) + 2; i++) rect(ctx, x0 + i * s2 - o2, W0, 1.4, W1 - W0, '#3E4C6E');
  rect(ctx, x0, W0 - 1.4, vp.viewW, 1.6, '#3E4C6E'); rect(ctx, x0, W1, vp.viewW, 2.2, '#3E4C6E');
  rect(ctx, x0, W1 + 2.2, vp.viewW, L.ground - W1 - 2.2, '#222C44');
  if (y0 < 16) {
    rect(ctx, x0, Math.min(0, y0), vp.viewW, 16 - Math.min(0, y0), '#2E3850');
    rect(ctx, x0, 14.5, vp.viewW, 1.5, '#44507A');
    for (let x = Math.floor(x0 / 40) * 40; x < x0 + vp.viewW; x += 40) rr(ctx, x + 10, 5, 20, 5, 1, '#384463');
  }
}

export function drawBackground(ctx: Ctx, g: Game, vp: Viewport) {
  if (g.level.theme === 'office') { drawOfficeBackground(ctx, g, vp); return; }
  if (g.level.theme === 'warehouse') { drawWarehouseBackground(ctx, g, vp); return; }
  if (g.level.theme === 'garage') { drawGarageBackground(ctx, g, vp); return; }
  if (g.level.theme === 'rooftops') { drawRooftopsBackground(ctx, g, vp); return; }
  const L = g.level, x0 = g.cam, y0 = g.camY;
  const wall = ctx.createLinearGradient(0, 16, 0, L.ground);
  wall.addColorStop(0, '#2E4170'); wall.addColorStop(1, '#1B2438');
  ctx.fillStyle = wall; ctx.fillRect(x0, y0, vp.viewW, vp.viewH);

  // finestroni lontani (parallasse 0,3)
  const o1 = g.cam * 0.3, s1 = 80;
  for (let i = Math.floor(o1 / s1) - 1; i < Math.floor((o1 + vp.viewW) / s1) + 2; i++) {
    const x = x0 + i * s1 - o1 + 12, y = 128;
    rr(ctx, x - 1.5, y - 1.5, 59, 39, 2.5, '#121A2C');
    rr(ctx, x, y, 56, 36, 1.5, '#2A5585');
    for (let k = 1; k < 4; k++) rect(ctx, x + k * 14, y, 1, 36, '#121A2C');
    rect(ctx, x, y + 17, 56, 1, '#121A2C');
    if (hash(i) > 0.55) circle(ctx, x + 34 + hash(i + 3) * 12, y + 8, 2.2, 'rgba(232,238,249,.8)');
    for (let k = 0; k < 5; k++) rect(ctx, x + hash(i * 9 + k) * 54, y + hash(i * 5 + k) * 15, 0.6, 0.6, 'rgba(255,255,255,.7)');
  }
  // macchinari in sagoma (parallasse 0,6)
  const o2 = g.cam * 0.6, s2 = 46;
  for (let i = Math.floor(o2 / s2) - 1; i < Math.floor((o2 + vp.viewW) / s2) + 2; i++) {
    const x = x0 + i * s2 - o2, h = 25 + hash(i + 11) * 45, w = 18 + hash(i + 5) * 20;
    if (hash(i + 2) > 0.5) rect(ctx, x + w / 2 - 2, 16, 4, L.ground - h - 16, '#212B48');
    rr(ctx, x, L.ground - h, w, h + 2, 2.5, '#212B48');
    rr(ctx, x + 2.5, L.ground - h + 4, w - 5, 1.4, 0.7, '#2A3555');
    if (hash(i + 8) > 0.6) circle(ctx, x + 4, L.ground - h + 9, 1, Math.floor(g.time * 2 + i) % 2 ? '#4A1A1A' : '#FF453A');
  }
  // soffitto
  if (y0 < 16) {
    rect(ctx, x0, Math.min(0, y0), vp.viewW, 16 - Math.min(0, y0), '#2A3348');
    rect(ctx, x0, 14.5, vp.viewW, 1.5, '#3C4762');
    for (let x = Math.floor(x0 / 24) * 24; x < x0 + vp.viewW; x += 24) circle(ctx, x + 6, 7, 0.8, '#566173');
  }
}

export function drawSigns(ctx: Ctx, g: Game, vp: Viewport) {
  ctx.font = '600 6px Fredoka, system-ui, sans-serif';
  for (const s of g.level.signs) {
    const w = ctx.measureText(s.text).width + 9;
    if (!visible(g, vp, s.x, w)) continue;
    const th = g.level.theme, sy = s.y ?? 26;
    if (s.y === undefined) { rect(ctx, s.x + 6, 16, 0.8, 10, '#3C4762'); rect(ctx, s.x + w - 7, 16, 0.8, 10, '#3C4762'); }
    rr(ctx, s.x, sy, w, 11, 3, th === 'office' ? '#6C4BD8' : th === 'warehouse' ? '#2E8F57' : th === 'garage' ? '#C0396B' : th === 'rooftops' ? '#2E6DB4' : '#C0392B');
    text(ctx, s.text, s.x + w / 2, sy + 7.6, '#FFF1DE', 6, 'center');
  }
}

export function drawPipes(ctx: Ctx, g: Game, vp: Viewport) {
  const G = g.level.ground;
  for (const l of g.leaks) {
    if (!visible(g, vp, l.x - 6, 12)) continue;
    rect(ctx, l.x - 3, 16, 6, G - 16, '#5D6B7C');
    rect(ctx, l.x - 2, 16, 1.1, G - 16, '#8A9AAD');
    for (let y = 40; y < G; y += 44) rr(ctx, l.x - 4.5, y, 9, 2.4, 0.8, '#46525F');
    if (l.fixed) { rr(ctx, l.x - 4, l.y - 3, 8, 6, 1.3, '#D63A3A'); rr(ctx, l.x - 4, l.y - 3, 8, 1.4, 0.7, '#FF7A7A'); }
    else { ctx.fillStyle = '#141A22'; ctx.beginPath(); ctx.ellipse(l.x + (l.x % 2 ? 1.5 : -1.5), l.y, 0.9, 1.3, 0, 0, Math.PI * 2); ctx.fill(); }
  }
}

export function drawSolids(ctx: Ctx, g: Game, vp: Viewport) {
  const L = g.level, G = L.ground;
  for (const s of g.solids) {
    if (s.t === undefined || !visible(g, vp, s.x, s.w, 4)) continue;
    if (s.t === 'ground' && L.theme === 'rooftops') {
      drawRoofGround(ctx, g, vp, s);
    } else if (s.t === 'building' || s.t === 'chimney' || s.t === 'tank') {
      drawRooftopSolid(ctx, g, s);
    } else if (s.t === 'ground') {
      const office = L.theme === 'office';
      rect(ctx, s.x, s.y, s.w, 40, office ? '#323A55' : '#353D50');
      rect(ctx, s.x, s.y, s.w, 1.3, office ? '#56618A' : '#5B6580');
      const a = Math.max(s.x, g.cam - 8), b = Math.min(s.x + s.w, g.cam + vp.viewW + 8);
      for (let x = Math.floor(a / 16) * 16; x < b; x += 16) rr(ctx, x + hash(x) * 12, s.y + 6 + hash(x + 1) * 20, 5, 0.9, 0.45, '#2C3343');
      // strisce di pericolo sui bordi delle vasche
      for (const sx of [s.x, s.x + s.w - 24]) {
        if (sx <= 0 || sx + 24 >= L.width) continue;
        for (let k = 0; k < 24; k += 6) { rect(ctx, sx + k, s.y, 3, 2.2, '#FFCC00'); rect(ctx, sx + k + 3, s.y, 3, 2.2, '#1B1B1B'); }
      }
    } else if (s.t === 'deck') {
      drawDeck(ctx, s);
    } else if (s.t === 'desk') {
      rect(ctx, s.x + 3, s.y + 3, 1.8, s.h - 3, '#6B6F7C'); rect(ctx, s.x + s.w - 4.8, s.y + 3, 1.8, s.h - 3, '#6B6F7C');
      rr(ctx, s.x + s.w - 26, s.y + 4, 20, s.h - 6, 1.2, '#5A6070');
      rect(ctx, s.x + s.w - 18, s.y + 9, 4, 0.8, '#3E4250');
      rr(ctx, s.x, s.y, s.w, 3.4, 1.2, '#C9B79A'); rr(ctx, s.x, s.y, s.w, 1.1, 0.5, '#E2D3B8');
      // monitor accesi (spreco a vista)
      for (let k = 14; k < s.w - 10; k += 34) {
        rr(ctx, s.x + k, s.y - 10, 14, 9.5, 1, '#1A2236');
        rr(ctx, s.x + k + 1, s.y - 9, 12, 7, 0.6, Math.floor(g.time * 0.7 + k) % 5 ? '#4FA8F0' : '#6FC0FF');
        rect(ctx, s.x + k + 6, s.y - 0.5, 2, 0.6, '#1A2236');
      }
    } else if (s.t === 'cabinet') {
      rr(ctx, s.x, s.y, s.w, s.h, 1.5, '#7E889E');
      const n = Math.max(2, Math.round(s.h / 16)), dh = (s.h - 3) / n;
      for (let k = 0; k < n; k++) { rr(ctx, s.x + 1.5, s.y + 1.5 + k * dh, s.w - 3, dh - 1.5, 0.8, '#939DB3'); rr(ctx, s.x + s.w / 2 - 3, s.y + 4 + k * dh, 6, 1.2, 0.6, '#5E677C'); }
    } else if (s.t === 'bookcase') {
      rr(ctx, s.x, s.y, s.w, s.h, 1.5, '#7A5534'); rr(ctx, s.x + 1.5, s.y + 1.5, s.w - 3, s.h - 3, 1, '#4A3220');
      const cols = ['#C0392B', '#2F8F57', '#2E6DB4', '#D4AF4A', '#8E5BD8', '#E07B39'];
      for (let yy = s.y + 1.5; yy < s.y + s.h - 10; yy += 18) {
        for (let k = 0, x = s.x + 2.5; x < s.x + s.w - 5; k++) { const bw = 2.5 + hash(x + yy) * 2.5, bh = 10 + hash(x * 3 + yy) * 5; rect(ctx, x, yy + 16 - bh, bw, bh, cols[(k + Math.floor(yy)) % cols.length]); x += bw + 0.6; }
        rect(ctx, s.x + 1.5, yy + 16, s.w - 3, 2, '#7A5534');
      }
      rr(ctx, s.x, s.y, s.w, 1.5, 0.7, '#9A7048');
    } else if (s.t === 'server') {
      rr(ctx, s.x, s.y, s.w, s.h, 1.5, '#1E2433'); rr(ctx, s.x + 1.5, s.y + 1.5, s.w - 3, s.h - 3, 1, '#2A3142');
      for (let yy = s.y + 4; yy < s.y + s.h - 6; yy += 7) {
        rr(ctx, s.x + 3, yy, s.w - 6, 5, 0.8, '#353D52');
        circle(ctx, s.x + 6, yy + 2.5, 0.8, (Math.floor(g.time * 5 + yy) % 3) ? '#34C759' : '#1D5E2C');
        circle(ctx, s.x + 9, yy + 2.5, 0.8, (Math.floor(g.time * 3 + yy * 2) % 4) ? '#5FB4FF' : '#1E3A5A');
        rect(ctx, s.x + 14, yy + 2, s.w - 20, 0.8, '#232A3A');
      }
      rect(ctx, s.x, s.y, s.w, 1.2, '#4A5470');
    } else if (s.t === 'counter') {
      rr(ctx, s.x, s.y + 3, s.w, s.h - 3, 1.2, '#5E6B85');
      for (let k = 2; k < s.w - 4; k += 24) { rr(ctx, s.x + k, s.y + 6, 22, s.h - 9, 1, '#6E7B96'); rr(ctx, s.x + k + 9, s.y + 9, 4, 1, 0.5, '#AEB8CC'); }
      rr(ctx, s.x - 1, s.y, s.w + 2, 3.4, 1, '#C9B79A'); rr(ctx, s.x - 1, s.y, s.w + 2, 1.1, 0.5, '#E2D3B8');
    } else if (s.t === 'crate') {
      for (let yy = s.y; yy < s.y + s.h; yy += 32) {
        rr(ctx, s.x, yy, 32, 32, 2, '#8A5A30');
        rr(ctx, s.x + 1.5, yy + 1.5, 29, 29, 1.4, '#A86E3E');
        ctx.strokeStyle = '#7A4E28'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x + 4.5, yy + 4.5); ctx.lineTo(s.x + 27.5, yy + 27.5); ctx.moveTo(s.x + 27.5, yy + 4.5); ctx.lineTo(s.x + 4.5, yy + 27.5); ctx.stroke();
        rect(ctx, s.x + 1.5, yy + 1.5, 29, 0.8, '#C08250');
      }
    } else if (s.t === 'machine') {
      rr(ctx, s.x, s.y, s.w, s.h, 2.5, '#353D4A');
      rr(ctx, s.x + 2, s.y + 7, s.w - 4, s.h - 9, 1.5, '#414A59');
      ctx.save(); ctx.beginPath(); ctx.rect(s.x, s.y, s.w, 3.5); ctx.clip();
      for (let k = 0; k < s.w; k += 8) { rect(ctx, s.x + k, s.y, 4, 3.5, '#FFCC00'); rect(ctx, s.x + k + 4, s.y, 4, 3.5, '#1B1B1B'); }
      ctx.restore();
      circle(ctx, s.x + 8, s.y + 15, 1.8, Math.floor(g.time * 4) % 2 ? '#34C759' : '#1D5E2C');
      rr(ctx, s.x + s.w - 15, s.y + 12, 9, 7, 1.2, '#1E2A3A');
      rect(ctx, s.x + s.w - 13.5, s.y + 15, 6, 0.8, '#3A8A5A');
    } else if (s.t === 'cat') {
      // passerella metallica con ringhiera
      for (let k = 4; k < s.w; k += 40) rect(ctx, s.x + k, s.y + s.h, 1.6, G - s.y - s.h, '#2C333E');
      rect(ctx, s.x, s.y - 10, s.w, 0.8, '#7B8796');
      for (let k = 0; k <= s.w; k += 20) rect(ctx, Math.min(s.x + k, s.x + s.w - 0.8), s.y - 10, 0.8, 10, '#7B8796');
      rr(ctx, s.x, s.y, s.w, s.h, 1.2, '#566170');
      rect(ctx, s.x, s.y, s.w, 1.4, '#7B8796');
      for (let k = 2; k < s.w - 2; k += 6) rr(ctx, s.x + k, s.y + 3.2, 3, 2.6, 0.6, '#3E4652');
    } else {
      // scaffale in legno
      rect(ctx, s.x + 2, s.y + s.h, 1.8, G - s.y - s.h, '#5A4128');
      rect(ctx, s.x + s.w - 3.8, s.y + s.h, 1.8, G - s.y - s.h, '#5A4128');
      rr(ctx, s.x, s.y, s.w, s.h, 1.4, '#A0744A');
      rr(ctx, s.x, s.y, s.w, 1.4, 0.7, '#C99A66');
    }
  }
  // vasche d'olio
  for (const { x, w } of L.pits) {
    if (!visible(g, vp, x, w)) continue;
    if (L.theme === 'rooftops') { drawYard(ctx, g, x, w); continue; }
    const og = ctx.createLinearGradient(0, G + 4, 0, G + 40);
    og.addColorStop(0, '#1A1030'); og.addColorStop(1, '#05060A');
    ctx.fillStyle = og; ctx.fillRect(x, G + 4, w, 36);
    const ph = g.time * 20;
    for (let k = 0; k < 3; k++) rr(ctx, x + ((ph + k * 17) % (w - 8)), G + 8 + k * 5, 6, 0.9, 0.45, 'rgba(150,110,255,.4)');
  }
}

export function drawDoor(ctx: Ctx, g: Game, vp: Viewport, ok: boolean) {
  const d = g.level.door;
  if (!visible(g, vp, d.x - 6, d.w + 12)) return;
  rr(ctx, d.x - 4, d.y - 4, d.w + 8, d.h + 4, 2, '#2A313D');
  rr(ctx, d.x, d.y, d.w, d.h, 1.5, '#7A5230');
  rr(ctx, d.x + 3, d.y + 3, d.w - 6, 17, 1.2, '#8F6339');
  rr(ctx, d.x + 3, d.y + 23, d.w - 6, 22, 1.2, '#8F6339');
  circle(ctx, d.x + d.w - 6, d.y + 27, 1.4, '#FFD84A');
  rr(ctx, d.x + 10, d.y - 12, 12, 4.5, 2.2, ok ? '#34C759' : '#FF453A');
}
