import level1 from './levels/level-1.json';
import level2 from './levels/level-2.json';
import level3 from './levels/level-3.json';
import level4 from './levels/level-4.json';
import level5 from './levels/level-5.json';
import level6 from './levels/level-6.json';
import level7 from './levels/level-7.json';
import type { Game, LevelData, Solid } from './types';

/** Livelli senza porta della Direzione: finiscono a tempo (ricariche, giornata con l'accumulo). */
export const noDoor = (L: LevelData) => !!(L.timed || L.storage);

export const LEVELS: LevelData[] = [level1 as LevelData, level2 as LevelData, level3 as unknown as LevelData, level4 as unknown as LevelData, level5 as unknown as LevelData, level6 as unknown as LevelData, level7 as unknown as LevelData];

export function createGame(L: LevelData, char: string | null = null): Game {
  const solids: Solid[] = [{ x: 0, y: 0, w: L.width, h: 16 }];
  L.grounds.forEach(({ from, to }) => solids.push({ x: from, y: L.ground, w: to - from, h: 40, t: 'ground' }));
  const hasGate = !!L.ramps?.some((r) => r.gate) && !!(L.dpi?.length || L.components?.length);
  L.platforms.forEach(({ type, x, y, w, h, gate }) => solids.push({ x, y, w, h, t: type, oneWay: type === 'deck', gate, off: !!gate && hasGate }));
  // nei livelli a tempo la classe A arriva con l'obiettivo di auto cariche
  const total = L.storage ? 1 : L.timed ? L.timed.goal : L.bulbs.length + L.panels.filter((p) => p.hot).length + L.leaks.length + L.meters.length + (L.roof?.rounds.length ?? 0) + (L.install ? 1 : 0) + (L.solar?.length ?? 0);
  return {
    level: L, state: 'play', time: 0, bill: 0, fixed: 0, total, stomps: 0,
    thermal: false, batt: 100, cam: 0, camY: L.viewHeight, doorCd: 0,
    solids,
    p: { x: L.start.x, y: L.start.y, w: 12, h: 20, vx: 0, vy: 0, onGround: false, face: 1, coyote: 0, jbuf: 0, inv: 0, act: 0 },
    safe: { ...L.start },
    bulbs: L.bulbs.map(({ x, y }, i) => ({ x, y, led: false, fl: 1, seed: i * 7.3 })),
    panels: L.panels.map(({ x, y, hot }) => ({ x, y, hot, fixed: false })),
    leaks: L.leaks.map(({ x, y }) => ({ x, y, fixed: false, t: 0 })),
    meters: L.meters.map((data) => ({ x: data.x, y: data.y, data, fixed: false })),
    quiz: null,
    ramps: (L.ramps ?? []).map((r) => ({ ...r, locked: !!r.gate && !!L.dpi?.length })),
    dpi: (L.dpi ?? []).map((d) => ({ ...d, got: false })),
    gear: L.dpi?.length ? { casco: false, imbracatura: false, guanti: false, scarpe: false, giacca: false } : null,
    reels: [], reelT: 1.5,
    boxes: (L.boxes ?? []).map((s) => ({ s, cycle: -1, landed: false })),
    roof: null, roofDone: 0,
    sites: (L.solar ?? []).map((data) => ({ x: data.x, y: data.y, data, done: false })), solar: null, bat: L.storage ? { mode: 'idle', soc: L.storage.capacity * L.storage.soc0, grid: 0, trips: 0, tripCd: 0, hourly: [] } : null, char, help: null, helpUsed: false, helpOpen: false, bottle: false, hits: 0, gateCd: 0, allDoneAt: 0, tut: null,
    comps: (L.components ?? []).map((c) => ({ ...c, got: false })), wire: null, installed: false,
    spots: (L.spots ?? []).map((s) => ({ ...s, car: -1, plugged: false })),
    cars: (L.cars ?? []).map((data) => ({ data, state: 'wait', spot: -1, battery: data.battery, left: data.stay, anim: 0, animT: 1, ok: false })),
    power: 0, blackout: 0, charged: 0, missed: 0,
    enemies: L.enemies.map(({ type, x, y, min, max, hop }, i) => ({ type, x, y, min, max, dir: i % 2 ? -1 : 1, dead: false, hop: !!hop, hy: 0, hv: 0, hcd: 0 })),
    movers: (L.movers ?? []).map((data, i) => ({ data, x: data.min + ((data.max - data.min) * ((i * 0.37) % 1)), y: data.y, dir: i % 2 ? -1 : 1, t: i * 1.7 })),
    parts: [], floats: [],
  };
}
