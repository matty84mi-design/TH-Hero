// Verifica automatica dei salti: esplora il livello con la fisica vera del gioco
// e controlla che ogni spreco e la porta siano raggiungibili. Non viene incluso nel gioco.
import type { LevelData, Player } from '../types';
import { createGame } from '../level';
import { overlap } from '../physics';
import { stepPlayer, type Controls } from '../entities/movement';

const DT = 1 / 60;

export interface Spot { kind: string; index: number; x: number; y: number }
export interface Report { unreachable: Spot[]; doorReachable: boolean; states: number }

/** Portata dell'azione "ripara", uguale a findTarget in entities/waste.ts. */
function spotsOf(L: LevelData) {
  const s: (Spot & { dx: number; dy: number })[] = [];
  L.bulbs.forEach((b, i) => s.push({ kind: 'lampadina', index: i, x: b.x, y: b.y, dx: 22, dy: 42 }));
  L.panels.forEach((p, i) => { if (p.hot) s.push({ kind: 'quadro', index: i, x: p.x + 12, y: p.y + 12, dx: 22, dy: 30 }); });
  L.leaks.forEach((l, i) => s.push({ kind: 'perdita', index: i, x: l.x, y: l.y, dx: 20, dy: 30 }));
  L.meters.forEach((m, i) => s.push({ kind: 'misuratore', index: i, x: m.x + 12, y: m.y + 12, dx: 22, dy: 30 }));
  if (L.bottle) s.push({ kind: 'bottiglia di Tisi', index: 0, x: L.bottle.x, y: L.bottle.y - 5, dx: 9, dy: 15 });
  if (L.storage) { s.push({ kind: 'leva CARICA', index: 0, x: L.storage.charge.x, y: L.storage.charge.y + 10, dx: 22, dy: 30 }); s.push({ kind: 'leva SCARICA', index: 1, x: L.storage.discharge.x, y: L.storage.discharge.y + 10, dx: 22, dy: 30 }); }
  (L.solar ?? []).forEach((o, i) => s.push({ kind: 'progetto', index: i, x: o.x, y: o.y + 8, dx: 22, dy: 30 }));
  (L.spots ?? []).forEach((sp, i) => s.push({ kind: 'colonnina', index: i, x: sp.x, y: sp.y - 10, dx: 26, dy: 22 }));
  if (L.components?.length) {
    L.components.forEach((c, i) => s.push({ kind: 'componente ' + c.kind, index: i, x: c.x, y: c.y, dx: 10, dy: 14 }));
    if (L.install) s.push({ kind: 'quadro inverter', index: 0, x: L.install.x + 15, y: L.install.y + 18, dx: 22, dy: 30 });
  } else (L.dpi ?? []).forEach((d, i) => s.push({ kind: 'DPI ' + d.kind, index: i, x: d.x, y: d.y, dx: 10, dy: 14 }));
  return s;
}

export function analyzeLevel(L: LevelData): Report {
  const g = createGame(L);
  const solids = g.solids, W = L.width, bottom = L.viewHeight + 30;
  // Due fasi, come nel gioco: prima con la sbarra chiusa (piano terra), poi con la sbarra aperta.
  let ramps = g.ramps.map((r) => ({ ...r }));
  const spots = spotsOf(L);
  const reached = new Set<number>();
  let door = false;

  const fresh = (x: number, y: number): Player => ({ x, y, w: 12, h: 20, vx: 0, vy: 0, onGround: false, face: 1, coyote: 0, jbuf: 0, inv: 0, act: 0 });
  const check = (p: Player) => {
    const cx = p.x + 6, cy = p.y + 10;
    spots.forEach((s, i) => { if (!reached.has(i) && Math.abs(s.x - cx) < s.dx && Math.abs(s.y - cy) < s.dy) reached.add(i); });
    if (!door && overlap(p, L.door)) door = true;
  };
  /** Simula un'azione; ritorna la posizione di atterraggio o null se cade nell'olio. */
  const simulate = (sx: number, sy: number, dir: number, run: number, hold: number, air: number) => {
    const p = fresh(sx, sy); p.onGround = true; p.coyote = 0.1;
    const c: Controls = { left: false, right: false, jump: false, jumpPressed: false };
    let f = 0, left = false;
    for (; f < 240; f++) {
      const jumping = hold > 0 && f >= run;
      const d = f < run ? dir : jumping ? air : 0;
      c.left = d < 0; c.right = d > 0;
      c.jumpPressed = hold > 0 && f === run;
      c.jump = jumping && f < run + hold;
      stepPlayer(p, c, DT, solids, W, ramps);
      check(p);
      if (p.y > bottom) return null;
      if (!p.onGround) left = true;
      const done = hold > 0 ? left && p.onGround && f > run : f >= run && p.onGround && Math.abs(p.vx) < 1;
      if (done) break;
    }
    return p.onGround ? { x: p.x, y: p.y } : null;
  };

  const explore = () => {
    // posizione di partenza: lascia cadere il giocatore finché tocca terra
    const s0 = fresh(L.start.x, L.start.y);
    for (let i = 0; i < 120 && !s0.onGround; i++) stepPlayer(s0, { left: false, right: false, jump: false, jumpPressed: false }, DT, solids, W, ramps);
    const key = (x: number, y: number) => Math.round(x / 4) + ':' + Math.round(y);
    const seen = new Set([key(s0.x, s0.y)]);
    const queue = [{ x: s0.x, y: s0.y }];
    check(s0);
    const holds = [0, 5, 10, 18, 30], runs = [0, 12, 30], dirs = [-1, 0, 1];
    while (queue.length && seen.size < 30000) {
      const st = queue.shift()!;
      for (const dir of dirs) for (const run of dir ? runs : [0]) for (const hold of holds) for (const air of hold ? dirs : [0]) {
        if (!dir && !hold) continue;
        const r = simulate(st.x, st.y, dir, run, hold, air);
        if (!r) continue;
        const k = key(r.x, r.y);
        if (!seen.has(k)) { seen.add(k); queue.push(r); }
      }
    }
    return seen.size;
  };
  let states = explore();
  ramps = g.ramps.map((r) => ({ ...r, locked: false }));
  solids.forEach((s) => { if (s.gate) s.off = false; });
  states += explore();
  return { unreachable: spots.filter((_, i) => !reached.has(i)).map(({ kind, index, x, y }) => ({ kind, index, x, y })), doorReachable: door, states };
}
