import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/level';
import { analyzeLevel } from '../src/dev/reachability';
import { createGame } from '../src/level';
import { stepPlayer } from '../src/entities/movement';

describe('salti fattibili', () => {
  for (const L of LEVELS) {
    it(`Livello ${L.id}: ogni spreco e la porta sono raggiungibili`, () => {
      const r = analyzeLevel(L);
      const elenco = r.unreachable.map((s) => `${s.kind} #${s.index + 1} (x ${s.x}, y ${s.y})`).join(', ');
      expect(elenco, `irraggiungibili: ${elenco}`).toBe('');
      if (!L.timed && !L.storage) expect(r.doorReachable, 'porta della Direzione irraggiungibile').toBe(true);
    }, 60000);
  }
});

describe('il controllo sa bocciare', () => {
  it('trova una lampadina messa in alto sopra la seconda vasca, lontano da ogni piattaforma', () => {
    const L = structuredClone(LEVELS[0]);
    L.bulbs.push({ x: 2428, y: 20 });
    const r = analyzeLevel(L);
    expect(r.unreachable.map((s) => s.kind + s.index)).toEqual(['lampadina8']);
  }, 60000);
});

describe('le rampe servono davvero', () => {
  it('Livello 3 senza rampe: il tetto non si raggiunge', () => {
    const L = structuredClone(LEVELS[2]);
    L.ramps = [];
    expect(analyzeLevel(L).doorReachable).toBe(false);
  }, 60000);
});

describe('Livello 4: la rampa sospesa', () => {
  const L = LEVELS[3], g = createGame(L);
  const run = (x: number, y: number, jumpAt: number, dir: number, frames = 200) => {
    const p = { x, y, w: 12, h: 20, vx: 0, vy: 0, onGround: false, face: 1 as const, coyote: 0, jbuf: 0, inv: 0, act: 0 };
    for (let f = 0; f < frames; f++) stepPlayer(p, { left: dir < 0, right: dir > 0, jump: jumpAt >= 0 && f >= jumpAt && f < jumpAt + 20, jumpPressed: f === jumpAt }, 1 / 60, g.solids, L.width, g.ramps);
    return p;
  };
  it('parte sopra la testa: camminando ci si passa sotto', () => {
    const r = g.ramps[0], low = Math.max(r.y1, r.y2);
    expect(L.ground - low).toBeGreaterThan(20 + 5); // personaggio alto 20
    const p = run(30, 340, -1, 1, 120);              // cammina sotto la rampa senza saltare
    expect(Math.round(p.y + p.h)).toBe(L.ground);
    expect(p.x).toBeGreaterThan(150);
  });
  it('saltando sull\'estremità bassa si sale fino al piano 1', () => {
    const p = run(70, 340, 4, 1, 400);
    expect(p.y + p.h).toBeLessThanOrEqual(221);
  });
  it('scendendo fino in fondo alla rampa si cade al piano 0', () => {
    const x = 200, y = 325 - (x + 6 - 90) * (105 / 230) - 20;
    const p = run(x, y, -1, -1, 240);
    expect(Math.round(p.y + p.h)).toBe(L.ground);
  });
});
