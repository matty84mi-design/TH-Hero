// Giocatore simulato: gioca una partita usando solo i tasti (inp/edge), come una persona.
// Sbaglia in modo umano secondo la bravura: salti imprecisi, pause, scelte poco furbe, errori nei mini-giochi.
import '../fakeDom';
import type { GameState, LevelData, Viewport } from '../../types';
import { createGame } from '../../level';
import { update } from '../../game';
import { inp, edge, clearHeld } from '../../input';
import { starsFor } from '../../economy';
import { confirmCircuit, selectCircuit } from '../../entities/meter';
import { selectCable, selectTerminal, toggleIso, CABLES } from '../../entities/wiring';
import { tapPanel } from '../../entities/roof';
import { cellYields, confirmSolar, faldaOf, replaySun, tapCell } from '../../entities/solar';
import { reelPos } from '../../entities/warehouse';
import { moverBox, ventBox, ventState } from '../../entities/hazards';
import { DT, Nav, controlsAt, actionDone, nodeKey, type Action, type Edge, type Target } from './nav';

export interface Skill {
  name: 'principiante' | 'medio' | 'esperto';
  /** probabilità di sbagliare una rincorsa o la durata di un salto */
  noise: number;
  /** pausa tra un'azione e l'altra, in fotogrammi */
  react: [number, number];
  /** probabilità di schivare un nemico/bobina che arriva */
  dodge: number;
  /** probabilità di non andare allo spreco più vicino */
  wander: number;
  /** secondi per decidere dove andare dopo ogni obiettivo raggiunto */
  think: [number, number];
  /** probabilità di controllare i quadri sani e di dimenticare la termocamera */
  decoy: number; forgetThermal: number;
  quiz: { right: number; read: [number, number] };
  wire: { forgetIso: number; wrong: number; step: [number, number] };
  roof: { recall: (n: number) => number; tap: [number, number] };
  /** progetto con il sole: errore nel ricordare la resa di ogni casella (0-1), secondi per posare un pannello */
  solar: { blur: number; tap: [number, number] };
  garage: 'ingenuo' | 'attento' | 'furbo';
}

export const SKILLS: Skill[] = [
  { name: 'principiante', noise: 0.3, react: [10, 24], dodge: 0.25, wander: 0.35, think: [1, 2.5], decoy: 0.6, forgetThermal: 0.35,
    quiz: { right: 0.6, read: [4, 8] }, wire: { forgetIso: 0.5, wrong: 0.25, step: [0.9, 1.6] },
    roof: { recall: (n) => Math.max(0.35, 0.92 - 0.11 * (n - 3)), tap: [0.6, 1.0] }, solar: { blur: 0.35, tap: [0.7, 1.3] }, garage: 'ingenuo' },
  { name: 'medio', noise: 0.12, react: [5, 12], dodge: 0.6, wander: 0.12, think: [0.4, 1], decoy: 0.25, forgetThermal: 0.1,
    quiz: { right: 0.82, read: [2.5, 5] }, wire: { forgetIso: 0.2, wrong: 0.1, step: [0.6, 1.1] },
    roof: { recall: (n) => Math.max(0.55, 0.96 - 0.08 * (n - 3)), tap: [0.4, 0.7] }, solar: { blur: 0.18, tap: [0.45, 0.8] }, garage: 'attento' },
  { name: 'esperto', noise: 0.03, react: [1, 4], dodge: 0.9, wander: 0, think: [0.1, 0.3], decoy: 0, forgetThermal: 0,
    quiz: { right: 0.96, read: [1.2, 2.5] }, wire: { forgetIso: 0.02, wrong: 0.03, step: [0.35, 0.6] },
    roof: { recall: (n) => Math.max(0.75, 0.99 - 0.04 * (n - 3)), tap: [0.25, 0.45] }, solar: { blur: 0.07, tap: [0.25, 0.45] }, garage: 'furbo' },
];

export interface GameResult {
  level: number; skill: string; seed: number;
  result: 'win' | 'lose' | 'stuck' | 'timeout';
  time: number; bill: number; stars: number; fixed: number; total: number;
  events: Record<string, number>;
  stuck: { what: string; x: number; y: number }[];
  /** momento (s) in cui è stato risolto ogni spreco, nell'ordine */
  fixes: number[];
  garage?: { charged: number; missed: number; blackouts: number };
}

/** Generatore pseudo-casuale con seme: partite ripetibili. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

type Goal = { t: number; act: 'act' | 'thermal' | 'none'; label: string; onFail?: () => void };

const navCache = new Map<string, Nav>();

export function playGame(L: LevelData, skill: Skill, seed: number, capSeconds = 420, char: string | null = null): GameResult {
  const R = rng(seed);
  const realRandom = Math.random;
  Math.random = R; // anche il gioco (guasti del tetto, morsetti, messaggi) usa lo stesso seme
  try { return run(L, skill, seed, R, capSeconds, char); } finally { Math.random = realRandom; }
}

function run(L: LevelData, skill: Skill, seed: number, R: () => number, cap: number, char: string | null): GameResult {
  const g = createGame(L, char); g.state = 'play';
  const vp: Viewport = { cssW: 600, cssH: 390, dpr: 1, scale: 3, viewW: 200, viewH: 130 };
  const on = { win: () => { g.state = 'win'; }, lose: () => { g.state = 'lose'; } };
  clearHeld();
  const between = (a: number, b: number) => a + R() * (b - a);
  const events: Record<string, number> = {};
  const log = (globalThis as unknown as { __domLog: string[] }).__domLog = [];
  const stuck: GameResult['stuck'] = [];
  const fixes: number[] = [];

  // --- bersagli: indice nel vettore `targets`, con cosa fare quando li raggiungi ---
  const targets: Target[] = [];
  const add = (t: Target) => targets.push(t) - 1;
  const T = {
    bulbs: g.bulbs.map((b) => add({ kind: 'reach', x: b.x, y: b.y, dx: 22, dy: 42 })),
    panels: g.panels.map((q) => add({ kind: 'reach', x: q.x + 12, y: q.y + 12, dx: 22, dy: 30 })),
    leaks: g.leaks.map((l) => add({ kind: 'reach', x: l.x, y: l.y, dx: 20, dy: 30 })),
    meters: g.meters.map((m) => add({ kind: 'reach', x: m.x + 12, y: m.y + 12, dx: 22, dy: 30 })),
    sites: g.sites.map((o) => add({ kind: 'reach', x: o.x, y: o.y + 8, dx: 22, dy: 30 })),
    comps: g.comps.map((c) => add({ kind: 'box', box: { x: c.x - 6, y: c.y - 7, w: 12, h: 14 } })),
    install: L.install ? add({ kind: 'reach', x: L.install.x + 15, y: L.install.y + 18, dx: 22, dy: 30 }) : -1,
    door: L.timed || L.storage ? -1 : add({ kind: 'box', box: L.door }),
    levers: L.storage ? [add({ kind: 'reach', x: L.storage.charge.x, y: L.storage.charge.y + 10, dx: 22, dy: 30 }), add({ kind: 'reach', x: L.storage.discharge.x, y: L.storage.discharge.y + 10, dx: 22, dy: 30 })] : [],
    spots: g.spots.map((s) => add({ kind: 'reach', x: s.x, y: s.y - 10, dx: 26, dy: 22 })),
  };
  const navFor = (locked: boolean) => {
    const key = L.id + ':' + locked;
    let n = navCache.get(key);
    if (!n) {
      const ramps = g.ramps.map((r) => ({ ...r, locked: locked && !!r.gate }));
      const solids = g.solids.map((s) => ({ ...s, off: locked && !!s.gate }));
      n = new Nav(solids, ramps, L.width, L.viewHeight + 30, targets);
      navCache.set(key, n);
    }
    return n;
  };
  // scoperta del livello: un bersaglio è "noto" dopo che è passato sullo schermo (±100 unità in orizzontale, ±80 in verticale)
  const known = new Set<number>(), center = (t: Target) => (t.kind === 'box' ? { x: t.box.x + t.box.w / 2, y: t.box.y + t.box.h / 2 } : { x: t.x, y: t.y });
  const look = () => targets.forEach((t, i) => { const c = center(t); if (Math.abs(c.x - g.p.x) < 100 && Math.abs(c.y - g.p.y) < 80) known.add(i); });
  if (L.timed || L.storage) targets.forEach((_, i) => known.add(i)); // il parcheggio si vede tutto e le auto sono annunciate
  let thinking = 0;
  const decoys = new Set(g.panels.map((q, i) => (!q.hot && R() < skill.decoy ? i : -1)).filter((i) => i >= 0));
  const visitedDecoy = new Set<number>();

  // --- stato del bot ---
  let wait = 20; // fotogrammi di attesa prima di agire
  let path: Edge[] = [], ei = 0, f = 0, leftGround = false, cur: Action | null = null;
  let goal: Goal | null = null, atFrame = -1;
  let pending: { at: number; key: 'act' | 'thermal'; off?: boolean }[] = [];
  let lastQuiz: unknown = null, lastWire: unknown = null;
  let frame = 0, fails = 0;
  const failsFor = new Map<number, number>();
  const dodgeCd = new Map<string, number>();
  let mini = 0; // timer dei mini-giochi (secondi)
  let roofMemory: number[] | null = null, roofRound = -1, roofTried = new Set<number>();
  let wireStep = 0;
  let solarPlan: number[] | null = null, solarBlur = 0, lastSolar: unknown = null, solarTries = 0;
  let lastFixed = 0, lastHits = 0, blackouts = 0, wasBlack = false;

  const press = (k: 'act' | 'thermal' | 'jump') => { edge[k] = 1; };
  const standing = () => g.p.onGround && Math.abs(g.p.vx) < 1;

  const noisy = (a: Action): Action => {
    if (R() >= skill.noise) return a;
    const j = (v: number, d: number) => Math.max(0, Math.round(v + (R() * 2 - 1) * d));
    return { ...a, run: a.dir ? j(a.run, 6) : a.run, hold: a.hold ? Math.max(2, j(a.hold, 7)) : 0 };
  };

  function candidates(): Goal[] {
    const out: Goal[] = [];
    g.bulbs.forEach((b, i) => { if (!b.led) out.push({ t: T.bulbs[i], act: 'act', label: 'lampadina' }); });
    g.panels.forEach((q, i) => {
      if (q.hot && !q.fixed) out.push({ t: T.panels[i], act: R() < skill.forgetThermal ? 'act' : 'thermal', label: 'quadro' });
      if (!q.hot && decoys.has(i) && !visitedDecoy.has(i)) out.push({ t: T.panels[i], act: 'act', label: 'quadro sano', onFail: () => visitedDecoy.add(i) });
    });
    g.leaks.forEach((l, i) => { if (!l.fixed) out.push({ t: T.leaks[i], act: 'act', label: 'perdita' }); });
    g.meters.forEach((m, i) => { if (!m.fixed) out.push({ t: T.meters[i], act: 'act', label: 'misuratore' }); });
    g.sites.forEach((o, i) => { if (!o.done) out.push({ t: T.sites[i], act: 'act', label: 'progetto' }); });
    if (L.components?.length) {
      g.comps.forEach((c, i) => { if (!c.got) out.push({ t: T.comps[i], act: 'none', label: 'componente' }); });
      if (!out.length && !g.installed) out.push({ t: T.install, act: 'act', label: 'quadro inverter' });
    }
    if (L.storage) return storageGoals();
    if (L.timed) return garageGoals();
    if (!out.length && T.door >= 0) out.push({ t: T.door, act: 'none', label: L.roof ? 'tetto' : 'porta' });
    return out;
  }

  /** Livello 6: quale leva tirare, secondo la bravura (l'esperto anticipa i picchi, il principiante reagisce tardi). */
  function storageGoals(): Goal[] {
    const S = L.storage!, b = g.bat!, h = (g.time / S.duration) * 24;
    const lead = skill.name === 'esperto' ? 1.8 : skill.name === 'medio' ? 1.0 : 0.2; // ore di anticipo (negativo = ritardo)
    const hh = h + lead;
    let want: 'charge' | 'discharge' | 'idle' = 'idle';
    if (hh < 5.5 || (hh >= 10.6 && hh < 14.8)) want = 'charge';
    if ((hh >= 7.4 && hh < 9.7) || (hh >= 16.5 && hh < 20.5)) want = 'discharge';
    if (skill.name === 'principiante' && hh >= 7 && hh < 12) want = 'idle'; // il picco del mattino non lo vede
    if (want === 'charge' && b.soc > S.capacity * 0.97) want = 'idle';
    if (want === 'discharge' && b.soc < 5) want = 'idle';
    if (want === 'idle' || b.mode === want) return [];
    return [{ t: T.levers[want === 'charge' ? 0 : 1], act: 'act', label: want === 'charge' ? 'leva carica' : 'leva scarica' }];
  }

  /** Livello 4: cosa fare con le auto, secondo la strategia. */
  function garageGoals(): Goal[] {
    const TT = L.timed!, parked = g.spots.map((s, i) => ({ s, i, c: s.car >= 0 && g.cars[s.car].state === 'park' ? g.cars[s.car] : null })).filter((x) => x.c);
    const power = g.spots.reduce((a, s) => a + (s.plugged && s.car >= 0 && g.cars[s.car].battery < 100 ? s.kw : 0), 0);
    const goalAt = (i: number, label: string): Goal => ({ t: T.spots[i], act: 'act', label });
    const full = parked.filter((x) => x.s.plugged && x.c!.battery >= TT.target);
    const todo = parked.filter((x) => !x.s.plugged && x.c!.battery < TT.target);
    if (skill.garage === 'ingenuo') {
      const done = parked.filter((x) => x.s.plugged && x.c!.battery >= 100);
      if (done.length && R() < 0.5) return [goalAt(done[0].i, 'stacca')];
      todo.sort((a, b) => b.c!.data.t - a.c!.data.t); // l'ultima arrivata, quella che ha visto
      return todo.length ? [goalAt(todo[0].i, 'attacca')] : [];
    }
    if (skill.garage === 'attento') {
      todo.sort((a, b) => a.c!.data.t - b.c!.data.t);
      if (g.blackout > 0 || (todo.length && power + todo[0].s.kw > TT.limit)) {
        const plugged = parked.filter((x) => x.s.plugged).sort((a, b) => b.c!.battery - a.c!.battery);
        return plugged.length ? [goalAt(plugged[0].i, 'stacca')] : [];
      }
      if (full.length && R() < 0.6) return [goalAt(full[0].i, 'stacca')];
      return todo.length ? [goalAt(todo[0].i, 'attacca')] : [];
    }
    // furbo: prima chi parte prima, stacca subito chi è all'obiettivo
    if (full.length) return [goalAt(full[0].i, 'stacca')];
    todo.sort((a, b) => a.c!.left - b.c!.left);
    for (const x of todo) if (power + x.s.kw <= TT.limit) return [goalAt(x.i, 'attacca')];
    return [];
  }

  function decide() {
    if (!standing()) return;
    const locked = g.ramps.some((r) => r.gate && r.locked);
    const nav = navFor(locked);
    let cands = candidates();
    if (!cands.length) { wait = 15; return; }
    // si va solo verso ciò che si è già visto; se non si conosce niente, si esplora andando avanti
    const seen = cands.filter((c) => known.has(c.t));
    if (seen.length) cands = seen;
    else { cands.sort((a, b) => center(targets[a.t]).x - center(targets[b.t]).x); cands = [cands.find((c) => center(targets[c.t]).x > g.p.x) ?? cands[0]]; }
    if (cands.length > 1 && R() < skill.wander) cands = [cands[Math.floor(R() * cands.length)]];
    const start = nav.node(g.p.x, g.p.y);
    const plan = nav.plan(start, cands.map((c) => c.t));
    if (!plan) {
      fails++;
      for (const c of cands) { failsFor.set(c.t, (failsFor.get(c.t) ?? 0) + 1); if ((failsFor.get(c.t) ?? 0) === 3) stuck.push({ what: c.label, x: Math.round(g.p.x), y: Math.round(g.p.y) }); }
      wait = 30; return;
    }
    goal = cands.find((c) => c.t === plan.target)!;
    path = plan.path; ei = 0; f = 0; leftGround = false; atFrame = plan.atFrame;
    cur = noisy(path[0].a);
  }

  function arrive() {
    if (!goal) return;
    // il bersaglio è a portata dopo questo fotogramma: il tasto va premuto al fotogramma successivo
    if (goal.act === 'act') pending.push({ at: frame + 1, key: 'act' });
    if (goal.act === 'thermal') {
      if (!g.thermal) pending.push({ at: frame + 1, key: 'thermal' });
      pending.push({ at: frame + 3, key: 'act' }, { at: frame + 40, key: 'thermal', off: true });
    }
    goal.onFail?.();
    thinking = between(skill.think[0], skill.think[1]); // "e adesso dove vado?"
  }

  /** Schivata: un nemico o una bobina in arrivo davanti a te. */
  function hazardAhead(): string | null {
    const p = g.p, dir = p.vx > 5 ? 1 : p.vx < -5 ? -1 : 0;
    for (const [i, e] of g.enemies.entries()) {
      if (e.dead) continue;
      const dx = e.x + 7 - (p.x + 6);
      if (Math.abs(e.y + 6 - (p.y + 10)) < 14 && (dir ? dx * dir > 0 && Math.abs(dx) < 30 : Math.abs(dx) < 18)) return 'e' + i;
    }
    for (const [i, m] of g.movers.entries()) {
      const b = moverBox(m), dx = b.x + b.w / 2 - (p.x + 6);
      if (b.y + b.h > p.y && b.y < p.y + p.h && Math.abs(dx) < 30 + b.w / 2 && (dx * m.dir < 0 || dir * dx > 0)) return 'm' + i;
    }
    for (const [i, v] of (L.vents ?? []).entries()) {
      const b = ventBox(g, v), dx = v.x - (p.x + 6);
      if (ventState(v, g.time) !== 'off' && Math.abs(b.y + b.h - (p.y + p.h)) < 4 && dir * dx > 0 && Math.abs(dx) < 26) return 'v' + i;
    }
    for (const [i, r] of g.reels.entries()) {
      const q = reelPos(g, r), dx = q.x - (p.x + 6);
      if (Math.abs(q.y - (p.y + 10)) < 16 && Math.abs(dx) < 34 && (dx * (q.dir) < 0 || dir * dx > 0)) return 'r' + i;
    }
    return null;
  }

  function miniGames(): boolean {
    if (g.quiz) {
      if (g.quiz !== lastQuiz) { lastQuiz = g.quiz; mini = between(skill.quiz.read[0], skill.quiz.read[1]); }
      mini -= DT;
      if (mini <= 0) {
        const q = g.quiz, n = q.m.data.circuits.length, right = q.m.data.circuits.findIndex((c) => c.waste);
        const free = [...Array(n).keys()].filter((i) => i !== right && !q.wrong.includes(i));
        const pick = R() < skill.quiz.right || !free.length ? right : free[Math.floor(R() * free.length)];
        selectCircuit(g, pick); confirmCircuit(g);
        mini = between(skill.quiz.read[0], skill.quiz.read[1]) * 0.5;
      }
      return true;
    }
    if (g.wire) {
      const w = g.wire;
      if (w !== lastWire) { lastWire = w; wireStep = 0; mini = between(skill.wire.step[0], skill.wire.step[1]) + 1; }
      mini -= DT;
      if (mini > 0) return true;
      mini = between(skill.wire.step[0], skill.wire.step[1]);
      if (!w.iso) {
        if (wireStep === 0 && R() < skill.wire.forgetIso) selectCable(g, Math.floor(R() * CABLES.length));
        else toggleIso(g);
        wireStep++;
        return true;
      }
      const c = w.conn.findIndex((t, i) => t !== i);
      if (c < 0) { toggleIso(g); return true; }
      if (w.sel !== c) { selectCable(g, c); return true; }
      const freeT = [...Array(CABLES.length).keys()].filter((t) => !w.conn.includes(t) && t !== c);
      selectTerminal(g, R() < skill.wire.wrong && freeT.length ? freeT[Math.floor(R() * freeT.length)] : c);
      return true;
    }
    if (g.solar) {
      const p = g.solar, S = p.site.data;
      if (p !== lastSolar) { lastSolar = p; solarBlur = skill.solar.blur; solarPlan = null; solarTries = 0; mini = 0; }
      if (p.phase !== 'place') return true;
      mini -= DT;
      if (mini > 0) return true;
      mini = between(skill.solar.tap[0], skill.solar.tap[1]);
      if (p.tries > solarTries) { solarTries = p.tries; solarBlur *= 0.6; solarPlan = null; replaySun(g); return true; } // bocciato: si riguarda il sole e si ricorda meglio
      if (!solarPlan) {
        // quello che il giocatore crede di aver visto: la resa vera con un errore
        const y = cellYields(S).map((v) => (v < 0 ? -1 : v + (R() * 2 - 1) * solarBlur));
        let best: number[] = [], bs = -1;
        for (const f of [0, 1]) {
          const c = y.map((v, i) => ({ v, i })).filter((o) => o.v > -1 && faldaOf(S, o.i) === f).sort((a, b) => b.v - a.v).slice(0, S.need);
          const sum = c.reduce((a, o) => a + o.v, 0);
          if (c.length === S.need && sum > bs) { bs = sum; best = c.map((o) => o.i); }
        }
        solarPlan = best;
      }
      const off = p.placed.find((i) => !solarPlan!.includes(i));
      if (off !== undefined) { tapCell(g, off); return true; }
      const next = solarPlan.find((i) => !p.placed.includes(i));
      if (next !== undefined) { tapCell(g, next); return true; }
      confirmSolar(g);
      return true;
    }
    if (g.roof) {
      const r = g.roof;
      if (r.round !== roofRound) { roofRound = r.round; roofMemory = null; roofTried = new Set(); mini = 0; }
      if (r.phase === 'ir' && !roofMemory) { const p = skill.roof.recall(r.hot.length); roofMemory = r.hot.filter(() => R() < p); }
      if (r.phase !== 'tap') return true;
      mini -= DT;
      if (mini > 0) return true;
      mini = between(skill.roof.tap[0], skill.roof.tap[1]);
      const next = (roofMemory ?? []).find((i) => !r.found.includes(i) && !roofTried.has(i));
      if (next !== undefined) { roofTried.add(next); tapPanel(g, next); return true; }
      const R2 = L.roof!, all = [...Array(R2.cols * R2.rows).keys()].filter((i) => !roofTried.has(i) && !r.found.includes(i) && !r.wrong.includes(i));
      const guess = all[Math.floor(R() * all.length)];
      if (guess !== undefined) { roofTried.add(guess); tapPanel(g, guess); }
      return true;
    }
    return false;
  }

  const maxFrames = Math.ceil(cap / DT);
  while (g.state === 'play' && frame < maxFrames) {
    frame++;
    if (frame % 10 === 0) look();
    const fixedBefore = g.fixed;
    // tasti del fotogramma
    inp.left = inp.right = inp.jump = 0;
    if (!miniGames()) {
      for (const p of pending) if (p.at === frame && (!p.off || g.thermal)) press(p.key);
      pending = pending.filter((p) => p.at > frame);
      if (!cur) { if (wait > 0) wait--; else if (thinking > 0) thinking -= DT; else decide(); }
      // appena decisa una strada, la prima azione parte già in questo fotogramma
      if (cur) {
        // schivata
        const hz = g.p.onGround ? hazardAhead() : null;
        if (hz && (dodgeCd.get(hz) ?? 0) < frame) {
          dodgeCd.set(hz, frame + 90);
          if (R() < skill.dodge) {
            const d = g.p.vx > 5 ? 1 : g.p.vx < -5 ? -1 : (R() < 0.5 ? 1 : -1);
            cur = { dir: d, run: 0, hold: 14, air: d }; path = [{ a: cur, frames: 0, end: null, reach: new Map() }]; ei = 0; f = 0; leftGround = false; atFrame = -1;
          }
        }
        const c = controlsAt(cur, f, cur.hold > 0 && leftGround && g.p.onGround);
        inp.left = c.left ? 1 : 0; inp.right = c.right ? 1 : 0; inp.jump = c.jump ? 1 : 0;
        if (c.jumpPressed) edge.jump = 1;
        if (ei === path.length - 1 && f === atFrame) arrive();
      }
    }

    update(g, DT, vp, on);
    if (g.fixed > fixedBefore) fixes.push(Math.round(g.time * 10) / 10);
    if (g.blackout > 0 && !wasBlack) blackouts++;
    wasBlack = g.blackout > 0;

    // avanzamento dell'azione in corso
    if (cur) {
      if (!g.p.onGround) leftGround = true;
      if (actionDone(cur, f, g.p, leftGround) || f > 300) {
        const planned = path[ei].end;
        ei++; f = 0; leftGround = false;
        if (ei >= path.length || (planned && nodeKey(g.p.x, g.p.y) !== planned)) {
          // fine strada, oppure il salto è andato diversamente: ci si ferma e si ripensa
          cur = null; goal = null; path = [];
          wait = Math.round(between(skill.react[0], skill.react[1]));
        } else { cur = noisy(path[ei].a); wait = 0; }
      } else f++;
    }
    if (g.fixed !== lastFixed) { lastFixed = g.fixed; fails = 0; }
    if (g.hits !== lastHits) lastHits = g.hits;
    if (fails > 60) break;
  }

  for (const line of log) events[line] = (events[line] ?? 0) + 1;
  const st = g.state as GameState;
  const result: GameResult['result'] = st === 'win' ? 'win' : st === 'lose' ? 'lose' : fails > 60 ? 'stuck' : 'timeout';
  return {
    level: L.id, skill: skill.name, seed, result, time: Math.round(g.time * 10) / 10, bill: Math.round(g.bill),
    stars: result === 'win' ? starsFor(Math.floor(g.bill), L, g.charged) : 0, fixed: g.fixed, total: g.total, events, stuck, fixes,
    garage: L.timed ? { charged: g.charged, missed: g.missed, blackouts } : undefined,
  };
}
