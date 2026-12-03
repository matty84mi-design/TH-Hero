import type { Game } from '../types';
import { CABLES, TERMINALS, wireDone } from '../entities/wiring';
import { $ } from '../util';
import { icon } from './icons';

// Schermata dei collegamenti dell'inverter, sopra l'area di gioco.

export function bindWiring(h: { iso: () => void; cable: (i: number) => void; term: (i: number) => void }) {
  $('wireIso').addEventListener('click', () => h.iso());
  $('wireCables').addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-c]'); if (b) h.cable(Number(b.dataset.c)); });
  $('wireTerms').addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-t]'); if (b) h.term(Number(b.dataset.t)); });
}

export function renderWiring(g: Game) {
  const w = g.wire!, done = wireDone(g);
  $('wire').classList.add('show');
  const iso = $('wireIso');
  iso.className = 'wiso' + (w.iso ? ' open' : '') + (done ? ' ready' : '');
  iso.innerHTML = `${icon('power', 18)}<span><b>${done ? 'Chiudi il sezionatore e accendi' : w.iso ? 'Sezionatore DC aperto' : 'Apri il sezionatore DC'}</b><span>${done ? 'tutto collegato: si riparte' : w.iso ? 'impianto senza tensione: puoi lavorare' : 'prima di toccare i cavi, si seziona'}</span></span>`;
  $('wireCables').innerHTML = CABLES.map((c, i) => {
    const ok = w.conn[i] === i, sel = w.sel === i;
    return `<button type="button" class="wc${ok ? ' ok' : ''}${sel ? ' sel' : ''}" data-c="${i}" aria-pressed="${sel}"><i style="background:${c.color}"></i><span><b>${c.name}</b><span>${ok ? 'collegato a ' + TERMINALS[i] : c.sub}</span></span>${ok ? icon('check', 18, 3) : ''}</button>`;
  }).join('');
  $('wireTerms').innerHTML = w.order.map((t) => {
    const used = w.conn.includes(t);
    return `<button type="button" class="wt${used ? ' ok' : ''}${w.sel >= 0 && !used ? ' arm' : ''}" data-t="${t}" ${used ? 'disabled' : ''}>${TERMINALS[t]}${used ? icon('check', 16, 3) : ''}</button>`;
  }).join('');
  $('wireHint').textContent = !w.iso ? 'Regola d\'oro: si seziona prima di toccare.' : done ? 'Impianto collegato.' : w.sel >= 0 ? `Ora tocca il morsetto giusto per «${CABLES[w.sel].name}».` : 'Tocca un cavo, poi il morsetto dell\'inverter.';
}
export function hideWiring() { $('wire').classList.remove('show'); }
