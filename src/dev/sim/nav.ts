// Mappa dei movimenti per i giocatori simulati.
// Un "nodo" è una posizione in cui il personaggio è fermo a terra. Un "arco" è un'azione con i tasti
// (corsa, salto più o meno lungo, sterzata in aria) simulata con la fisica vera fino al prossimo atterraggio.
// Gli archi si calcolano solo quando servono e restano in memoria tra una partita e l'altra.
import type { Box, Player, Ramp, Solid } from '../../types';
import { overlap } from '../../physics';
import { stepPlayer, type Controls } from '../../entities/movement';

/** Passo di simulazione: 60 fotogrammi al secondo con il gioco al 90% di velocità (come nel browser). */
export const DT = 0.9 / 60;

export interface Action { dir: number; run: number; hold: number; air: number }
/** Bersaglio: "reach" = come findTarget (centro del personaggio entro dx,dy), "box" = sovrapposizione. */
export type Target = { kind: 'reach'; x: number; y: number; dx: number; dy: number } | { kind: 'box'; box: Box };
export interface Edge { a: Action; frames: number; end: string | null; reach: Map<number, number> }
export interface NavNode { key: string; x: number; y: number }

const DIRS = [-1, 0, 1], RUNS = [0, 4, 12, 30], HOLDS = [0, 5, 10, 18, 30];
export const ACTIONS: Action[] = [];
for (const dir of DIRS) for (const run of dir ? RUNS : [0]) for (const hold of HOLDS) for (const air of hold ? DIRS : [0]) {
  if (!dir && !hold) continue;
  ACTIONS.push({ dir, run, hold, air });
}

export const nodeKey = (x: number, y: number) => Math.round(x / 3) + ':' + Math.round(y);

/** Controlli del fotogramma f di un'azione (uguali per la simulazione e per il bot che gioca). */
export function controlsAt(a: Action, f: number, landed = false): Controls {
  // dopo l'atterraggio di un salto si lasciano i tasti: ci si ferma lì
  if (landed) return { left: false, right: false, jump: false, jumpPressed: false };
  const jumping = a.hold > 0 && f >= a.run;
  const d = f < a.run ? a.dir : jumping ? a.air : 0;
  return { left: d < 0, right: d > 0, jump: jumping && f < a.run + a.hold, jumpPressed: a.hold > 0 && f === a.run };
}
/** L'azione è finita: atterrato (dopo essersi staccato, se c'era un salto) e quasi fermo. */
export const actionDone = (a: Action, f: number, p: Player, leftGround: boolean) =>
  f >= a.run && p.onGround && Math.abs(p.vx) < 1 && (a.hold === 0 || leftGround) && f > (a.hold ? a.run : 0);

export const reached = (t: Target, p: Player) => t.kind === 'box'
  ? overlap(p, t.box)
  : Math.abs(t.x - (p.x + 6)) < t.dx && Math.abs(t.y - (p.y + 10)) < t.dy;

export const fresh = (x: number, y: number): Player => ({ x, y, w: 12, h: 20, vx: 0, vy: 0, onGround: true, face: 1, coyote: 0.1, jbuf: 0, inv: 0, act: 0 });

export class Nav {
  nodes = new Map<string, NavNode>();
  private edges = new Map<string, Edge[]>();
  constructor(private solids: Solid[], private ramps: Ramp[], private width: number, private bottom: number, public targets: Target[]) {}

  node(x: number, y: number): NavNode {
    const key = nodeKey(x, y);
    let n = this.nodes.get(key);
    if (!n) { n = { key, x, y }; this.nodes.set(key, n); }
    return n;
  }

  /** Archi uscenti da un nodo (calcolati una volta sola). */
  out(n: NavNode): Edge[] {
    let e = this.edges.get(n.key);
    if (e) return e;
    e = [];
    for (const a of ACTIONS) {
      const p = fresh(n.x, n.y);
      const reach = new Map<number, number>();
      let left = false, f = 0, ok = false;
      for (; f < 260; f++) {
        stepPlayer(p, controlsAt(a, f, a.hold > 0 && left && p.onGround), DT, this.solids, this.width, this.ramps);
        this.targets.forEach((t, i) => { if (!reach.has(i) && reached(t, p)) reach.set(i, f); });
        if (p.y > this.bottom) break;
        if (!p.onGround) left = true;
        if (actionDone(a, f, p, left)) { ok = true; break; }
      }
      const end = ok ? this.node(p.x, p.y).key : null;
      if (end === n.key && !reach.size) continue; // non porta da nessuna parte
      e.push({ a, frames: f + 1, end, reach });
    }
    this.edges.set(n.key, e);
    return e;
  }

  /**
   * Strada più breve (in fotogrammi) da un nodo a uno qualsiasi dei bersagli indicati.
   * Ritorna gli archi da eseguire e il fotogramma, nell'ultimo arco, in cui il bersaglio è raggiunto.
   */
  plan(from: NavNode, goals: number[], maxNodes = 6000): { path: Edge[]; target: number; atFrame: number; cost: number } | null {
    const want = new Set(goals);
    const dist = new Map<string, number>([[from.key, 0]]);
    const prev = new Map<string, { k: string; e: Edge }>();
    const done = new Set<string>();
    let best: { cost: number; k: string; e: Edge; target: number; atFrame: number } | null = null;
    // coda di priorità semplice (i nodi visitati sono poche migliaia)
    const open: [number, string][] = [[0, from.key]];
    while (open.length && done.size < maxNodes) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
      const [d, k] = open.splice(bi, 1)[0];
      if (done.has(k)) continue;
      if (best && d >= best.cost) break;
      done.add(k);
      const n = this.nodes.get(k)!;
      for (const e of this.out(n)) {
        for (const [t, fr] of e.reach) if (want.has(t) && (!best || d + fr < best.cost)) best = { cost: d + fr, k, e, target: t, atFrame: fr };
        if (!e.end) continue;
        const nd = d + e.frames + 6; // +6: piccola pausa tra un'azione e l'altra
        if (nd < (dist.get(e.end) ?? Infinity)) { dist.set(e.end, nd); prev.set(e.end, { k, e }); open.push([nd, e.end]); }
      }
    }
    if (!best) return null;
    const path: Edge[] = [best.e];
    let k = best.k;
    while (k !== from.key) { const p = prev.get(k)!; path.unshift(p.e); k = p.k; }
    return { path, target: best.target, atFrame: best.atFrame, cost: best.cost };
  }
}
