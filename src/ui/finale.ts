import { LEVELS } from '../level';
import { getBest, getBottles, getChar } from '../storage';
import { charById, fullSvg } from '../characters';
import { buildFinale } from '../finale';
import { sfx } from '../audio';
import { $, num } from '../util';
import { icon } from './icons';

// Finale dopo l'ultimo livello: premiazione animata (si può saltare), poi il riepilogo con il titolo.

export const CEREMONY_MS = 8000;
let timer = 0, onMenu: (() => void) | null = null;

export function bindFinale(menu: () => void) {
  onMenu = menu;
  $('finSkip').addEventListener('click', () => showSummary());
  $('finMenu').addEventListener('click', () => { hideFinale(); onMenu?.(); });
}

export const HERO = `<g transform="translate(-18 -62)"><ellipse cx="18" cy="61" rx="13" ry="2.5" fill="#000" opacity=".35"/>
<rect x="6" y="22" width="5" height="16" rx="2.5" fill="#2A4466"/><rect x="11" y="40" width="6" height="18" rx="2" fill="#3A4150"/><rect x="19" y="40" width="6" height="18" rx="2" fill="#3A4150"/>
<rect x="9" y="56" width="10" height="6" rx="2" fill="#1E2229"/><rect x="19" y="56" width="11" height="6" rx="2" fill="#1E2229"/>
<rect x="9" y="20" width="18" height="22" rx="5" fill="#34557D"/><rect x="9" y="29" width="18" height="2.2" fill="#E8F0FF"/><rect x="9" y="35" width="18" height="2.2" fill="#E8F0FF"/>
<rect x="16" y="17" width="5" height="4" fill="#E2B08A"/><rect x="12" y="6" width="13" height="13" rx="5" fill="#F0C29C"/><rect x="12" y="8" width="4" height="7" rx="2" fill="#3A2A20"/>
<circle cx="21.5" cy="11.8" r="1.2" fill="#1B1B1B"/><path d="M19.5 15.2q2 1.6 4 0" stroke="#8A4A3A" stroke-width="1" fill="none"/>
<path d="M10 9a8.5 7.5 0 0 1 17 0z" fill="#F4F6F8"/><rect x="9" y="8" width="20" height="2.6" rx="1.3" fill="#D3D9E1"/><rect x="17.5" y="2.2" width="2" height="6" rx="1" fill="#FFFFFF"/>
<rect x="25" y="8" width="5" height="16" rx="2.5" fill="#34557D" class="finArm"/></g>`;
const TROPHY = `<g class="finTrophy"><path d="M-11 -12h22v10a11 11 0 0 1-22 0z" fill="#FFD23A"/><path d="M-11 -9h-6a6 6 0 0 0 6 7M11 -9h6a6 6 0 0 1-6 7" stroke="#FFD23A" stroke-width="2.5" fill="none"/>
<rect x="-3" y="8" width="6" height="8" fill="#E0B020"/><rect x="-9" y="16" width="18" height="5" rx="1.5" fill="#B8901A"/><path d="M0 -9l-4 7h3l-2 6 6-8h-3l2-5z" fill="#fff"/></g>`;

function confetti(n: number) {
  const cols = ['#FFD23A', '#34C759', '#0A84FF', '#FF453A', '#BF5AF2', '#FF9F0A'];
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = (i * 97) % 820 + 16, d = ((i * 37) % 30) / 10, dur = 3 + ((i * 53) % 25) / 10;
    s += `<rect class="conf" x="${x}" y="-12" width="5" height="9" rx="1" fill="${cols[i % cols.length]}" style="animation-delay:${d}s;animation-duration:${dur}s"/>`;
  }
  return s;
}

export function showFinale() {
  const f = buildFinale(LEVELS, getBest);
  const el = $('finale'); el.classList.add('show'); el.classList.remove('summary');
  const short = (n: string) => n.replace(/ (S\.p\.A\.|S\.r\.l\.)$/, '');
  const badges = LEVELS.map((L, k) => {
    const [a, ...b] = short(L.name).split(' ');
    const d = `style="animation-delay:${1.6 + k * 0.9}s"`;
    return `<g class="finBadge" transform="translate(${(852 - LEVELS.length * 128) / 2 + 6 + k * 128} 318)"><rect width="116" height="52" rx="12" fill="#151B2C" class="bb" ${d}/>
      <rect x="8" y="10" width="32" height="32" rx="8" class="bl" ${d}/><text x="24" y="33" text-anchor="middle" font-family="Fredoka, system-ui" font-weight="700" font-size="20" fill="#fff">A</text>
      <text x="46" y="24" font-size="9.5" font-weight="700" fill="#F5F7FB">${a}</text><text x="46" y="37" font-size="8.5" fill="#9AA6BF">${b.join(' ')}</text></g>`;
  }).join('');
  $('finStage').innerHTML = `<svg viewBox="0 0 852 393" preserveAspectRatio="xMidYMid slice" font-family="Inter, system-ui, sans-serif" role="img" aria-label="Premiazione: il PM sul podio con il trofeo, coriandoli e le aziende che passano in classe A una dopo l'altra">
    <defs><radialGradient id="finSpot" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#FFF2C8" stop-opacity=".55"/><stop offset="1" stop-color="#FFF2C8" stop-opacity="0"/></radialGradient>
    <linearGradient id="finCur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7A1020"/><stop offset=".5" stop-color="#B0182E"/><stop offset="1" stop-color="#7A1020"/></linearGradient></defs>
    <rect width="852" height="393" fill="#120A1E"/>
    <path class="finSpotL" d="M300 0L240 300H612L552 0Z" fill="url(#finSpot)"/>
    <rect x="250" y="236" width="352" height="20" rx="4" fill="#3A2A4A"/><rect x="250" y="236" width="352" height="4" fill="#5A4470"/>
    <rect x="386" y="196" width="80" height="42" rx="4" fill="#E8D7A0"/><text x="426" y="223" text-anchor="middle" font-family="Fredoka, system-ui" font-weight="700" font-size="20" fill="#7A5A18">1</text>
    <rect x="306" y="214" width="76" height="24" rx="4" fill="#C9CFDA"/><rect x="470" y="220" width="76" height="18" rx="4" fill="#C9A06A"/>
    <g transform="translate(426 196) scale(1.55)"><g class="finHero" transform="translate(-18 -62)">${fullSvg(charById(getChar()))}</g></g>
    <g transform="translate(461 130)">${TROPHY}</g>
    <g class="finBanner"><rect x="276" y="52" width="300" height="44" rx="22" fill="#FFD23A"/><text x="426" y="81" text-anchor="middle" font-family="Fredoka, system-ui" font-weight="700" font-size="22" fill="#1A1A1A">${f.title.toUpperCase()}</text></g>
    <path class="finCurL" d="M0 0H430Q410 200 380 393H0Z" fill="url(#finCur)"/><path class="finCurR" d="M852 0H422Q442 200 472 393H852Z" fill="url(#finCur)"/>
    <path d="M0 0H852V40Q426 70 0 40Z" fill="#9A1428"/>
    ${confetti(60)}
    <text x="426" y="306" text-anchor="middle" font-size="11.5" font-weight="600" fill="#C3CBDC">Le aziende passano in classe A, una dopo l'altra</text>
    ${badges}</svg>`;
  sfx.win();
  LEVELS.forEach((_, k) => setTimeout(() => { if ($('finale').classList.contains('show') && !$('finale').classList.contains('summary')) sfx.fix(); }, 1600 + k * 900));
  clearTimeout(timer); timer = window.setTimeout(showSummary, CEREMONY_MS);
}

export function showSummary() {
  clearTimeout(timer);
  const f = buildFinale(LEVELS, getBest), el = $('finale');
  el.classList.add('show', 'summary');
  $('finKick').textContent = `${f.stars} STELLE SU ${f.max}`;
  $('finTitle').textContent = f.title;
  $('finLine').textContent = f.line;
  $('finTiles').innerHTML = `<div><b>${num(f.bills)} €</b><span>bollette totali</span></div>
    <div class="ok"><b>${num(f.saved)} €</b><span>risparmiati sul budget</span></div>
    <div><b>${f.stomps === null ? '—' : `${f.stomps}/${f.enemies}`}</b><span>spine vampire staccate</span></div>
    <div><b>${getBottles().length}/${LEVELS.length}</b><span>bottiglie di Tisi</span></div>`;
  $('finRows').innerHTML = f.rows.map((r) => `<div class="frow${r.done ? '' : ' no'}"><b>${r.id}</b><span>${r.name}</span>
    <span class="fst" aria-label="${r.stars} stelle su 3">${[0, 1, 2].map((i) => `<i class="${i < r.stars ? 'on' : ''}">${icon('star', 13, 1.8)}</i>`).join('')}</span><span class="fres">${r.result}</span></div>`).join('');
  $('finHint').textContent = f.hint;
  sfx.big();
}

export function hideFinale() { clearTimeout(timer); $('finale').classList.remove('show', 'summary'); }
