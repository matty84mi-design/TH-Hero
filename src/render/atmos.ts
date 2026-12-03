import type { Game, Theme, Viewport } from '../types';
import { hash } from '../util';
import { type Ctx } from './shapes';

// "Luce e profondità" (grafica v0.8): raggi di luce, foschia tra i piani dello sfondo, ombre di contatto,
// pozze di luce sul pavimento, pulviscolo e vignettatura. Solo disegno: nessun effetto sulla logica.

interface Look { ray: string; haze: string; dust: string; vignette: number }
const LOOK: Record<Theme, Look> = {
  factory: { ray: '156,194,255', haze: '58,85,144', dust: '220,232,255', vignette: 0.5 },
  office: { ray: '150,180,255', haze: '70,80,150', dust: '220,226,255', vignette: 0.45 },
  warehouse: { ray: '190,215,255', haze: '70,100,150', dust: '230,238,255', vignette: 0.45 },
  garage: { ray: '255,220,170', haze: '90,90,130', dust: '255,240,220', vignette: 0.42 },
  rooftops: { ray: '255,246,208', haze: '255,255,255', dust: '255,250,225', vignette: 0.22 },
};

/** Sorgenti dei raggi in coordinate di mondo: [x in alto, y in alto, larghezza]. */
function raySources(g: Game, vp: Viewport): [number, number, number][] {
  const th = g.level.theme, out: [number, number, number][] = [];
  if (th === 'factory') {
    // sotto i finestroni lontani (stessa parallasse 0,3 dello sfondo)
    const o1 = g.cam * 0.3, s1 = 80;
    for (let i = Math.floor(o1 / s1) - 2; i < Math.floor((o1 + vp.viewW) / s1) + 2; i++) out.push([g.cam + i * s1 - o1 + 12, 164, 56]);
  } else if (th === 'warehouse') {
    for (let x = 40; x < g.level.width; x += 160) if (x > g.cam - 200 && x < g.cam + vp.viewW + 60) out.push([x, 22, 80]);
  } else if (th === 'office') {
    const o2 = g.cam * 0.6, s2 = 100;
    for (let i = Math.floor(o2 / s2) - 2; i < Math.floor((o2 + vp.viewW) / s2) + 2; i++) out.push([g.cam + i * s2 - o2, 196, 40]);
  }
  return out;
}

/** Dietro alle piattaforme: foschia sul fondo, raggi, pulviscolo, ombre di contatto. */
export function drawAtmosBack(ctx: Ctx, g: Game, vp: Viewport) {
  const L = g.level, look = LOOK[L.theme], G = L.ground, x0 = g.cam, y0 = g.camY;
  // foschia: più densa vicino al pavimento, stacca i piani dello sfondo da quelli davanti
  const hz = ctx.createLinearGradient(0, G - 110, 0, G);
  hz.addColorStop(0, `rgba(${look.haze},0)`); hz.addColorStop(1, `rgba(${look.haze},${L.theme === 'rooftops' ? 0.28 : 0.32})`);
  ctx.fillStyle = hz; ctx.fillRect(x0, Math.max(y0, G - 110), vp.viewW, 110);

  // ombre di contatto: sotto tutto ciò che poggia su un pavimento
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  for (const s of g.solids) {
    if (!s.t || s.t === 'ground' || s.t === 'deck' || s.off) continue;
    if (s.x + s.w < g.cam - 10 || s.x > g.cam + vp.viewW + 10) continue;
    const base = s.t === 'shelf' || s.t === 'cat' ? null : s.y + s.h;
    if (base === null || !g.solids.some((f) => f.t === 'ground' && Math.abs(f.y - base) < 1 && s.x + s.w > f.x && s.x < f.x + f.w)) continue;
    ctx.beginPath(); ctx.ellipse(s.x + s.w / 2, base + 0.6, s.w / 2 + 4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  }
}

/** Sopra il buio: raggi di luce e pulviscolo (additivi, si vedono anche nei livelli di notte). */
export function drawAtmosLight(ctx: Ctx, g: Game, vp: Viewport) {
  const L = g.level, look = LOOK[L.theme], G = L.ground, x0 = g.cam, y0 = g.camY;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const fall = L.theme === 'rooftops' ? 0 : 0.55; // inclinazione dei raggi (luna/sole da destra)
  for (const [sx, sy, w] of raySources(g, vp)) {
    const h = G - sy, gr = ctx.createLinearGradient(0, sy, 0, G);
    gr.addColorStop(0, `rgba(${look.ray},.2)`); gr.addColorStop(0.7, `rgba(${look.ray},.05)`); gr.addColorStop(1, `rgba(${look.ray},0)`);
    ctx.fillStyle = gr; ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(sx + w, sy); ctx.lineTo(sx + w + h * fall * 1.2, G); ctx.lineTo(sx + h * fall * 0.7, G); ctx.fill();
  }
  if (L.theme === 'rooftops') {
    // fasci di sole dal sole dello sfondo verso i tetti
    const sx = x0 + vp.viewW * 0.78, sy = 46;
    for (let k = 0; k < 3; k++) {
      const bx = x0 + vp.viewW * (0.12 + k * 0.22), gr = ctx.createLinearGradient(sx, sy, bx, G);
      gr.addColorStop(0, `rgba(${look.ray},.22)`); gr.addColorStop(1, `rgba(${look.ray},0)`);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(bx, G); ctx.lineTo(bx + 26, G); ctx.fill();
    }
  }
  // pulviscolo che fluttua lento
  for (let i = 0; i < 26; i++) {
    const px = x0 + ((hash(i * 3.1) * vp.viewW + g.time * (3 + hash(i) * 4) - g.cam * 0.15) % vp.viewW + vp.viewW) % vp.viewW;
    const py = y0 + ((hash(i * 7.7) * vp.viewH + Math.sin(g.time * 0.6 + i) * 6) % vp.viewH);
    const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(g.time * 1.3 + i * 2));
    ctx.fillStyle = `rgba(${look.dust},${a.toFixed(2)})`; ctx.fillRect(px, py, 0.7, 0.7);
  }
  ctx.restore();
}

/** Pozze di luce sul pavimento sotto le lampadine: calde se ancora a incandescenza, fredde se già LED. */
export function drawLightPools(ctx: Ctx, g: Game, vp: Viewport) {
  if (!g.bulbs.length) return;
  const G = g.level.ground;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const b of g.bulbs) {
    if (b.x < g.cam - 60 || b.x > g.cam + vp.viewW + 60) continue;
    const r = b.led ? 46 : 34 * b.fl, c = b.led ? '200,230,255' : g.level.theme === 'office' ? '200,255,160' : '255,180,100';
    ctx.save(); ctx.translate(b.x, G + 1); ctx.scale(1, 0.18);
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    gr.addColorStop(0, `rgba(${c},${b.led ? 0.35 : 0.3})`); gr.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = gr; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
  }
  ctx.restore();
}

let vig: { w: number; h: number; a: number; g: CanvasGradient } | null = null;
/** Vignettatura in coordinate dello schermo: bordi più scuri, centro dell'azione in evidenza. */
export function drawVignette(ctx: Ctx, g: Game) {
  const c = ctx.canvas, a = LOOK[g.level.theme].vignette;
  if (!vig || vig.w !== c.width || vig.h !== c.height || vig.a !== a) {
    const gr = ctx.createRadialGradient(c.width / 2, c.height * 0.55, Math.min(c.width, c.height) * 0.35, c.width / 2, c.height * 0.55, Math.max(c.width, c.height) * 0.72);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`);
    vig = { w: c.width, h: c.height, a, g: gr };
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = vig.g; ctx.fillRect(0, 0, c.width, c.height); ctx.restore();
}
