import '../src/dev/fakeDom';
import { describe, expect, it } from 'vitest';
import { LEVELS, createGame } from '../src/level';
import { billRate, classIndex } from '../src/economy';
import { confirmCircuit, openQuiz, selectCircuit, updateQuiz, QUIZ_TIME, WRONG_COST } from '../src/entities/meter';
import { CABLES, selectCable, selectTerminal, toggleIso, tryInstall, WRONG_WIRE } from '../src/entities/wiring';
import { enterRoof, tapPanel, updateRoof, READY_DELAY, WRONG_PANEL } from '../src/entities/roof';
import { togglePlug, updateGarage } from '../src/entities/garage';
import { fixOne } from '../src/entities/waste';
import { menuCamera } from '../src/game';
import type { Viewport } from '../src/types';

const vp: Viewport = { cssW: 600, cssH: 390, dpr: 1, scale: 3, viewW: 200, viewH: 130 };

describe('economia', () => {
  it('la bolletta non scende sotto la quota base anche oltre l\'obiettivo', () => {
    const L = LEVELS[3];
    expect(billRate(L, 10, 8)).toBe(L.bill.base);
  });
  it('classe A all\'obiettivo del livello a tempo', () => {
    const g = createGame(LEVELS[3]);
    expect(g.total).toBe(LEVELS[3].timed!.goal);
    expect(classIndex(8, g.total)).toBe(6);
  });
});

describe('Livello 2: lettura del quadro', () => {
  const setup = () => { const g = createGame(LEVELS[1]); const m = g.meters[0]; openQuiz(g, m); return { g, m, right: m.data.circuits.findIndex((c) => c.waste) }; };
  it('risposta sbagliata: +200 € e la scheda resta aperta', () => {
    const { g, right } = setup();
    selectCircuit(g, right === 0 ? 1 : 0); confirmCircuit(g);
    expect(g.bill).toBe(WRONG_COST); expect(g.quiz).not.toBeNull();
  });
  it('dopo un errore un secondo tocco su "Stacca" non paga un circuito non scelto', () => {
    const { g, right } = setup();
    selectCircuit(g, right === 0 ? 1 : 0); confirmCircuit(g); confirmCircuit(g);
    expect(g.bill).toBe(WRONG_COST); expect(g.quiz!.sel).toBe(-1);
  });
  it('un circuito già scartato non si può riselezionare', () => {
    const { g, right } = setup();
    const w = right === 0 ? 1 : 0;
    selectCircuit(g, w); confirmCircuit(g); selectCircuit(g, w);
    expect(g.quiz!.sel).toBe(-1);
  });
  it('risposta giusta: spreco risolto e scheda chiusa', () => {
    const { g, m, right } = setup();
    selectCircuit(g, right); confirmCircuit(g);
    expect(m.fixed).toBe(true); expect(g.fixed).toBe(1); expect(g.quiz).toBeNull();
  });
  it('tempo scaduto: +200 € e la scheda si chiude senza risolvere', () => {
    const { g, m } = setup();
    for (let t = 0; t < QUIZ_TIME + 0.1; t += 0.05) updateQuiz(g, 0.05);
    expect(g.quiz).toBeNull(); expect(m.fixed).toBe(false); expect(g.bill).toBe(WRONG_COST);
  });
});

describe('Livello 3: impianto inverter', () => {
  const ready = () => { const g = createGame(LEVELS[2]); g.comps.forEach((c) => (c.got = true)); tryInstall(g); return g; };
  it('senza tutti i componenti la schermata non si apre', () => {
    const g = createGame(LEVELS[2]); tryInstall(g);
    expect(g.wire).toBeNull();
  });
  it('toccare un cavo senza aver sezionato: scintilla +300 €', () => {
    const g = ready(); selectCable(g, 0);
    expect(g.bill).toBe(WRONG_WIRE); expect(g.wire!.sel).toBe(-1);
  });
  it('morsetto sbagliato: scintilla +300 € e cavo libero', () => {
    const g = ready(); toggleIso(g); selectCable(g, 0); selectTerminal(g, 1);
    expect(g.bill).toBe(WRONG_WIRE); expect(g.wire!.conn[0]).toBe(-1);
  });
  it('tutto collegato e acceso: DPI indossati, sbarra aperta, un gradino di classe', () => {
    const g = ready(); toggleIso(g);
    CABLES.forEach((_, i) => { selectCable(g, i); selectTerminal(g, i); });
    toggleIso(g);
    expect(g.installed).toBe(true); expect(g.wire).toBeNull();
    expect(Object.values(g.gear!).every(Boolean)).toBe(true);
    expect(g.ramps.find((r) => r.gate)!.locked).toBe(false);
    expect(g.fixed).toBe(1); expect(g.bill).toBe(0);
  });
});

describe('Livello 3: tetto', () => {
  const R = LEVELS[2].roof!;
  const step = (g: ReturnType<typeof createGame>, s: number) => { let done = false; for (let t = 0; t < s; t += 0.05) done = updateRoof(g, 0.05) || done; return done; };
  it('la termocamera si accende da sola e si spegne dopo il tempo di memoria', () => {
    const g = createGame(LEVELS[2]); enterRoof(g);
    expect(g.roof!.phase).toBe('ready');
    step(g, READY_DELAY + 0.1); expect(g.roof!.phase).toBe('ir');
    tapPanel(g, g.roof!.hot[0]); expect(g.roof!.found).toHaveLength(0); // durante la termografia non si tocca
    step(g, R.memorize + 0.1); expect(g.roof!.phase).toBe('tap');
  });
  it('4 manche con 3, 4, 5, 6 guasti; pannello sano = +300 €; alla fine si vince', () => {
    const g = createGame(LEVELS[2]); enterRoof(g);
    const counts: number[] = []; let won = false;
    for (let r = 0; r < R.rounds.length; r++) {
      step(g, READY_DELAY + R.memorize + 0.3);
      counts.push(g.roof!.hot.length);
      if (r === 0) { const sano = [...Array(24).keys()].find((i) => !g.roof!.hot.includes(i))!; tapPanel(g, sano); }
      [...g.roof!.hot].forEach((i) => tapPanel(g, i));
      won = step(g, 2);
    }
    expect(counts).toEqual(R.rounds); expect(won).toBe(true);
    expect(g.bill).toBe(WRONG_PANEL); expect(g.roofDone).toBe(4);
  });
});

describe('Livello 4: ricariche', () => {
  const T = LEVELS[3].timed!;
  const run = (g: ReturnType<typeof createGame>, s: number, dt = 0.05) => { let r: 'win' | 'lose' | null = null; for (let t = 0; t < s && !r; t += dt) { g.time += dt; r = updateGarage(g, dt); } return r; };
  it('oltre il limite del contatore: blackout e +500 €', () => {
    const g = createGame(LEVELS[3]);
    run(g, 26);
    g.spots.forEach((s, i) => { if (s.car >= 0) togglePlug(g, i); });
    const b0 = g.bill; run(g, 0.1);
    expect(g.power).toBeGreaterThan(T.limit); expect(g.blackout).toBeGreaterThan(0);
    expect(g.bill - b0).toBe(T.blackoutCost);
  });
  it('durante il blackout non si ricarica', () => {
    const g = createGame(LEVELS[3]);
    run(g, 26); g.spots.forEach((s, i) => { if (s.car >= 0) togglePlug(g, i); }); run(g, 0.1);
    const before = g.cars.map((c) => c.battery); run(g, 1);
    expect(g.cars.map((c) => c.battery)).toEqual(before);
  });
  it('se nessuno ricarica, le auto partono scariche e il turno è perso', () => {
    const g = createGame(LEVELS[3]);
    expect(run(g, T.duration + 1)).toBe('lose');
    expect(g.charged).toBe(0); expect(g.missed).toBe(LEVELS[3].cars!.length); expect(g.bill).toBe(T.missCost * g.missed);
  });
});

describe('avvisi', () => {
  it('"corri dal Direttore" solo nei livelli con la porta', () => {
    const g1 = createGame(LEVELS[0]); g1.fixed = g1.total - 1; fixOne(g1); expect(g1.allDoneAt).toBeGreaterThan(0);
    const g4 = createGame(LEVELS[3]); g4.fixed = g4.total - 1; fixOne(g4); expect(g4.allDoneAt).toBe(0);
  });
  it('nel menu la camera resta dentro il livello', () => {
    for (const L of LEVELS) { const g = createGame(L); for (let t = 0; t < 30; t += 0.5) { menuCamera(g, 0.5, vp); expect(g.cam).toBeLessThanOrEqual(Math.max(0, L.width - vp.viewW) + 0.001); } }
  });
});

describe('Livello 7: riunioni con i clienti', () => {
  const L7 = LEVELS[6];
  it('4 clienti, ognuno con una sola soluzione giusta e 20 secondi di pazienza', () => {
    expect(L7.meters).toHaveLength(4);
    for (const m of L7.meters) { expect(m.pitch).toBe(true); expect(m.limit).toBe(20); expect(m.circuits.filter((c) => c.waste)).toHaveLength(1); }
  });
  it('proposta sbagliata = +200 €, giusta = contratto firmato; Raf ha 5 secondi in più', () => {
    const g = createGame(L7), m = g.meters[0], right = m.data.circuits.findIndex((c) => c.waste);
    openQuiz(g, m); expect(g.quiz!.t).toBe(20);
    selectCircuit(g, right === 0 ? 1 : 0); confirmCircuit(g); expect(g.bill).toBe(200);
    selectCircuit(g, right); confirmCircuit(g); expect(m.fixed).toBe(true); expect(g.fixed).toBe(1);
    const r = createGame(L7, 'raf'); openQuiz(r, r.meters[1]); expect(r.quiz!.t).toBe(25);
  });
  it('se finisce la pazienza il cliente se ne va: +200 €', () => {
    const g = createGame(L7); openQuiz(g, g.meters[2]); updateQuiz(g, 21);
    expect(g.quiz).toBeNull(); expect(g.bill).toBe(200);
  });
});
