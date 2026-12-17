import './style.css';
import type { Game, Viewport } from './types';
import { LEVELS, createGame } from './level';
import { bindInput } from './input';
import { initAudio, sfx, silenceHiss, toggleMute } from './audio';
import { followCamera, menuCamera, update } from './game';
import { draw, type Surface } from './render/draw';
import { updateHud, resetHud } from './ui/hud';
import { hideModals, renderMenu, showLose, showModal, showWin } from './ui/modals';
import { bindQuiz, hideQuiz } from './ui/quiz';
import { bindRoof, hideRoof } from './ui/roof';
import { bindSolar, hideSolar } from './ui/solar';
import { bindFinale, hideFinale, showFinale } from './ui/finale';
import { initCover } from './ui/cover';
import { bindPick, hidePick, pickOpen, renderWho, showPick } from './ui/pick';
import { bindHelp, hideHelp, showHelp } from './ui/help';
import { callHelp, canCallHelp } from './entities/help';
import { preload } from './render/portraits';
import { setSerious } from './ui/island';
import { cellYields, confirmSolar, faldaOf, replaySun, tapCell } from './entities/solar';
import { startIR, tapPanel } from './entities/roof';
import { bindWiring, hideWiring } from './ui/wiring';
import { selectCable, selectTerminal, toggleIso } from './entities/wiring';
import { confirmCircuit, moveSelection, selectCircuit } from './entities/meter';
import { getChar, getUnlocked, setTutorialDone, tutorialDone } from './storage';
import { endTutorial, startTutorial } from './entities/tutorial';
import { bindCoach, hideCoach } from './ui/coach';
import { hydrateIcons, icon } from './ui/icons';
import { toast } from './ui/island';
import { TXT } from './ui/messages';
import { $, isTouch } from './util';
import { CHARACTERS, charById } from './characters';

/** Quante unità di mondo devono stare almeno sullo schermo (zoom circa 2x rispetto al prototipo 480×270). */
const MIN_VIEW_H = 120, MIN_VIEW_W = 200;
/** Velocità del gioco rispetto al prototipo (0,9 = 10% più lento). Rallenta tutto in modo uniforme: movimento, nemici, bolletta. */
const GAME_SPEED = 0.9;

/** Livello scelto nel menu (indice in LEVELS): parte dall'ultimo sbloccato. */
let cur = Math.min(getUnlocked(), LEVELS.length) - 1;
let g: Game = createGame(LEVELS[cur], getChar()); g.state = 'menu';

const cv = $<HTMLCanvasElement>('game');
const surface: Surface = (() => {
  const ctx = cv.getContext('2d')!;
  const lc = document.createElement('canvas');
  return { ctx, lc, lctx: lc.getContext('2d')! };
})();
const vp: Viewport = { cssW: 1, cssH: 1, dpr: 1, scale: 1, viewW: 1, viewH: 1 };

function resize() {
  const r = $('stage').getBoundingClientRect();
  vp.cssW = Math.max(1, r.width); vp.cssH = Math.max(1, r.height);
  vp.dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(vp.cssW * vp.dpr); cv.height = Math.round(vp.cssH * vp.dpr);
  surface.lc.width = Math.ceil(cv.width / 2); surface.lc.height = Math.ceil(cv.height / 2);
  vp.scale = Math.min(vp.cssH / MIN_VIEW_H, vp.cssW / MIN_VIEW_W);
  vp.viewW = vp.cssW / vp.scale; vp.viewH = vp.cssH / vp.scale;
  const portrait = innerHeight > innerWidth * 1.1;
  $('rot').style.display = isTouch() && portrait ? 'flex' : 'none';
}

function chooseLevel(i: number) {
  cur = i; g = createGame(LEVELS[cur], getChar()); g.state = 'menu';
  renderMenu(LEVELS, cur, chooseLevel); renderWho(); resetHud(g); updateHud(g);
}
function toMenu() {
  hideQuiz(); hideRoof(); hideSolar(); hideWiring(); hideCoach(); hideModals(); hideFinale(); hideHelp(); hidePick(); silenceHiss();
  chooseLevel(cur); showModal('menu');
}
function start(i = cur) {
  initAudio();
  cur = Math.min(i, LEVELS.length - 1);
  g = createGame(LEVELS[cur], getChar());
  setSerious(g.char === 'marty'); // Marty odia le battute: messaggi seri
  const cry = g.char ? charById(g.char).cry : undefined;
  hideQuiz(); hideRoof(); hideSolar(); hideWiring(); hideCoach(); hideHelp(); resetHud(g); updateHud(g); hideModals();
  followCamera(g, 0, vp, true);
  if (cur === 0 && !tutorialDone()) { startTutorial(g); return; }
  // frase di battaglia sopra la testa: il messaggio d'inizio livello resta quello solito
  if (cry) g.floats.push({ x: g.p.x + 6, y: g.p.y - 14, txt: cry, c: '#FFD23A', t: 2.2 });
  toast('start', g.level.theme === 'office' ? TXT.startOffice : g.level.theme === 'warehouse' ? (g.comps.length ? TXT.startInverter : TXT.startWarehouse) : g.level.meters.some((m) => m.pitch) ? TXT.startPitch : g.level.storage ? TXT.startStorage : g.level.timed ? TXT.startGarage : g.level.theme === 'rooftops' ? TXT.startRooftops : TXT.start);
}
function win() { g.state = 'win'; sfx.win(); silenceHiss(); showWin(g, cur + 1 < LEVELS.length); }
function lose() { g.state = 'lose'; sfx.lose(); silenceHiss(); showLose(g); }
function togglePause() {
  if (g.state === 'play') { g.state = 'pause'; showModal('pause'); silenceHiss(); }
  else if (g.state === 'pause') { g.state = 'play'; $('pause').classList.remove('show'); }
}
function mute() {
  const m = toggleMute();
  $('muteBtn').innerHTML = icon(m ? 'mute' : 'sound', 18) + `<span>Audio: ${m ? 'no' : 'sì'}</span>`;
  $('menuMute').innerHTML = icon(m ? 'mute' : 'sound', 20);
  $('menuMute').setAttribute('aria-label', m ? 'Audio spento' : 'Audio attivo');
}

// --- avvio ---
document.documentElement.classList.add(isTouch() ? 'touch' : 'desk');
hydrateIcons();

$('startBtn').onclick = () => start(); $('againBtn').onclick = () => start(); $('restartBtn').onclick = () => start();
$('nextBtn').onclick = () => { if (cur + 1 < LEVELS.length) start(cur + 1); else { hideModals(); showFinale(); } };
$('endMenuBtn').onclick = toMenu; $('pauseMenuBtn').onclick = toMenu;
bindWiring({ iso: () => { if (g.state === 'play') toggleIso(g); }, cable: (i) => { if (g.state === 'play') selectCable(g, i); }, term: (i) => { if (g.state === 'play') selectTerminal(g, i); } });
bindCoach(() => endTutorial(g));
$('tutAgain').onclick = () => { setTutorialDone(false); start(0); };
bindRoof({ tap: (i) => { if (g.state === 'play') tapPanel(g, i); }, ir: () => { if (g.state === 'play') startIR(g); } });
bindFinale(() => toMenu());
bindSolar({ tap: (i) => { if (g.state === 'play') tapCell(g, i); }, sun: () => { if (g.state === 'play') replaySun(g); }, ok: () => { if (g.state === 'play') confirmSolar(g); } });
bindQuiz({
  select: (i) => selectCircuit(g, i),
  move: (d) => moveSelection(g, d),
  confirm: () => confirmCircuit(g),
  isOpen: () => !!g.quiz && g.state === 'play',
});
$('resumeBtn').onclick = togglePause; $('pauseBtn').onclick = togglePause;
$('muteBtn').onclick = mute; $('menuMute').onclick = mute;
bindInput({ pause: togglePause, mute, firstTouch: initAudio });

// copertina: il primo tocco attiva anche l'audio e porta il focus sul tasto per iniziare
initCover(() => { initAudio(); if (!getChar()) showPick(); else $('startBtn').focus(); });
bindPick(() => { chooseLevel(cur); $('startBtn').focus(); });
const openHelp = () => {
  if (g.state !== 'play') return;
  if (!canCallHelp(g)) { if (g.helpUsed) toast('boss', TXT.helpUsed, 'Chiama un collega'); return; }
  g.helpOpen = true; showHelp(g);
};
bindHelp({ pick: (id) => { callHelp(g, id); hideHelp(); }, close: () => { g.helpOpen = false; hideHelp(); } });
$('helpBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); openHelp(); });
addEventListener('keydown', (e) => { if (e.code === 'KeyC' && !e.repeat && !pickOpen()) openHelp(); });
CHARACTERS.forEach((c) => preload(c.id));

new ResizeObserver(resize).observe($('stage'));
addEventListener('resize', resize);
resize();
chooseLevel(cur);

let last = performance.now();
function loop(t: number) {
  const dt = Math.min(0.033, (t - last) / 1000); last = t;
  if (g.state === 'play') { update(g, dt * GAME_SPEED, vp, { win, lose }); updateHud(g); }
  else if (g.state === 'menu') menuCamera(g, dt, vp);
  draw(surface, g, vp, g.state === 'play' || g.state === 'pause');
  requestAnimationFrame(loop);
}
const fonts = document.fonts?.load ? Promise.all([document.fonts.load('600 12px Fredoka'), document.fonts.load('600 12px Inter')]) : Promise.resolve();
fonts.catch(() => {}).finally(() => requestAnimationFrame(loop));

// App installabile: il service worker rende il gioco giocabile anche offline (solo nella versione pubblicata, non in quella "single").
if (import.meta.env.MODE !== 'single' && 'serviceWorker' in navigator) {
  try { navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch { /* ambiente senza service worker */ }
}

// Aggancio per i test automatici (sola lettura dello stato).
(window as unknown as { __wattHero: unknown }).__wattHero = { get game() { return g; }, vp, start, chooseLevel, yields: cellYields, falda: faldaOf };
