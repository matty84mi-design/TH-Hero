import type { Bulb, Enemy, Game, Meter, Panel } from '../types';
import { charById, skinOf } from '../characters';
import { headImage } from './portraits';
import { circle, rect, rr, type Ctx } from './shapes';

// Disegni vettoriali dal mockup. Le coordinate "arte" sono in pixel del mockup (1 unità di mondo = 3 px).

const BOLT = new Path2D('M22 12l-6 10h5l-3 9 8-12h-5l3-7z');
const WRENCH = new Path2D('M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z');

/** Scurisce un colore #rrggbb (per il braccio dietro). */
function shade(hex: string, k = 0.78) {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.round(v * k);
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
}

/** Il PM di Technical Hub: casco bianco, giacca tecnica, tablet. Box arte 36×62, piedi a y=62. */
export function drawPlayer(ctx: Ctx, g: Game) {
  const p = g.p;
  if (p.inv > 0 && Math.floor(g.time * 20) % 2) return;
  const run = p.onGround && Math.abs(p.vx) > 10 ? Math.floor(g.time * 12) % 2 : -1;
  const air = !p.onGround;
  // collega scelto: colori, altezza e testa dal suo disegno; senza scelta (test) il PM standard
  const ch = g.char ? charById(g.char) : null, hgt = ch?.height ?? 1;
  ctx.save();
  ctx.translate(p.x + 6, p.y + 20);
  ctx.scale(p.face / 3, hgt / 3);
  ctx.translate(-18, -62);

  if (p.onGround) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(18, 61.5, 13, 2.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }

  // DPI: senza livello con DPI (gear null) il PM ha il look standard con casco
  // casco: col personaggio scelto solo dove servono i DPI (Livello 3), così si riconosce la faccia
  const gear = g.gear, helmet = ch ? !!gear?.casco : !gear || gear.casco, vest = !!gear?.giacca || !!ch?.fluo;
  const base = ch?.jacket ?? '#34557D';
  const jacket = gear?.giacca ? '#FF7A1A' : base, jacketDark = gear?.giacca ? '#E06A12' : shade(base);
  const skin = ch ? skinOf(ch)[0] : '#F0C29C';
  const hand = gear?.guanti ? '#F2C230' : skin;
  const sleeve = ch?.sleeves && !gear?.giacca ? skin : null;
  // braccio dietro
  if (air) rr(ctx, 5, 17, 5, 15, 2.5, sleeve ?? jacketDark); else rr(ctx, 6, 22 + (run === 1 ? 1 : 0), 5, 16, 2.5, sleeve ?? jacketDark);

  // gambe
  const pants = ch?.navy ? '#E8EDF3' : '#3A4150', knee = ch?.navy ? '#C8D0DA' : '#272C37', boot = gear && !gear.scarpe ? '#6B5A48' : ch?.elegant ? '#121419' : '#1E2229';
  if (air) {
    rr(ctx, 11, 40, 6, 12, 2, pants); rr(ctx, 19, 38, 6, 12, 2, pants);
    rr(ctx, 9, 50, 9, 5, 2, boot); rr(ctx, 19, 48, 10, 5, 2, boot);
  } else if (run === 1) {
    rr(ctx, 8, 40, 6, 17, 2, pants); rr(ctx, 22, 40, 6, 16, 2, pants);
    rr(ctx, 8, 47, 6, 4, 1, knee); rr(ctx, 22, 47, 6, 4, 1, knee);
    rr(ctx, 5, 56, 9, 5, 2, boot); rr(ctx, 22, 55, 10, 5, 2, boot);
  } else if (run === 0) {
    rr(ctx, 13, 40, 6, 15, 2, pants); rr(ctx, 18, 40, 6, 18, 2, pants);
    rr(ctx, 18, 47, 6, 4, 1, knee);
    rr(ctx, 12, 53, 9, 5, 2, boot); rr(ctx, 18, 57, 10, 5, 2, boot);
  } else {
    rr(ctx, 11, 40, 6, 18, 2, pants); rr(ctx, 19, 40, 6, 18, 2, pants);
    rr(ctx, 11, 47, 6, 4, 1, knee); rr(ctx, 19, 47, 6, 4, 1, knee);
    rr(ctx, 9, 57, 9, 5, 2, boot); rr(ctx, 19, 57, 10, 5, 2, boot);
  }

  if (gear?.scarpe) { rect(ctx, 9, 60.5, 21, 1.5, '#F2C230'); }
  // busto
  rr(ctx, 9, 20, 18, 22, 5, jacket);
  ctx.globalAlpha = 0.85;
  if (vest) { rect(ctx, 9, 29, 18, 2.2, '#E8F0FF'); rect(ctx, 9, 35, 18, 2.2, '#E8F0FF'); } else rect(ctx, 9, 33, 18, 2.5, '#C9D6E6');
  ctx.globalAlpha = 1;
  if (ch?.elegant && !gear?.giacca) { ctx.fillStyle = '#F4F6F8'; ctx.beginPath(); ctx.moveTo(15, 20); ctx.lineTo(18, 27); ctx.lineTo(21, 20); ctx.fill(); }
  else if (!vest) rect(ctx, 17.5, 22, 1, 19, ch ? 'rgba(0,0,0,.18)' : '#FF8A3D');
  if (ch?.navy && !gear?.giacca) {
    rr(ctx, 8, 19.5, 6, 2.6, 1, '#1B2230'); rr(ctx, 22, 19.5, 6, 2.6, 1, '#1B2230');
    for (const y of [25, 30, 35]) { circle(ctx, 16, y, 0.8, '#E2B84A'); circle(ctx, 20.5, y, 0.8, '#E2B84A'); }
  }
  if (ch?.build === 'belly') { ctx.fillStyle = jacket; ctx.beginPath(); ctx.ellipse(19, 35, 10, 7.5, 0, 0, Math.PI * 2); ctx.fill(); }
  rr(ctx, 13, 20, 10, 3, 1.5, jacketDark);
  if (gear?.imbracatura) {
    ctx.strokeStyle = '#F2C230'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(11, 21); ctx.lineTo(25, 40); ctx.moveTo(25, 21); ctx.lineTo(11, 40); ctx.moveTo(11, 44); ctx.lineTo(17, 44); ctx.moveTo(19, 44); ctx.lineTo(25, 44); ctx.stroke();
  }
  // testa: disegno del collega (tre quarti), oppure il PM standard
  const hd = ch ? headImage(ch.id, !helmet) : null;
  if (hd?.img) ctx.drawImage(hd.img, hd.box.x, hd.box.y, hd.box.w, hd.box.h);
  else {
    rect(ctx, 16, 17, 5, 4, '#E2B08A');
    rr(ctx, 12, 6, 13, 13, 5, '#F0C29C');
    rr(ctx, 12, 8, 4, 7, 2, '#3A2A20');
    rr(ctx, 12.5, 11, 2, 3, 1, '#E0AE86');
    circle(ctx, 18, 11.8, 1.1, '#1B1B1B'); circle(ctx, 22, 11.8, 1.1, '#1B1B1B');
    rr(ctx, 17, 9.3, 2.6, 0.9, 0.45, '#3A2A20'); rr(ctx, 21, 9.3, 2.6, 0.9, 0.45, '#3A2A20');
    rr(ctx, 19.5, 15.4, 3, 1, 0.5, '#B9786A');
  }

  // casco (con sottogola nel livello dei DPI), altrimenti capelli
  if (helmet) {
    ctx.fillStyle = '#F4F6F8'; ctx.beginPath(); ctx.ellipse(18.5, 9, 8.5, 7.5, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    rr(ctx, 9, 8, 20, 2.6, 1.3, '#D3D9E1');
    rr(ctx, 17.5, 2.2, 2, 6, 1, '#FFFFFF');
    if (gear) { ctx.strokeStyle = '#3A4150'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(12.5, 10.5); ctx.lineTo(12.5, 17); ctx.lineTo(23, 17); ctx.lineTo(23, 11); ctx.stroke(); }
  } else if (!hd?.img) { rr(ctx, 11.5, 4.5, 14, 6, 3, '#3A2A20'); rr(ctx, 11.5, 6, 5, 7, 2, '#3A2A20'); }

  // braccio davanti + tablet (in termocamera lo schermo diventa arancione)
  rr(ctx, 25, 22, 5, 13, 2.5, sleeve ?? jacket);
  rr(ctx, 23, 27, 11, 14, 1.8, '#1B2230');
  rr(ctx, 24.4, 28.4, 8.2, 11.2, 1, g.thermal ? '#FF9A3A' : '#5FD4FF');
  const bar = g.thermal ? '#7A2A00' : '#0A5E8C';
  rect(ctx, 25.6, 35, 1.6, 3.4, bar); rect(ctx, 28, 33, 1.6, 5.4, bar); rect(ctx, 30.4, 31, 1.6, 7.4, bar);
  rr(ctx, 24, 33, 3.5, 3.5, 1.5, hand);

  // chiave inglese durante la riparazione
  if (p.act > 0) {
    ctx.save(); ctx.translate(33, 20); ctx.scale(0.55, 0.55);
    ctx.fillStyle = '#C8D0DA'; ctx.fill(WRENCH); ctx.restore();
  }
    // luce di contorno sulla schiena e riflesso sul casco (grafica v0.8)
  ctx.globalAlpha = 0.55; ctx.strokeStyle = '#FFE2B0'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(8.5, 22); ctx.quadraticCurveTo(7, 32, 9, 42); ctx.stroke();
  if (helmet) { ctx.globalAlpha = 0.6; rr(ctx, 13, 3.2, 6, 1.6, 0.8, '#FFFFFF'); ctx.globalAlpha = 1; }
  ctx.restore();
}

/** Spina vampira. Box arte 34×34, piedi a y=33. */
export function drawPlug(ctx: Ctx, e: Enemy, time: number) {
  const step = Math.floor(time * 8 + e.x) % 2;
  const bob = Math.sin(time * 8 + e.x) * 0.6;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(e.x + 7, e.y + 13.5, Math.max(3, 6.5 - e.hy * 0.12), 1.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(e.x + 7, e.y + 18 - e.hy);
  ctx.scale(e.dir * 0.42, 0.42);
  ctx.translate(-17.5, -33);
  // coda-cavo
  ctx.strokeStyle = '#5B6580'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, 24); ctx.bezierCurveTo(1, 24 + bob, 0, 30, 4, 31); ctx.bezierCurveTo(8, 32, 7, 35, 4, 34); ctx.stroke();
  // piedini
  rr(ctx, 9, 29 - step, 6, 4, 1.5, '#0E1320'); rr(ctx, 20, 28 + step, 6, 4, 1.5, '#0E1320');
  ctx.translate(0, bob);
  // poli (corna)
  rr(ctx, 11, 1, 3, 9, 1, '#D4AF4A'); rr(ctx, 21, 1, 3, 9, 1, '#D4AF4A');
  if (Math.floor(time * 6 + e.x) % 3 === 0) {
    ctx.strokeStyle = '#FFD23A'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(27, 2); ctx.lineTo(29, 5); ctx.lineTo(27, 6); ctx.lineTo(29, 9); ctx.stroke();
  }
  // corpo
  rr(ctx, 5, 8, 25, 22, 7, '#C9CFDA');
  rr(ctx, 5, 8, 25, 18, 7, '#EEF1F6');
  // sopracciglia, occhi, bocca con dentini
  ctx.strokeStyle = '#1A1F2B'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(10, 12.5); ctx.lineTo(15, 14.5); ctx.moveTo(25, 12.5); ctx.lineTo(20, 14.5); ctx.stroke();
  circle(ctx, 13.5, 16.5, 2, '#1A1F2B'); circle(ctx, 21.5, 16.5, 2, '#1A1F2B');
  rr(ctx, 11.5, 20.5, 12, 5, 2.5, '#3A0F18');
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath();
  ctx.moveTo(13.5, 20.5); ctx.lineTo(15, 23.7); ctx.lineTo(16.5, 20.5);
  ctx.moveTo(18.5, 20.5); ctx.lineTo(20, 23.7); ctx.lineTo(21.5, 20.5); ctx.fill();
  // lucina dello stand-by
  if (Math.floor(time * 2) % 2) circle(ctx, 27, 25, 1.6, '#FF3B30'); else circle(ctx, 27, 25, 1.6, '#5A1A1A');
  ctx.restore();
}

/** Ufficio: plafoniera a sospensione. Vecchia = tubo al neon che tremola, nuova = pannello LED. */
function drawTube(ctx: Ctx, b: Bulb) {
  ctx.strokeStyle = '#151922'; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(b.x - 7, 16); ctx.lineTo(b.x - 7, b.y - 3); ctx.moveTo(b.x + 7, 16); ctx.lineTo(b.x + 7, b.y - 3); ctx.stroke();
  rr(ctx, b.x - 10, b.y - 3.4, 20, 3, 1, '#5C6680');
  if (b.led) { rr(ctx, b.x - 9.5, b.y - 0.6, 19, 1.6, 0.8, '#F3FBFF'); }
  else { rr(ctx, b.x - 9, b.y - 0.6, 18, 2, 1, b.fl > 0.7 ? '#E6FFB8' : '#8A9A70'); rect(ctx, b.x - 9, b.y - 0.4, 1.6, 1.6, '#C2C8B0'); rect(ctx, b.x + 7.4, b.y - 0.4, 1.6, 1.6, '#C2C8B0'); }
}

export function drawBulb(ctx: Ctx, b: Bulb, office = false) {
  if (office) { drawTube(ctx, b); return; }
  ctx.strokeStyle = '#151922'; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.moveTo(b.x, 16); ctx.lineTo(b.x, b.y - 6); ctx.stroke();
  rr(ctx, b.x - 2.4, b.y - 7, 4.8, 3.4, 0.6, '#6D737C');
  if (b.led) {
    rr(ctx, b.x - 4.6, b.y - 3.6, 9.2, 4, 2, '#F3FBFF');
    rr(ctx, b.x - 3.3, b.y - 0.6, 6.6, 0.7, 0.35, '#C7D3E0');
  } else {
    const c = b.fl > 0.7 ? '#FFD27A' : '#B8894A';
    circle(ctx, b.x, b.y + 0.2, 3.7, c);
    ctx.strokeStyle = '#FF8A00'; ctx.lineWidth = 0.55; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(b.x - 1.7, b.y + 0.6); ctx.lineTo(b.x - 0.85, b.y - 0.7); ctx.lineTo(b.x, b.y + 0.6); ctx.lineTo(b.x + 0.85, b.y - 0.7); ctx.lineTo(b.x + 1.7, b.y + 0.6); ctx.stroke();
  }
}

/** Quadro di zona con il misuratore: display con i kW e un mini grafico. */
/** Tavolo della riunione con il cliente (Livello 7). x,y come i quadri: 24×34, base a y+34. */
function drawMeeting(ctx: Ctx, m: Meter, time: number) {
  const { x, y } = m, by = y + 34;
  // cliente dietro il tavolo: giacca, testa, sopracciglio scettico (sorride a contratto firmato)
  rr(ctx, x + 2, by - 24, 12, 14, 4, m.fixed ? '#2E6B45' : '#4A3A6A');
  rr(ctx, x + 4, by - 33, 9, 9, 3.5, '#F0C29C'); rr(ctx, x + 4, by - 34, 9, 3, 1.5, '#6B6B70');
  circle(ctx, x + 7, by - 29, 0.7, '#1B1B1B'); circle(ctx, x + 10.5, by - 29, 0.7, '#1B1B1B');
  ctx.strokeStyle = '#3A2A20'; ctx.lineWidth = 0.6; ctx.beginPath();
  if (m.fixed) { ctx.moveTo(x + 7, by - 26.5); ctx.quadraticCurveTo(x + 8.8, by - 25, x + 10.5, by - 26.5); }
  else { ctx.moveTo(x + 6, by - 31 - Math.sin(time * 3) * 0.4); ctx.lineTo(x + 8, by - 30.6); ctx.moveTo(x + 7.2, by - 26); ctx.lineTo(x + 10.4, by - 26); }
  ctx.stroke();
  // tavolo
  rr(ctx, x - 6, by - 12, 36, 3, 1, '#C9B79A'); rect(ctx, x - 4, by - 9, 2, 9, '#8A7A60'); rect(ctx, x + 26, by - 9, 2, 9, '#8A7A60');
  rr(ctx, x + 15, by - 16, 7, 4, 0.6, '#E8EEF5'); // contratto
  if (m.fixed) { ctx.strokeStyle = '#34C759'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x + 16.5, by - 14); ctx.lineTo(x + 18, by - 12.8); ctx.lineTo(x + 20.5, by - 15.2); ctx.stroke(); }
  else circle(ctx, x + 23, by - 37, 1.6, Math.floor(time * 3) % 2 ? '#FFB340' : '#7A5520');
}

export function drawMeter(ctx: Ctx, m: Meter, time: number) {
  if (m.data.pitch) { drawMeeting(ctx, m, time); return; }
  const { x, y } = m;
  const total = m.data.circuits.reduce((a, c) => a + (m.fixed && c.waste ? 0 : c.kw), 0);
  rr(ctx, x, y, 24, 34, 2.5, '#5F6A7A');
  rr(ctx, x + 1.5, y + 1.5, 21, 31, 1.8, '#8995A6');
  rr(ctx, x + 3.5, y + 3.5, 17, 13, 1.2, '#0F1A14');
  ctx.font = '700 4.2px Inter, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = m.fixed ? '#5CFF9A' : '#FFB340';
  ctx.fillText(total.toLocaleString('it-IT', { maximumFractionDigits: 1 }) + ' kW', x + 12, y + 8.6);
  m.data.circuits.forEach((c, i) => {
    const h = Math.max(1, Math.min(5.5, c.kw * 1.3)) * (c.waste && !m.fixed ? 1 + Math.sin(time * 6) * 0.08 : 1);
    rect(ctx, x + 6 + i * 3.4, y + 15 - h, 2.2, h, c.waste && !m.fixed ? '#FF6B5A' : '#5CFF9A');
  });
  rr(ctx, x + 3.5, y + 21, 6, 1.2, 0.6, '#5F6A7A'); rr(ctx, x + 3.5, y + 24, 6, 1.2, 0.6, '#5F6A7A');
  circle(ctx, x + 19.3, y + 28, 1.9, m.fixed ? '#34C759' : Math.floor(time * 3) % 2 ? '#FFB340' : '#7A5520');
  ctx.textAlign = 'left';
}

export function drawPanel(ctx: Ctx, q: Panel, time: number) {
  const { x, y } = q;
  rr(ctx, x, y, 24, 34, 2.5, '#5F6A7A');
  rr(ctx, x + 1.5, y + 1.5, 21, 31, 1.8, '#8995A6');
  rect(ctx, x + 11.8, y + 1.5, 0.5, 31, '#6E7989');
  ctx.save(); ctx.translate(x - 1.2, y - 1); ctx.scale(0.6, 0.6); ctx.fillStyle = '#FFCC00'; ctx.fill(BOLT); ctx.restore();
  rr(ctx, x + 3.5, y + 21, 6, 1.2, 0.6, '#5F6A7A'); rr(ctx, x + 3.5, y + 24, 6, 1.2, 0.6, '#5F6A7A');
  rr(ctx, x + 3.5, y + 27, 5, 3, 0.6, '#D7DDE5');
  const light = q.fixed ? '#34C759' : Math.floor(time * 3) % 2 ? '#FFB340' : '#7A5520';
  circle(ctx, x + 19.3, y + 28, 1.9, light);
}
