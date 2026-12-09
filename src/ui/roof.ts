import type { Game } from '../types';
import { $ } from '../util';
import { icon } from './icons';

// Schermata del tetto: griglia di pannelli sopra l'area di gioco. Le bande laterali restano visibili.

let onTap: ((i: number) => void) | null = null, onIR: (() => void) | null = null;

export function bindRoof(h: { tap: (i: number) => void; ir: () => void }) {
  onTap = h.tap; onIR = h.ir;
  $('roofGrid').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-i]');
    if (b) onTap?.(Number(b.dataset.i));
  });
  $('roofIR').addEventListener('click', () => onIR?.());
}

export function renderRoof(g: Game) {
  const r = g.roof!, R = g.level.roof!, n = R.cols * R.rows, ir = r.phase === 'ir';
  const el = $('roof');
  el.classList.add('show'); el.classList.toggle('ir', ir);
  $('roofGrid').style.setProperty('--cols', String(R.cols));
  $('roofHead').innerHTML = `${icon(ir ? 'camera' : 'panel', 15)}<span>${ir ? `MANCHE ${r.round + 1} DI ${R.rounds.length} · ${r.hot.length} GUASTI`
    : r.phase === 'ready' ? `Manche ${r.round + 1} di ${R.rounds.length} · ${r.hot.length} pannelli guasti`
    : `Tocca i ${r.hot.length} pannelli guasti · trovati ${r.found.length}/${r.hot.length}`}</span>`;
  $('roofCount').textContent = ir ? String(Math.max(1, Math.ceil(r.t))) : '';
  $('roofCount').style.display = ir ? '' : 'none';
  $('roofHint').textContent = r.phase === 'ready' ? 'Pronti: la termocamera si accende da sola. Memorizza i punti caldi.'
    : ir ? 'Memorizza i punti caldi: tra poco la termocamera si spegne.'
    : r.phase === 'tap' ? 'Termocamera spenta. Tocca quelli che erano caldi.' : 'Pannelli riparati. Ecco la prossima manche.';
  $('roofIR').style.display = 'none';
  const cells: string[] = [];
  for (let i = 0; i < n; i++) {
    const hot = (ir || (r.phase === 'tap' && (r.ghost ?? 0) > 0)) && r.hot.includes(i), found = r.found.includes(i), wrong = r.wrong.includes(i);
    const cls = found ? 'found' : wrong ? 'wrong' : hot ? 'hot' : '';
    const lab = found ? 'riparato' : wrong ? 'sano' : '';
    cells.push(`<button type="button" class="rp ${cls}" data-i="${i}" aria-label="Pannello ${i + 1}${lab ? ' ' + lab : ''}" ${r.phase !== 'tap' ? 'tabindex="-1"' : ''}>${found ? icon('check', 22, 3) : wrong ? icon('x', 20, 3) : ''}</button>`);
  }
  $('roofGrid').innerHTML = cells.join('');
}
export function hideRoof() { $('roof').classList.remove('show', 'ir'); }
