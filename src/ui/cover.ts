import { $ } from '../util';
import { COVER } from './messages';
import { HERO } from './finale';

// Copertina: compare a ogni apertura del gioco, sopra il menu. Un tocco o un tasto qualsiasi la chiude.

let done: (() => void) | null = null;

function scene() {
  let s = '';
  for (let i = 0; i < 60; i++) s += `<circle cx="${(i * 137) % 852}" cy="${(i * 53) % 170}" r="${[0.8, 1, 1.3][i % 3]}" fill="#fff" class="tw" style="animation-delay:${(i % 7) * 0.4}s"/>`;
  const win = (x: number, y: number, w: number, h: number, c: string, k: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${c}" class="${k % 5 === 0 ? 'blink' : ''}" style="animation-delay:${(k % 9) * 0.7}s"/>`;
  let k = 0, w = '';
  for (let c = 0; c < 5; c++) w += win(32 + c * 28, 268, 16, 12, '#FFB55A', k++);
  for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) w += win(195 + c * 20, 212 + r * 22, 12, 14, (r + c) % 3 ? '#E6FFB8' : '#3A4A78', k++);
  for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) w += win(720 + c * 22, 196 + r * 24, 14, 14, (r * c) % 4 ? '#FFD27A' : '#3A3270', k++);
  let pv = '';
  for (let c = 0; c < 6; c++) pv += `<rect x="${566 + c * 22}" y="232" width="20" height="8" rx="1" fill="#1B3A78" stroke="#5FD4FF" stroke-width=".6"/>`;
  for (let c = 0; c < 5; c++) pv += `<rect x="${572 + c * 26}" y="320" width="20" height="30" rx="1.5" fill="#2A3A60"/>`;
  return `<svg viewBox="0 0 852 393" preserveAspectRatio="xMidYMid slice" role="img" aria-label="La città di notte con fabbrica, uffici, magazzino con pannelli e hotel; il PM di Technical Hub in primo piano">
  <defs><linearGradient id="cvS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1430"/><stop offset=".7" stop-color="#2A2A66"/><stop offset="1" stop-color="#5A3A7A"/></linearGradient>
  <radialGradient id="cvG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFD23A" stop-opacity=".35"/><stop offset="1" stop-color="#FFD23A" stop-opacity="0"/></radialGradient>
  <linearGradient id="cvF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B0F19" stop-opacity="0"/><stop offset="1" stop-color="#0B0F19"/></linearGradient></defs>
  <rect width="852" height="393" fill="url(#cvS)"/>${s}<circle cx="700" cy="60" r="20" fill="#E8EEF9" opacity=".9"/>
  <rect x="20" y="250" width="150" height="143" fill="#1C2846"/><path d="M20 250l30-22v22l30-22v22l30-22v22l30-22v22" fill="#1C2846"/><rect x="140" y="190" width="16" height="60" fill="#1C2846"/>
  <rect x="185" y="200" width="110" height="193" fill="#22305A"/>
  <rect x="560" y="240" width="140" height="153" fill="#1C2846"/><path d="M560 240h140l-10-14H570z" fill="#26345C"/>
  <rect x="710" y="180" width="120" height="213" fill="#2B2350"/><rect x="730" y="166" width="80" height="16" rx="3" fill="#C0396B"/><text x="770" y="178" text-anchor="middle" font-family="Fredoka, system-ui" font-weight="700" font-size="10" fill="#fff">HOTEL</text>
  ${w}${pv}
  <rect y="300" width="852" height="93" fill="url(#cvF)"/><circle cx="426" cy="250" r="150" fill="url(#cvG)"/>
  <ellipse cx="426" cy="296" rx="40" ry="6" fill="#000" opacity=".5"/>
  <g transform="translate(426 296) scale(2)"><g class="breath">${HERO.replace('<ellipse cx="18" cy="61" rx="13" ry="2.5" fill="#000" opacity=".35"/>', '')}</g></g>
  <g class="logo"><text x="430" y="101" text-anchor="middle" font-family="Fredoka, system-ui" font-weight="700" font-size="74" fill="#0B0F19" opacity=".5">TH HERO</text>
  <text x="426" y="96" text-anchor="middle" font-family="Fredoka, system-ui" font-weight="700" font-size="74" fill="#FFD23A">TH HERO</text>
  <path class="bolt" d="M592 44l-14 24h11l-7 20 19-28h-11l6-16z" fill="#FFD23A"/></g></svg>`;
}

export function initCover(onDone: () => void) {
  done = onDone;
  $('coverArt').innerHTML = scene();
  $('coverClaim').textContent = COVER.claim;
  $('coverTap').textContent = COVER.tap; $('coverKey').textContent = COVER.key;
  const close = (e: Event) => {
    if (!$('cover').classList.contains('show')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    hideCover();
  };
  $('cover').addEventListener('pointerdown', close);
  // in capture: il tasto che chiude la copertina non deve arrivare anche al menu o al gioco
  addEventListener('keydown', close, true);
  $('cover').focus?.();
}

export const coverShown = () => $('cover').classList.contains('show');
export function hideCover() {
  if (!coverShown()) return;
  $('cover').classList.remove('show');
  done?.();
}
