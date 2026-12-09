import type { Game, ShadeObstacle, SolarSiteData } from '../types';
import { $, num } from '../util';
import { icon } from './icons';
import { NORTH, RIDGE, sunTime, blocked, canPlace, cellYields, faldaOf, rowY, shadowOffset, targetProduction } from '../entities/solar';

// Schermata del progetto (Livello 5): il tetto visto dall'alto, il sole che passa e le ombre. Le bande laterali restano visibili.

let H: { tap: (i: number) => void; sun: () => void; ok: () => void } | null = null;

export function bindSolar(h: { tap: (i: number) => void; sun: () => void; ok: () => void }) {
  H = h;
  $('solarSvg').addEventListener('click', (e) => {
    const b = (e.target as Element).closest('[data-i]');
    if (b) H?.tap(Number(b.getAttribute('data-i')));
  });
  $('solarSvg').addEventListener('keydown', (e) => {
    const b = (e.target as Element).closest('[data-i]');
    if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); H?.tap(Number(b.getAttribute('data-i'))); }
  });
  $('solarSun').addEventListener('click', () => H?.sun());
  $('solarOk').addEventListener('click', () => H?.ok());
}

const f = (v: number) => +v.toFixed(3);
const kwh = (v: number) => num(v) + ' kWh';
const clock = (s: number) => { const m = Math.round((8 + s * 10) * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };

/** Inviluppo convesso (catena monotona). */
function hull(pts: [number, number][]) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

function shadowPath(S: SolarSiteData, o: ShadeObstacle, s: number) {
  const x = o.c, y = rowY(S, o.r), { dx, dy } = shadowOffset(o.height, s);
  const c: [number, number][] = [[x, y], [x + o.w, y], [x, y + o.h], [x + o.w, y + o.h]];
  const pts = hull([...c, ...c.map(([a, b]) => [a + dx, b + dy] as [number, number])]);
  return 'M' + pts.map(([a, b]) => f(a) + ' ' + f(b)).join('L') + 'Z';
}

function obstacleSvg(S: SolarSiteData, o: ShadeObstacle) {
  const x = o.c, y = rowY(S, o.r), w = o.w, h = o.h;
  if (o.kind === 'albero') return `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w * 0.62}" fill="#447C41"/><circle cx="${x + w * 0.38}" cy="${y + h * 0.4}" r="${w * 0.4}" fill="#5C9C55"/>`;
  if (o.kind === 'antenna') return `<rect x="${x + 0.3}" y="${y + 0.3}" width="${w - 0.6}" height="${h - 0.6}" rx=".06" fill="#5A6272"/><path d="M${x + w / 2} ${y + 0.08}V${y + h - 0.08}M${x + 0.08} ${y + h / 2}H${x + w - 0.08}" stroke="#C3CBDC" stroke-width=".07"/>`;
  if (o.kind === 'lucernario') return `<rect x="${x + 0.08}" y="${y + 0.08}" width="${w - 0.16}" height="${h - 0.16}" rx=".08" fill="#9FD4F0" stroke="#E8F6FF" stroke-width=".05"/><path d="M${x + 0.2} ${y + h - 0.2}L${x + w - 0.2} ${y + 0.2}" stroke="#E8F6FF" stroke-width=".05" opacity=".7"/>`;
  if (o.kind === 'vano') return `<rect x="${x + 0.05}" y="${y + 0.05}" width="${w - 0.1}" height="${h - 0.1}" rx=".06" fill="#A9B0BE"/><rect x="${x + 0.2}" y="${y + 0.2}" width="${w - 0.4}" height="${h - 0.4}" rx=".04" fill="#8A92A2"/>`;
  return `<rect x="${x + 0.12}" y="${y + 0.12}" width="${w - 0.24}" height="${h - 0.24}" rx=".06" fill="#9A5040"/><rect x="${x + 0.26}" y="${y + 0.26}" width="${w - 0.52}" height="${h - 0.52}" rx=".04" fill="#5E2E24"/>`;
}

export function renderSolar(g: Game) {
  const p = g.solar!, S = p.site.data, sun = p.phase === 'sun', done = p.phase === 'done';
  const occ = blocked(S), H2 = rowY(S, S.rows), y = cellYields(S);
  const el = $('solar'); el.classList.add('show'); el.classList.toggle('sun', sun);
  $('solarHead').innerHTML = `${icon('sun', 15)}<span>${S.name}</span>`;
  $('solarCount').innerHTML = `<b>${p.placed.length}/${S.need}</b><span>pannelli</span>`;
  $('solarGoal').innerHTML = `<b>${kwh(targetProduction(S))}</b><span>${p.last !== null ? 'ultimo: ' + kwh(p.last) : 'obiettivo'}</span>`;
  const vb = `-1.9 -2.35 ${S.cols + 3.8} ${H2 + 2.6}`;
  const cells: string[] = [];
  for (let r = 0; r < S.rows; r++) for (let c = 0; c < S.cols; c++) {
    const i = r * S.cols + c; if (occ.has(i)) continue;
    const x = c + 0.06, yy = rowY(S, r) + 0.06, on = p.placed.includes(i);
    const ok = p.phase === 'place' && canPlace(S, p.placed, i);
    const dim = p.phase === 'place' && !on && p.placed.length > 0 && faldaOf(S, i) !== faldaOf(S, p.placed[0]);
    const lab = `Casella ${r + 1}-${c + 1}, falda ${r < S.split ? 'sud' : 'nord'}${on ? ', pannello posato' : ''}`;
    const body = on
      ? `<rect x="${x}" y="${yy}" width=".88" height=".88" rx=".07" fill="#1B3A78" stroke="#9AA6BF" stroke-width=".03"/><path d="M${x + 0.29} ${yy}v.88M${x + 0.59} ${yy}v.88M${x} ${yy + 0.44}h.88" stroke="#3A5A9A" stroke-width=".03"/>`
        + (done ? `<text x="${x + 0.44}" y="${yy + 0.56}" text-anchor="middle" font-size=".3" font-weight="700" fill="#FFE27A">${Math.round(y[i] * 100)}%</text>` : '')
      : `<rect x="${x}" y="${yy}" width=".88" height=".88" rx=".07" fill="rgba(255,255,255,.04)" stroke="#FFFFFF" stroke-opacity="${dim ? 0.15 : 0.5}" stroke-width=".03" stroke-dasharray=".08 .08"/>`;
    cells.push(`<g class="sc${ok ? ' ok' : ''}" data-i="${i}" role="button" tabindex="${ok ? 0 : -1}" aria-label="${lab}">${body}</g>`);
  }
  $('solarSvg').setAttribute('viewBox', vb);
  $('solarSvg').innerHTML = `
    <path d="M-1.5 -0.45 Q ${S.cols / 2} -3.1 ${S.cols + 1.5} -0.45" fill="none" stroke="#FFD23A" stroke-opacity=".45" stroke-width=".05" stroke-dasharray=".1 .2"/>
    <text x="-1.85" y="-0.5" font-size=".3" fill="#C3CBDC">8:00</text><text x="${S.cols + 1.85}" y="-0.5" text-anchor="end" font-size=".3" fill="#C3CBDC">18:00</text>
    <g id="solarSunDot"></g>
    <rect x="-.2" y="-.15" width="${S.cols + 0.4}" height="${S.split + 0.15 + RIDGE / 2}" rx=".15" fill="#B5523B"/>
    <rect x="-.2" y="${S.split + RIDGE / 2}" width="${S.cols + 0.4}" height="${H2 - S.split - RIDGE / 2 + 0.15}" rx=".15" fill="#8E3E2E"/>
    <path d="M-.2 ${S.split + RIDGE / 2}H${S.cols + 0.2}" stroke="#5A2A1E" stroke-width=".14"/>
    <text x="${S.cols + 0.35}" y="${S.split / 2 - 0.05}" font-size=".27" font-weight="700" fill="#FFE2C8">SUD</text><text x="${S.cols + 0.35}" y="${S.split / 2 + 0.3}" font-size=".24" fill="#C3CBDC">100%</text>
    <text x="${S.cols + 0.35}" y="${(S.split + RIDGE + H2) / 2 - 0.05}" font-size=".27" font-weight="700" fill="#FFE2C8" opacity=".8">NORD</text><text x="${S.cols + 0.35}" y="${(S.split + RIDGE + H2) / 2 + 0.3}" font-size=".24" fill="#C3CBDC">${Math.round(NORTH * 100)}%</text>
    ${cells.join('')}
    <g id="solarShade" pointer-events="none"></g>
    ${S.obstacles.map((o) => obstacleSvg(S, o)).join('')}`;
  $('solarHint').textContent = sun ? 'Guarda dove passano le ombre: tra poco spariscono.'
    : done ? 'Progetto approvato. Le percentuali sono la resa di ogni pannello.'
    : p.placed.length < S.need ? `Una sola falda: tocca per posare (ne mancano ${S.need - p.placed.length}), ritocca per togliere.`
    : 'Tutti posati: conferma il progetto, oppure sposta qualche pannello.';
  $<HTMLButtonElement>('solarOk').disabled = p.phase !== 'place' || p.placed.length < S.need;
  $<HTMLButtonElement>('solarSun').disabled = p.phase !== 'place';
  renderSun(g);
}

/** Solo il sole e le ombre: si aggiorna a ogni fotogramma mentre il sole passa. */
export function renderSun(g: Game) {
  const p = g.solar!, S = p.site.data, sun = p.phase === 'sun', s = Math.min(1, p.t / sunTime(g));
  const shade = $('solarSvg').querySelector('#solarShade'), dot = $('solarSvg').querySelector('#solarSunDot');
  if (!shade || !dot) return;
  const ghost = p.phase === 'place' && (p.ghost ?? 0) > 0;
  if (ghost) {
    // Memoria: le ombre della giornata restano visibili e svaniscono piano
    const a = Math.min(1, (p.ghost ?? 0) / 3) * 0.16;
    shade.innerHTML = [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => S.obstacles.map((o) => `<path d="${shadowPath(S, o, t)}" fill="#05060A" opacity="${a.toFixed(3)}"/>`).join('')).join('');
    dot.innerHTML = ''; $('solarClock').textContent = ''; return;
  }
  if (!sun) { shade.innerHTML = ''; dot.innerHTML = ''; $('solarClock').textContent = ''; return; }
  // il sole sull'arco: da sinistra (est) a destra (ovest)
  const x = -1.5 + s * (S.cols + 3), yy = -0.45 - 5.3 * s * (1 - s); // stessa curva dell'arco tratteggiato
  dot.innerHTML = `<circle cx="${f(x)}" cy="${f(yy)}" r=".55" fill="#FFD23A" opacity=".22"/><circle cx="${f(x)}" cy="${f(yy)}" r=".32" fill="#FFD23A"/>`;
  shade.innerHTML = S.obstacles.map((o) => `<path d="${shadowPath(S, o, s)}" fill="#05060A" opacity=".42"/>`).join('');
  $('solarClock').textContent = clock(s);
}

export function hideSolar() { $('solar').classList.remove('show', 'sun'); }
