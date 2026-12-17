import type { Game, LevelData } from '../types';
import { catNames, counts, starsFor, totals, type Counts } from '../economy';
import { getBest, levelOpen, setBest, tutorialDone as getTutorialDone, unlock } from '../storage';
import { $, euro, fmtTime, num } from '../util';
import { icon } from './icons';
import { charById } from '../characters';
import { dayWithout } from '../entities/storage';

export const MODALS = ['menu', 'pause', 'end'] as const;
export function hideModals() { MODALS.forEach((m) => $(m).classList.remove('show')); }
export function showModal(id: (typeof MODALS)[number]) { $(id).classList.add('show'); }

const starsHtml = (n: number) =>
  [0, 1, 2].map((i) => `<span class="star ${i < n ? 'on' : ''}">${icon('star', 30, 1.8)}</span>`).join('');

export function showBest(level: number) {
  const b = getBest(level);
  const s = b ? `Record su questo dispositivo: ${euro(b.bill)} · ${fmtTime(b.time)} · ${b.stars} ${b.stars === 1 ? 'stella' : 'stelle'} su 3` : '';
  $('bestTxt').textContent = s; $('bestTxt2').textContent = s;
}

/** Schede missione del menu, costruite dai dati del livello. */
function missions(L: LevelData) {
  const office = L.theme === 'office';
  const hot = L.panels.filter((p) => p.hot).length, decoys = L.panels.length - hot;
  const tiles: [string, string, string, string, string][] = [];
  if (L.storage) {
    const S = L.storage;
    tiles.push(['clock', '#FFD23A', '#3A3018', `Una giornata in ${S.duration / 60} minuti`, 'Il prezzo cambia ora per ora: basso di notte e a mezzogiorno, alto la sera.']);
    tiles.push(['battery', '#7FE3A0', '#163A26', `Accumulo da ${S.capacity} kWh`, 'Leva CARICA a sinistra, leva SCARICA a destra. Ci devi andare di corsa.']);
    tiles.push(['bolt', '#FFB340', '#3D2414', `Contratto da ${S.limit} kW`, `Alle 8 e alle 18 lo stabilimento fa il picco: se lo superi, +${S.tripCost} €.`]);
  }
  if (L.timed) {
    const fast = (L.spots ?? []).filter((s) => s.kw > 11).length;
    tiles.push(['car', '#7FC4FF', '#16304A', `${L.cars?.length ?? 0} auto in ${L.timed.duration / 60} minuti`, `Almeno ${L.timed.goal} devono partire all'${L.timed.target}%. Tocca la spina per attaccare e staccare.`]);
    tiles.push(['bolt', '#FFB340', '#3D2414', `Contatore da ${L.timed.limit} kW`, `Colonnine da 11 kW${fast ? ` e ${fast} veloci da 22` : ''}. Se superi il limite: buio e +${L.timed.blackoutCost} €.`]);
    tiles.push(['timer', '#FF6B6B', '#3D1A1A', 'Partenze', `Un'auto che parte scarica costa +${L.timed.missCost} € e una recensione cattiva.`]);
  }
  if (L.components?.length) tiles.push(['inverter', '#FFD23A', '#3A3018', 'Impianto inverter', `Trova ${L.components.length} componenti e collegali: torna la corrente e si aprono i DPI.`]);
  else if (L.dpi?.length) tiles.push(['helmet', '#7FE3A0', '#163A26', `${L.dpi.length} DPI`, 'Raccoglili al piano terra: senza non si sale.']);
  if (L.reels || L.boxes) tiles.push(['up', '#FF9F45', '#3D2414', 'Rampe e ostacoli', 'Salta le bobine e guarda le ombre dei pacchi. Colpo = +300 €.']);
  if (L.roof) tiles.push(['panel', '#FFD23A', '#3A3018', `Tetto: ${L.roof.rounds.length} manche`, `La termocamera si accende da sola per ${L.roof.memorize} secondi, poi tocca i guasti.`]);
  if (L.bulbs.length) tiles.push(office ? ['tube', '#E6FFB8', '#2A3318', `${L.bulbs.length} tubi al neon`, 'Ronzano e sprecano: mettici i pannelli LED.']
    : ['bulb', '#FFD27A', '#3A3018', `${L.bulbs.length} lampadine`, 'Cambiale con le LED.']);
  if (hot) tiles.push(['flame', '#FF9F45', '#3D2414', `${hot} quadri caldi`, `Li smaschera solo la termocamera.${decoys ? ` ${decoys === 1 ? 'Uno è sano' : `${decoys} sono sani`}: non smontarli.` : ''}`]);
  if (L.leaks.length) tiles.push(['wind', '#7FE3FF', '#14323D', `${L.leaks.length} perdite d'aria`, 'Segui il sibilo e tappale.']);
  if (L.meters.some((m) => m.pitch)) tiles.push(['boss', '#FFD27A', '#3A3018', `${L.meters.length} clienti`, `Ascolta l'obiezione e proponi la soluzione giusta. Pazienza: ${L.meters[0].limit ?? 20} secondi.`]);
  else if (L.meters.length) tiles.push(['gauge', '#7FC4FF', '#16304A', `${L.meters.length} misuratori`, 'Leggi il quadro e stacca il circuito che spreca. Hai 10 secondi.']);
  if (L.enemies.length) tiles.push(['plug', '#D4DCF0', '#2A2E40', 'Spine vampire', 'Succhiano corrente. Saltagli sopra: se ti mordono, +300 €.']);
  $('mis').style.setProperty('--cols', String(Math.min(4, tiles.length)));
  $('mis').innerHTML = tiles.slice(0, 4).map(([ic, c, b, t, s]) => `<div><i style="--c:${c};--b:${b}">${icon(ic, 17)}</i><b>${t}</b><span>${s}</span></div>`).join('');
}

/** Riempie il menu per il livello scelto e i bottoni dei livelli. */
export function renderMenu(levels: LevelData[], current: number, choose: (i: number) => void) {
  const L = levels[current];
  $('lvlName').textContent = `Livello ${L.id} · ${L.name}`;
  $('lvlMotto').textContent = L.motto;
  $('lvlBudget').textContent = num(L.budget) + ' €';
  $('lvlCount').textContent = `LIVELLO ${L.id} DI ${levels.length}`;
  missions(L);
  $('levels').innerHTML = levels.map((l, i) => {
    const locked = !levelOpen(l.id);
    return `<button type="button" class="lvl${i === current ? ' on' : ''}" data-i="${i}" ${locked ? 'disabled' : ''} aria-pressed="${i === current}">${locked ? icon('lock', 14) : ''}<span><span class="lw">Livello </span>${l.id}</span></button>`;
  }).join('');
  $('levels').querySelectorAll<HTMLButtonElement>('button[data-i]').forEach((b) => (b.onclick = () => choose(Number(b.dataset.i))));
  showBest(L.id);
  $('tutAgain').style.display = current === 0 && getTutorialDone() ? '' : 'none';
}

function stats(g: Game) {
  if (g.level.storage && g.bat) return `<div><b>${euro(g.bill)}</b><span>bolletta della giornata</span></div><div><b>${euro(dayWithout(g.level).bill)}</b><span>senza batteria</span></div><div><b>${g.bat.trips}</b><span>scatti del contatore</span></div>`;
  if (g.level.timed) return `<div><b>${g.charged}/${g.cars.length}</b><span>auto cariche</span></div><div><b>${euro(g.bill)}</b><span>bolletta finale</span></div><div><b>${g.missed}</b><span>partite scariche</span></div>`;
  return `<div><b>${euro(g.bill)}</b><span>bolletta finale</span></div><div><b>${fmtTime(g.time)}</b><span>tempo</span></div>${g.enemies.length ? `<div><b>${g.stomps}/${g.enemies.length}</b><span>spine staccate</span></div>` : `<div><b>${g.hits}</b><span>colpi presi</span></div>`}`;
}

export function showWin(g: Game, hasNext: boolean) {
  const L = g.level, bill = Math.floor(g.bill), stars = starsFor(bill, L, g.charged);
  unlock(L.id + 1);
  $('endT').textContent = 'CLASSE A!';
  const ch = g.char ? charById(g.char) : null;
  $('endS').textContent = ch ? `${ch.name}: «${ch.win}»` : 'Il Direttore ti stringe la mano. Il CFO, per la prima volta, sorride.';
  $('endStars').innerHTML = starsHtml(stars);
  $('endStats').innerHTML = stats(g);
  $('endP').innerHTML = `Hai risparmiato <b>${euro(L.budget - bill)}</b> sul budget. ${stars < 3 ? (L.timed ? `Per le 3 stelle tutte le ${g.cars.length} auto devono partire cariche.` : `Per le 3 stelle chiudi sotto i ${num(L.stars.three)} €: ripara prima, salta meglio.`) : 'Efficienza da manuale.'}<br>${hasNext ? `<b>Prossimo livello:</b> ${L.next}` : `<b>${L.next}</b>`}`;
  // record: prima contano le stelle, a parità di stelle la bolletta più bassa
  const b = getBest(L.id);
  if (!b || stars > b.stars || (stars === b.stars && bill < b.bill)) setBest(L.id, { bill, time: Math.floor(g.time), stars, stomps: g.stomps, enemies: g.enemies.length, charged: g.charged, cars: g.cars.length, char: g.char ?? undefined });
  showBest(L.id);
  if (L.storage && g.bat) $('endP').innerHTML += dayChart(g);
  // ultimo livello: prima il riepilogo della partita, poi il tasto porta alla premiazione
  $('nextBtn').textContent = hasNext ? 'Livello successivo' : 'Alla premiazione';
  $('nextBtn').style.display = '';
  showModal('end');
}

/** Grafico di fine giornata: carico senza batteria, potenza dalla rete, prezzo, limite, e quando la batteria ha caricato o scaricato. */
export function dayChart(g: Game) {
  const S = g.level.storage!, H = g.bat!.hourly, W = 300, Ht = 90, mx = Math.max(...S.load, S.limit) * 1.08, pm = Math.max(...S.prices);
  const x = (i: number) => (i / 23) * W, y = (v: number) => Ht - (v / mx) * Ht;
  const line = (vals: number[], f: (v: number) => number) => vals.map((v, i) => `${x(i).toFixed(1)},${f(v).toFixed(1)}`).join(' ');
  const grid = S.load.map((l, i) => H[i]?.grid ?? l);
  const bars = S.load.map((_, i) => `<rect x="${(x(i) - 5).toFixed(1)}" y="${Ht + 6}" width="10" height="6" rx="1.5" fill="${H[i]?.mode === 'charge' ? '#34C759' : H[i]?.mode === 'discharge' ? '#FF9F0A' : '#2A3248'}"/>`).join('');
  return `<svg class="dayChart" viewBox="-6 -4 ${W + 12} ${Ht + 36}" role="img" aria-label="Grafico della giornata: carico senza batteria, potenza dalla rete, prezzo e limite del contratto">
    <rect x="-6" y="-4" width="${W + 12}" height="${Ht + 36}" rx="8" fill="#151B2C"/>
    <line x1="0" x2="${W}" y1="${y(S.limit)}" y2="${y(S.limit)}" stroke="#FF453A" stroke-dasharray="4 3" stroke-width="1"/>
    <polyline points="${line(S.prices, (p) => Ht - (p / pm) * Ht * 0.85)}" fill="none" stroke="#FF9F0A" stroke-width="1.2" opacity=".7"/>
    <polyline points="${line(S.load, y)}" fill="none" stroke="#9AA6BF" stroke-width="1.2" stroke-dasharray="3 2"/>
    <polyline points="${line(grid, y)}" fill="none" stroke="#7FC4FF" stroke-width="2"/>${bars}
    <text x="0" y="${Ht + 21}" font-size="7" fill="#9AA6BF">0:00</text><text x="${W}" y="${Ht + 21}" font-size="7" fill="#9AA6BF" text-anchor="end">24:00</text>
    <text x="${W / 2}" y="${Ht + 30}" font-size="7" fill="#9AA6BF" text-anchor="middle">blu: dalla rete · grigio: senza batteria · arancio: prezzo · verde/arancio: carica/scarica</text></svg>`;
}

export function showLose(g: Game) {
  const k = counts(g), t = totals(g), names = catNames(g);
  const parts = (Object.keys(t) as (keyof Counts)[]).filter((c) => t[c]).map((c) => `${names[c][1]} ${k[c]}/${t[c]}`).join(' · ');
  $('endT').textContent = 'LICENZIATO';
  $('endS').textContent = `La bolletta ha superato i ${num(g.level.budget)} €. Il CFO ti aspetta alla macchinetta del caffè.`;
  $('endStars').innerHTML = `<span class="star lose">${icon('drop', 30, 1.8)}</span>`;
  $('endStats').innerHTML = stats(g);
  if (g.level.timed) {
    $('endS').textContent = `Solo ${g.charged} auto su ${g.cars.length} sono partite cariche: ne servivano ${g.level.timed.goal}. Il direttore dell'hotel legge le recensioni ad alta voce.`;
    $('endP').innerHTML = 'Carica prima chi parte prima, stacca le auto già all\'80% per liberare potenza e non superare il contatore.';
    $('nextBtn').style.display = 'none'; showBest(g.level.id); showModal('end'); return;
  }
  if (g.level.storage) {
    $('endP').innerHTML = 'Lo stabilimento ha speso troppo. Carica quando il prezzo è verde (notte, mezzogiorno) e scarica prima dei picchi delle 8 e delle 18.' + (g.bat ? dayChart(g) : '');
    $('nextBtn').style.display = 'none'; showBest(g.level.id); showModal('end'); return;
  }
  $('endP').innerHTML = `Hai sistemato ${g.fixed} sprechi su ${g.total} (${parts}). Ogni spreco che resta aperto fa correre il contatore: parti da quelli vicini e usa la termocamera solo davanti ai quadri.`;
  $('nextBtn').style.display = 'none';
  showBest(g.level.id); showModal('end');
}
