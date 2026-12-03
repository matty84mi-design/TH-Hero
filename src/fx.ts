import type { Game } from './types';

export function burst(g: Game, x: number, y: number, c: string, n = 14, sp = 90) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = sp * (0.3 + Math.random());
    g.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, t: 0.6 + Math.random() * 0.4, c, g: 200, sz: 2 });
  }
}
export function floatText(g: Game, x: number, y: number, txt: string, c: string) { g.floats.push({ x, y, txt, c, t: 1.4 }); }

export function updateFx(g: Game, dt: number) {
  g.parts = g.parts.filter((q) => { q.t -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; return q.t > 0; });
  g.floats = g.floats.filter((f) => { f.t -= dt; f.y -= 18 * dt; return f.t > 0; });
}
