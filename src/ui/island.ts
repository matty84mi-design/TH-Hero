import { icon } from './icons';
import { SERIOUS } from './messages';
import { $ } from '../util';

// Dynamic Island usata come notifica: si apre, mostra il messaggio, si richiude.
export type ToastKind = 'car' | 'blackout' | 'comp' | 'dpi' | 'roof' | 'bulb' | 'panel' | 'leak' | 'meter' | 'wrong' | 'timeout' | 'stomp' | 'bite' | 'oil' | 'think' | 'cold' | 'battery' | 'boss' | 'trophy' | 'class' | 'start' | 'sun' | 'yard';

const KINDS: Record<ToastKind, { ic: string; title: string; fg: string; bg: string }> = {
  bulb: { ic: 'bulb', title: 'Lampadina LED', fg: '#34C759', bg: '#1F3D2A' },
  dpi: { ic: 'helmet', title: 'DPI', fg: '#7FE3A0', bg: '#163A26' },
  car: { ic: 'car', title: 'Auto', fg: '#7FC4FF', bg: '#16304A' },
  blackout: { ic: 'bolt', title: 'Blackout', fg: '#FF6B6B', bg: '#3D1A1A' },
  comp: { ic: 'inverter', title: 'Componente', fg: '#FFD23A', bg: '#3A3018' },
  roof: { ic: 'panel', title: 'Tetto', fg: '#FFD23A', bg: '#3A3018' },
  panel: { ic: 'flame', title: 'Quadro sistemato', fg: '#FF9F45', bg: '#3D2414' },
  leak: { ic: 'wind', title: 'Perdita tappata', fg: '#7FE3FF', bg: '#14323D' },
  stomp: { ic: 'plug', title: 'Spina staccata', fg: '#C9B6FF', bg: '#2A2346' },
  meter: { ic: 'gauge', title: 'Spreco misurato', fg: '#7FC4FF', bg: '#16304A' },
  wrong: { ic: 'x', title: 'Circuito sbagliato', fg: '#FF6B6B', bg: '#3D1A1A' },
  timeout: { ic: 'clock', title: 'Tempo scaduto', fg: '#FFCC00', bg: '#3A3018' },
  bite: { ic: 'plug', title: 'Morso!', fg: '#FF6B6B', bg: '#3D1A1A' },
  sun: { ic: 'sun', title: 'Progetto', fg: '#FFD23A', bg: '#3A3210' },
  yard: { ic: 'drop', title: 'Giù nel cortile', fg: '#FF6B6B', bg: '#3D1A1A' },
  oil: { ic: 'drop', title: 'Splash', fg: '#FF6B6B', bg: '#3D1A1A' },
  think: { ic: 'think', title: 'Mmm…', fg: '#D4DCF0', bg: '#2A2E40' },
  cold: { ic: 'snow', title: 'Quadro sano', fg: '#7FC4FF', bg: '#16304A' },
  battery: { ic: 'battery', title: 'Termocamera', fg: '#FFD23A', bg: '#3A3018' },
  boss: { ic: 'boss', title: 'Il Direttore', fg: '#FFD27A', bg: '#3A3018' },
  trophy: { ic: 'trophy', title: 'Tutto efficiente!', fg: '#FFD84A', bg: '#3A3018' },
  class: { ic: 'tag', title: 'Nuova classe', fg: '#34C759', bg: '#1F3D2A' },
  start: { ic: 'helmet', title: 'Turno iniziato', fg: '#7FC4FF', bg: '#16304A' },
};

let timer = 0, serious = false;
/** Con Marty i messaggi ironici diventano seri (dove c'è una versione seria). */
export function setSerious(v: boolean) { serious = v; }
export function toast(kind: ToastKind, msg: string, title?: string) {
  const k = KINDS[kind];
  if (serious && SERIOUS[kind]) msg = SERIOUS[kind]!;
  const ic = $('isIc');
  ic.innerHTML = icon(k.ic, 19);
  ic.style.color = k.fg; ic.style.background = k.bg;
  $('isTitle').textContent = title ?? k.title;
  $('isMsg').textContent = msg;
  $('island').classList.add('open');
  clearTimeout(timer);
  timer = window.setTimeout(() => $('island').classList.remove('open'), 2800);
}
export function closeIsland() { clearTimeout(timer); $('island').classList.remove('open'); }
