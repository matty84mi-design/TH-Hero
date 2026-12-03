import type { Game } from '../types';
import { CLASSES, classIndex, counts, totals, type Counts } from '../economy';
import { icon } from './icons';
import { $, euro, num } from '../util';
import { toast } from './island';
import { TXT } from './messages';

// HUD nelle bande laterali: si aggiorna il DOM solo quando un valore cambia.
const cache: Record<string, string> = {};
let lastCls = '';

function set(key: string, value: string, apply: () => void) {
  if (cache[key] === value) return;
  cache[key] = value; apply();
}

const COUNTERS: [string, keyof Counts][] = [['cB', 'b'], ['cP', 'p'], ['cL', 'l'], ['cM', 'm'], ['cR', 'r'], ['cS', 's']];

/** Prepara l'HUD per un livello: mostra solo i contatori che servono, icona giusta per le luci. */
export function resetHud(g: Game) {
  lastCls = ''; for (const k in cache) delete cache[k];
  const t = totals(g);
  for (const [id, k] of COUNTERS) $(id).style.display = t[k] ? '' : 'none';
  $('cD').style.display = g.dpi.length ? '' : 'none';
  $('cI').style.display = g.comps.length ? '' : 'none';
  const timed = !!g.level.timed;
  document.documentElement.classList.toggle('timed', timed);
  $('cC').style.display = timed ? '' : 'none'; $('cF').style.display = timed ? '' : 'none';
  if (timed) $('powMax').textContent = String(g.level.timed!.limit);
  const ic = $('cB').querySelector('i')!;
  ic.innerHTML = icon(g.level.theme === 'office' ? 'tube' : 'bulb', 16);
  $('cB').style.setProperty('--c', g.level.theme === 'office' ? '#E6FFB8' : '#FFD27A');
}

const DARK_TEXT = new Set(['E', 'D', 'C']);

export function updateHud(g: Game) {
  const [l, c] = CLASSES[classIndex(g.fixed, g.total)];
  if (l !== lastCls) {
    const el = $('cls'); el.textContent = l; el.style.background = c; el.style.color = DARK_TEXT.has(l) ? '#1A1A1A' : '#FFFFFF';
    if (lastCls && l !== 'G') toast('class', TXT.classUp(l));
    lastCls = l;
  }
  set('bill', euro(g.bill), () => ($('bill').textContent = cache.bill));
  const pct = Math.min(100, (g.bill / g.level.budget) * 100);
  set('bar', pct.toFixed(0), () => {
    const bar = $('budgetBar'); bar.style.width = pct + '%';
    bar.style.background = pct < 50 ? '#34C759' : pct < 80 ? '#FFCC00' : '#FF3B30';
  });
  set('budget', String(g.level.budget), () => ($('budgetTxt').textContent = 'budget ' + num(g.level.budget)));
  const k = counts(g), t = totals(g);
  for (const [id, key] of COUNTERS) {
    const v = k[key], tot = t[key];
    if (tot) set(id, v + '/' + tot, () => { const e = $(id); e.querySelector('span')!.textContent = cache[id]; e.classList.toggle('done', v === tot); });
  }
  const T = g.level.timed;
  if (T) {
    const left = Math.max(0, Math.ceil(T.duration - g.time));
    set('timer', String(left), () => { $('timer').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); $('timerBox').classList.toggle('low', left <= 20); });
    const kw = Math.round(g.power), st = g.blackout > 0 || kw > T.limit ? 'over' : kw > T.limit * 0.8 ? 'warn' : '';
    set('pow', kw + st, () => { $('powNow').textContent = String(kw); $('powBar').style.width = Math.min(100, (kw / T.limit) * 100) + '%'; const b = $('powBox'); b.classList.toggle('warn', st === 'warn'); b.classList.toggle('over', st === 'over'); });
    set('cC', g.charged + '/' + g.cars.length, () => { const e = $('cC'); e.querySelector('span')!.textContent = cache.cC; e.classList.toggle('done', g.charged >= T.goal); });
    set('cF', String(g.missed), () => ($('cF').querySelector('span')!.textContent = cache.cF));
  }
  if (g.comps.length) {
    const got = g.comps.filter((c) => c.got).length;
    set('cI', got + '/' + g.comps.length + (g.installed ? 'i' : ''), () => { const e = $('cI'); e.querySelector('span')!.textContent = got + '/' + g.comps.length; e.classList.toggle('done', g.installed); });
  }
  if (g.dpi.length) {
    const got = g.dpi.filter((d) => d.got).length;
    set('cD', got + '/' + g.dpi.length, () => {
      const e = $('cD'); e.querySelector('span')!.textContent = cache.cD; e.classList.toggle('done', got === g.dpi.length);
      e.querySelectorAll<HTMLElement>('.dpiIc i').forEach((ic) => ic.classList.toggle('got', !!g.gear?.[ic.dataset.k as keyof NonNullable<Game['gear']>]));
    });
  }
  set('therm', g.thermal ? '1' : '0', () => {
    $('therm').classList.toggle('show', g.thermal);
    document.querySelectorAll('.tb.therm').forEach((b) => b.classList.toggle('active', g.thermal));
  });
  set('batt', g.batt.toFixed(0), () => ($('batI').style.width = cache.batt + '%'));
}
