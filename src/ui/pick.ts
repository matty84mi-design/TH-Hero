import { CHARACTERS, FORCES, charById, faceSvg, fullSvg } from '../characters';
import { getChar, setChar } from '../storage';
import { $ } from '../util';
import { preload } from '../render/portraits';

// Scelta del PM: griglia dei 14 colleghi, a sinistra il collega selezionato a figura intera.

let sel = CHARACTERS[0].id, onDone: (() => void) | null = null;

export function bindPick(done: () => void) {
  onDone = done;
  $('pickGrid').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-id]');
    if (b) { sel = b.dataset.id!; render(); }
  });
  $('pickGo').addEventListener('click', () => { setChar(sel); preload(sel); hidePick(); onDone?.(); });
  $('whoBtn').addEventListener('click', () => showPick());
}

function render() {
  const c = charById(sel), f = FORCES[c.force];
  $('pickGrid').innerHTML = CHARACTERS.map((x) => `<button type="button" class="pk${x.id === sel ? ' on' : ''}${x.force === 'capo' ? ' boss' : ''}" data-id="${x.id}" role="option" aria-selected="${x.id === sel}" aria-label="${x.name}, ${FORCES[x.force].name}">
    <svg viewBox="-13 -13 26 26" aria-hidden="true"><circle r="12" fill="${x.jacket}" opacity=".28"/><g transform="translate(0 1)">${faceSvg(x)}</g></svg>
    <span>${x.name}</span><i style="background:${FORCES[x.force].color}"></i>${x.force === 'capo' ? '<em>CAPO</em>' : ''}</button>`).join('');
  $('pickHero').innerHTML = `<ellipse cx="18" cy="62" rx="13" ry="2.2" fill="#000" opacity=".4"/>${fullSvg(c)}`;
  $('pickName').textContent = c.name;
  const fe = $('pickForce'); fe.textContent = f.name.toUpperCase(); fe.style.color = f.color; fe.style.background = f.color + '22';
  $('pickDesc').textContent = f.desc;
  $('pickQuote').textContent = c.quote;
  $('pickExpert').textContent = 'Esperto in ' + c.expert;
  $('pickGo').textContent = `Gioca con ${c.name}`;
}

export function showPick() { sel = getChar() ?? CHARACTERS[0].id; render(); $('pick').classList.add('show'); }
export function hidePick() { $('pick').classList.remove('show'); }
export const pickOpen = () => $('pick').classList.contains('show');

/** Aggiorna nel menu la figura e la riga "Gioca come". */
export function renderWho() {
  const c = charById(getChar()), f = FORCES[c.force];
  $('menuHero').innerHTML = `<ellipse cx="18" cy="62" rx="13" ry="2.2" fill="#000" opacity=".35"/>${fullSvg(c)}`;
  $('whoFace').innerHTML = `<svg viewBox="-13 -13 26 26" aria-hidden="true"><circle r="12" fill="${c.jacket}" opacity=".3"/><g transform="translate(0 1)">${faceSvg(c)}</g></svg>`;
  $('whoName').textContent = c.name;
  $('whoForce').textContent = f.name;
  $('whoForce').style.color = f.color;
}
