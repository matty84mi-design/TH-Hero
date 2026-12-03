import type { Box, Solid } from './types';
import { clamp } from './util';

export const overlap = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

type Mover = Box & { vx: number; vy: number; onGround: boolean };

export function moveX(o: Mover, dx: number, solids: Solid[], worldW: number) {
  o.x += dx;
  for (const s of solids) if (!s.oneWay && !s.off && overlap(o, s)) { if (dx > 0) o.x = s.x - o.w; else if (dx < 0) o.x = s.x + s.w; o.vx = 0; }
  o.x = clamp(o.x, 0, worldW - o.w);
}

export function moveY(o: Mover, dy: number, solids: Solid[]) {
  const prevBottom = o.y + o.h;
  o.y += dy; o.onGround = false;
  for (const s of solids) if (!s.off && overlap(o, s)) {
    // piattaforme attraversabili: si atterra solo arrivando dall'alto
    // 4 = piccolo gradino (es. fine rampa → soppalco)
    if (s.oneWay && (dy <= 0 || prevBottom > s.y + 4)) continue;
    if (dy > 0) { o.y = s.y - o.h; o.onGround = true; } else if (dy < 0) o.y = s.y + s.h;
    o.vy = 0;
  }
}
