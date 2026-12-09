import type { Game } from '../types';
import { CHARACTERS, FORCES, charById, faceSvg } from '../characters';
import { suggested } from '../entities/help';
import { $ } from '../util';

// Pannello "Chiama un collega": 3 suggeriti per il livello, oppure tutti. Mentre è aperto il gioco è fermo.

let all = false, H: { pick: (id: string) => void; close: () => void } | null = null;

export function bindHelp(h: { pick: (id: string) => void; close: () => void }) {
  H = h;
  $('helpRows').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-id]');
    if (b) H?.pick(b.dataset.id!);
  });
  $('helpClose').addEventListener('click', () => H?.close());
  $('helpAll').addEventListener('click', () => { all = !all; $('helpAll').textContent = all ? 'Solo i suggeriti' : 'Tutti i colleghi'; renderRows(cur!); });
}
let cur: Game | null = null;

function renderRows(g: Game) {
  const ids = all ? CHARACTERS.filter((c) => c.id !== g.char).map((c) => c.id) : suggested(g);
  $('helpRows').innerHTML = ids.map((id) => {
    const c = charById(id), f = FORCES[c.force];
    return `<button type="button" class="hrow" data-id="${id}"><svg viewBox="-13 -13 26 26" aria-hidden="true"><circle r="12" fill="${c.jacket}" opacity=".3"/><g transform="translate(0 1)">${faceSvg(c)}</g></svg>
      <span class="htx"><b>${c.name}</b><span>${f.desc}</span></span><span class="hf" style="color:${f.color}">${f.name.toUpperCase()}</span></button>`;
  }).join('');
  $('helpRows').classList.toggle('all', all);
}

export function showHelp(g: Game) { cur = g; all = false; $('helpAll').textContent = 'Tutti i colleghi'; renderRows(g); $('help').classList.add('show'); }
export function hideHelp() { $('help').classList.remove('show'); }
