import { $, isTouch } from '../util';
import { icon } from './icons';

// Il riquadro del tutorial in basso nell'area di gioco, con il tasto giusto illuminato nella banda.

const STEPS = [
  { ic: 'right', touch: 'Tieni premuto ◀ o ▶ per camminare.', desk: 'Usa le frecce ← → (o A D) per camminare.', hint: '.tb.pad' },
  { ic: 'up', touch: 'Tocca SALTA. Più lo tieni, più salti in alto.', desk: 'Premi Spazio per saltare. Più lo tieni, più salti in alto.', hint: '.tb.jump' },
  { ic: 'wrench', touch: 'Mettiti sotto la lampadina e tocca la chiave inglese.', desk: 'Mettiti sotto la lampadina e premi E per ripararla.', hint: '.tb.act' },
  { ic: 'camera', touch: 'Tocca la fotocamera: i quadri caldi si vedono solo in termografia.', desk: 'Premi T: i quadri caldi si vedono solo in termografia.', hint: '.tb.therm' },
];
const DONE = { ic: 'check', text: 'Perfetto! Ora la bolletta corre: sistema tutti gli sprechi prima del budget.' };

export function bindCoach(skip: () => void) { $('coachSkip').addEventListener('click', skip); }

export function renderCoach(step: number) {
  const el = $('coach'); el.classList.add('show');
  const s = STEPS[step - 1];
  $('coachIc').innerHTML = icon(s ? s.ic : DONE.ic, 18, 2.6);
  $('coachTxt').textContent = s ? (isTouch() ? s.touch : s.desk) : DONE.text;
  $('coachStep').textContent = s ? `${step} di ${STEPS.length}` : '';
  $('coachSkip').style.display = s ? '' : 'none';
  el.classList.toggle('done', !s);
  document.querySelectorAll('.tb.hint').forEach((b) => b.classList.remove('hint'));
  if (s) document.querySelectorAll(s.hint).forEach((b) => b.classList.add('hint'));
}

export function hideCoach() {
  $('coach').classList.remove('show');
  document.querySelectorAll('.tb.hint').forEach((b) => b.classList.remove('hint'));
}
