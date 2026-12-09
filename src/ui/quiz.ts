import type { Quiz } from '../types';
import { $ } from '../util';
import { icon } from './icons';

// Scheda "lettura del quadro" sopra l'area di gioco. Le bande laterali (HUD) restano visibili.

export interface QuizHandlers { select: (i: number) => void; move: (d: 1 | -1) => void; confirm: () => void; isOpen: () => boolean }
let H: QuizHandlers | null = null;

const kw = (v: number) => v.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' kW';

export function bindQuiz(h: QuizHandlers) {
  H = h;
  $('quizGo').addEventListener('click', () => H?.confirm());
  $('quizRows').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-i]');
    if (b) H?.select(Number(b.dataset.i));
  });
  // Tasti durante la lettura: frecce/W/S per scegliere, Invio/E/Spazio per staccare.
  // Si ascolta in "capture" per non far arrivare i tasti al personaggio.
  addEventListener('keydown', (e) => {
    if (!H?.isOpen()) return;
    const c = e.code;
    if (c === 'KeyP' || c === 'Escape' || c === 'KeyM') return;
    if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(c)) H.move(-1);
    else if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(c)) H.move(1);
    else if (['Enter', 'KeyE', 'Space', 'KeyX'].includes(c)) { if (!e.repeat) H.confirm(); }
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
}

export function renderQuiz(q: Quiz) {
  const d = q.m.data, max = Math.max(...d.circuits.map((c) => c.kw), 0.001), pitch = !!d.pitch;
  $('quiz').classList.toggle('pitch', pitch);
  const badge = document.querySelector('#quiz .qbadge'); if (badge) badge.innerHTML = icon(pitch ? 'boss' : 'gauge', 19);
  const clk = document.querySelector('#quiz .qclock svg'); if (clk) clk.outerHTML = icon(pitch ? 'clock' : 'moon', 14);
  $('quizGo').querySelector('span')!.textContent = pitch ? 'Proponi' : 'Stacca circuito';
  $('quizNote').textContent = pitch ? `Il cliente ha ${q.max} secondi di pazienza · proposta sbagliata = +200 €` : 'La bolletta non si ferma mentre leggi · errore = +200 €';
  $('quizZone').textContent = d.zone;
  $('quizQ').textContent = d.question;
  $('quizTime').textContent = d.time;
  $('quizRows').innerHTML = d.circuits.map((c, i) => {
    const wrong = q.wrong.includes(i), sel = i === q.sel && !wrong;
    return `<button type="button" class="qrow${sel ? ' sel' : ''}${wrong ? ' wrong' : ''}" data-i="${i}" ${wrong ? 'disabled' : ''} aria-pressed="${sel}">
      <span class="qic">${icon(wrong ? 'x' : c.icon, 16)}</span>
      <span class="qname"><b>${c.name}</b><span>${wrong ? (pitch ? 'Bocciata: +200 €' : 'Non era questo: +200 €') : c.sub}</span></span>
      <span class="qbar"><i style="width:${Math.max(4, (c.kw / max) * 100)}%"></i></span>
      <span class="qkw">${kw(c.kw)}</span></button>`;
  }).join('');
  $('quiz').classList.add('show');
}
export function setQuizTimer(f: number) {
  const bar = $('quizBar'); bar.style.width = (f * 100).toFixed(1) + '%';
  bar.style.background = f > 0.5 ? '#34C759' : f > 0.25 ? '#FFCC00' : '#FF3B30';
}
export function hideQuiz() { $('quiz').classList.remove('show'); }
