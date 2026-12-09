import type { Game, Viewport } from '../types';
import { boxPhase, BOX_H, BOX_W, REEL_R, reelPos } from '../entities/warehouse';
import { circle, rect, rr, type Ctx } from './shapes';

// Livello 3 (magazzino): sfondo, rampe, sbarra, nastro, scaffali, pacchi, bobine e DPI a terra.

export function drawWarehouseBackground(ctx: Ctx, g: Game, vp: Viewport) {
  const L = g.level, x0 = g.cam, y0 = g.camY;
  const wall = ctx.createLinearGradient(0, 0, 0, L.ground);
  wall.addColorStop(0, '#30406A'); wall.addColorStop(1, '#1B2338');
  ctx.fillStyle = wall; ctx.fillRect(x0, y0, vp.viewW, vp.viewH);
  // lucernari nel soffitto e travi reticolari
  for (let x = 40; x < L.width; x += 160) { rr(ctx, x, 16, 80, 6, 1.5, '#4A6A9A'); rect(ctx, x + 4, 22, 72, 1, '#3A5A88'); }
  for (let x = 0; x <= L.width; x += 160) rect(ctx, x - 3, 16, 6, L.ground - 16, '#34405C');
  ctx.strokeStyle = '#2B3651'; ctx.lineWidth = 1.2; ctx.beginPath();
  for (let x = 0; x < L.width; x += 160) for (let y = 40; y < L.ground - 60; y += 140) { ctx.moveTo(x, y); ctx.lineTo(x + 160, y + 60); ctx.moveTo(x + 160, y); ctx.lineTo(x, y + 60); }
  ctx.stroke();
  // scaffalature lontane al piano terra
  for (let x = 10; x < L.width; x += 110) {
    rect(ctx, x, L.ground - 46, 2, 46, '#263150'); rect(ctx, x + 70, L.ground - 46, 2, 46, '#263150');
    for (let y = L.ground - 44; y < L.ground; y += 15) { rect(ctx, x, y, 72, 1.5, '#263150'); rr(ctx, x + 6, y - 9, 16, 9, 1, '#2B3858'); rr(ctx, x + 30, y - 7, 12, 7, 1, '#2B3858'); }
  }
  if (y0 < 16) rect(ctx, x0, Math.min(0, y0), vp.viewW, 16 - Math.min(0, y0), '#2A3348');
}

export function drawRamps(ctx: Ctx, g: Game) {
  for (const r of g.ramps) {
    ctx.fillStyle = '#6B7590';
    ctx.beginPath(); ctx.moveTo(r.x1, r.y1); ctx.lineTo(r.x2, r.y2); ctx.lineTo(r.x2, r.y2 + 7); ctx.lineTo(r.x1, r.y1 + 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4E5770';
    ctx.beginPath(); ctx.moveTo(r.x1, r.y1 + 5); ctx.lineTo(r.x2, r.y2 + 5); ctx.lineTo(r.x2, r.y2 + 7); ctx.lineTo(r.x1, r.y1 + 7); ctx.closePath(); ctx.fill();
    // bordo di sicurezza giallo/nero
    ctx.lineWidth = 1.4; ctx.strokeStyle = '#1B1B1B';
    ctx.beginPath(); ctx.moveTo(r.x1, r.y1 + 0.7); ctx.lineTo(r.x2, r.y2 + 0.7); ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.strokeStyle = '#FFCC00'; ctx.stroke(); ctx.setLineDash([]);
  }
  // sbarra in fondo alla prima rampa
  const gate = g.ramps.find((r) => r.gate);
  if (gate) {
    const x = Math.min(gate.x1, gate.x2) - 8, y = Math.max(gate.y1, gate.y2);
    rr(ctx, x - 1.5, y - 26, 3, 26, 1, '#2A313D');
    if (gate.locked) {
      for (let k = 0; k < 40; k += 6) rect(ctx, x + k, y - 22, 6, 2.6, (k / 6) % 2 ? '#FFFFFF' : '#FF453A');
      circle(ctx, x, y - 27, 1.6, Math.floor(g.time * 2) % 2 ? '#FF453A' : '#5A1A1A');
    } else {
      for (let k = 0; k < 40; k += 6) rect(ctx, x - 1.3, y - 26 - k - 6, 2.6, 6, (k / 6) % 2 ? '#FFFFFF' : '#FF453A');
      circle(ctx, x, y - 27, 1.6, '#34C759');
    }
  }
}

export function drawDeck(ctx: Ctx, s: { x: number; y: number; w: number; h: number }) {
  rect(ctx, s.x, s.y, s.w, s.h - 1, '#6B7590'); rect(ctx, s.x, s.y + s.h - 2, s.w, 2, '#4E5770');
  for (let k = 0; k < s.w; k += 8) { rect(ctx, s.x + k, s.y, 4, 1.4, '#FFCC00'); rect(ctx, s.x + k + 4, s.y, 4, 1.4, '#1B1B1B'); }
}

/** Nastro trasportatore in cima: da qui escono le bobine. */
export function drawConveyor(ctx: Ctx, g: Game) {
  const p = g.level.reels?.path[0]; if (!p) return;
  const x = p[0] - 78, y = p[1];
  rr(ctx, x, y - 12, 80, 6, 3, '#2A3142');
  for (let k = 4; k < 80; k += 12) { circle(ctx, x + k, y - 9, 2.2, '#5A6070'); rect(ctx, x + k - 0.3 + Math.cos(g.time * 6 + k) * 1.5, y - 10.5, 0.6, 3, '#8A94AE'); }
  rect(ctx, x + 3, y - 6, 2, 6, '#4A5470'); rect(ctx, x + 75, y - 6, 2, 6, '#4A5470');
  // pila di bobine in attesa
  for (const [dx, dy] of [[6, -18], [18, -18], [12, -28]]) { circle(ctx, x + dx, y + dy, 5.5, '#7A4E28'); circle(ctx, x + dx, y + dy, 3.4, '#C8763A'); circle(ctx, x + dx, y + dy, 1, '#3A2614'); }
}

export function drawHazards(ctx: Ctx, g: Game) {
  // scaffali e pacchi
  g.boxes.forEach((b, i) => {
    const s = b.s, ph = boxPhase(g, i);
    rr(ctx, s.x - 11, s.top + BOX_H, 22, 2, 0.6, '#5A6070');
    rect(ctx, s.x - 10, s.top + BOX_H + 2, 1.5, 5, '#4A5060'); rect(ctx, s.x + 8.5, s.top + BOX_H + 2, 1.5, 5, '#4A5060');
    if (ph.phase !== 'wait' || true) {
      const shadow = ph.phase === 'warn' ? ph.k : ph.phase === 'fall' ? 1 : 0;
      if (shadow > 0) {
        ctx.globalAlpha = 0.35 + 0.25 * shadow; ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.ellipse(s.x, s.land, 4 + 5 * shadow, 1.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = '#FF6B5A'; ctx.lineWidth = 0.6; ctx.setLineDash([1.5, 1.5]);
        ctx.beginPath(); ctx.ellipse(s.x, s.land, 9, 2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    if (b.smashed === b.cycle && ph.phase === 'fall') return; // disintegrato da Luca
    const wob = ph.phase === 'warn' ? Math.sin(g.time * 40) * 0.8 : 0;
    const y = ph.phase === 'fall' ? ph.y : s.top;
    ctx.save(); ctx.translate(s.x + wob, y + BOX_H / 2); if (ph.phase === 'fall') ctx.rotate(Math.sin(y * 0.1) * 0.15);
    rr(ctx, -BOX_W / 2, -BOX_H / 2, BOX_W, BOX_H, 1, '#C89A5B'); rect(ctx, -1, -BOX_H / 2, 2, BOX_H, '#E6C98E');
    ctx.restore();
  });
  // bobine di cavo
  for (const r of g.reels) {
    const p = reelPos(g, r);
    circle(ctx, p.x, p.y, REEL_R, '#7A4E28'); circle(ctx, p.x, p.y, REEL_R * 0.65, '#C8763A');
    ctx.strokeStyle = '#E39A5C'; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.arc(p.x, p.y, REEL_R * 0.48, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#3A2614'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(r.ang) * REEL_R, p.y + Math.sin(r.ang) * REEL_R); ctx.stroke();
    circle(ctx, p.x, p.y, 1.2, '#3A2614');
  }
}

const DPI_PATH: Record<string, Path2D> = {
  casco: new Path2D('M4 16a8 8 0 0 1 16 0zM2.5 16h19v2.5h-19z'),
  imbracatura: new Path2D('M7 3l5 7 5-7M12 10v11M8 15h8'),
  guanti: new Path2D('M8 21v-7l-3-3a1.5 1.5 0 0 1 2-2l1 1V5a1.5 1.5 0 0 1 3 0v4V4a1.5 1.5 0 0 1 3 0v5V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-3 7z'),
  scarpe: new Path2D('M3 17V9h5l2 4 8 1.5a3 3 0 0 1 3 2.5v1zM3 20h18'),
  giacca: new Path2D('M8 3l4 3 4-3 4 3v15H4V6zM12 6v15'),
};

export function drawDpi(ctx: Ctx, g: Game) {
  for (const d of g.dpi) {
    if (d.got) continue;
    const y = d.y + Math.sin(g.time * 3 + d.x) * 1.2;
    circle(ctx, d.x, y, 7.5, 'rgba(127,227,160,.18)');
    circle(ctx, d.x, y, 6, '#163A26');
    ctx.save(); ctx.translate(d.x - 4.2, y - 4.2); ctx.scale(0.35, 0.35);
    ctx.strokeStyle = '#7FE3A0'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(DPI_PATH[d.kind]);
    ctx.restore();
  }
}

const COMP_PATH: Record<string, Path2D> = {
  inverter: new Path2D('M4 3h16v18H4zM8 9c1-2 2-2 3 0s2 2 3 0M8 15h8'),
  sezionatore: new Path2D('M3 8h18v8H3zM16 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5'),
  stringhe: new Path2D('M3 18L6 6h12l3 12zM4.5 12h15M9 6l-1 12M15 6l1 12'),
  cavoAC: new Path2D('M4 18c4 0 4-6 8-6s4 6 8 6M4 18v2M20 18v2M10 4h4v4h-4zM12 8v4'),
};

/** Componenti a terra, quadro inverter a parete e armadietto dei DPI. */
export function drawInverterSite(ctx: Ctx, g: Game) {
  const L = g.level;
  if (L.locker) {
    const { x, y } = L.locker, open = g.installed;
    rr(ctx, x, y, 22, 44, 1.5, '#7E889E'); rr(ctx, x + 1.5, y + 1.5, 19, 41, 1, open ? '#2A3142' : '#939DB3');
    if (open) { rr(ctx, x + 20, y + 1.5, 8, 41, 1, '#939DB3'); rect(ctx, x + 4, y + 10, 14, 1, '#5E677C'); }
    rr(ctx, x + 6, y - 6, 10, 5, 1, open ? '#163A26' : '#3D1A1A');
    circle(ctx, x + 11, y - 3.5, 1.4, open ? '#34C759' : (Math.floor(g.time * 2) % 2 ? '#FF453A' : '#5A1A1A'));
    ctx.font = '700 3.6px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = open ? '#7FE3A0' : '#2A3142';
    if (!open) ctx.fillText('DPI', x + 11, y + 24);
    ctx.textAlign = 'left';
  }
  if (L.install) {
    const { x, y } = L.install;
    if (g.installed) {
      rr(ctx, x, y, 30, 36, 2.5, '#E4E8EF'); rr(ctx, x + 4, y + 5, 22, 10, 1.2, '#0F1A14');
      ctx.font = '700 4.4px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#5CFF9A';
      ctx.fillText('ON · 4,2 kW', x + 15, y + 11.5); ctx.textAlign = 'left';
      circle(ctx, x + 24, y + 30, 1.6, '#34C759');
      for (let k = 0; k < 4; k++) rect(ctx, x + 5 + k * 6, y + 36, 2, 8, ['#D63A3A', '#2A2E38', '#8A5A30', '#F2C230'][k]);
    } else {
      ctx.strokeStyle = '#9AA6BF'; ctx.lineWidth = 0.8; ctx.setLineDash([2.5, 2]);
      ctx.strokeRect(x, y, 30, 36); ctx.setLineDash([]);
      ctx.font = '700 3.8px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#C3CBDC';
      ctx.fillText('QUADRO', x + 15, y + 15); ctx.fillText('INVERTER', x + 15, y + 20);
      ctx.fillStyle = '#9AA6BF'; ctx.fillText(`${g.comps.filter((c) => c.got).length}/${g.comps.length}`, x + 15, y + 27);
      ctx.textAlign = 'left';
    }
  }
  for (const c of g.comps) {
    if (c.got) continue;
    const y = c.y + Math.sin(g.time * 3 + c.x) * 1.2;
    circle(ctx, c.x, y, 7.5, 'rgba(255,210,58,.2)');
    circle(ctx, c.x, y, 6, '#3A3018');
    ctx.save(); ctx.translate(c.x - 4.2, y - 4.2); ctx.scale(0.35, 0.35);
    ctx.strokeStyle = '#FFD23A'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(COMP_PATH[c.kind]);
    ctx.restore();
  }
}
