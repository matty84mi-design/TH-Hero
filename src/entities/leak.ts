import type { Game, Leak } from '../types';
import { setHiss, sfx } from '../audio';
import { burst, floatText } from '../fx';
import { toast } from '../ui/island';
import { MSG } from '../ui/messages';
import { pick } from '../util';
import { fixOne } from './waste';

/** Sbuffi visibili e sibilo che cresce avvicinandosi. */
export function updateLeaks(g: Game, dt: number) {
  const p = g.p; let nd = 1e9;
  for (const l of g.leaks) {
    if (l.fixed) continue;
    l.t -= dt;
    if (l.t <= 0) {
      l.t = 0.06; const s = l.x % 2 ? 1 : -1;
      g.parts.push({ x: l.x + 3 * s, y: l.y, vx: s * (40 + Math.random() * 50), vy: (Math.random() - 0.5) * 20, t: 0.5, c: 'rgba(235,245,255,.7)', g: -10, sz: 1 + Math.random() * 2 });
    }
    const d = Math.hypot(l.x - (p.x + 6), l.y - (p.y + 10)); if (d < nd) nd = d;
  }
  setHiss(nd);
}

export function fixLeak(g: Game, l: Leak) {
  l.fixed = true; fixOne(g); sfx.fix();
  burst(g, l.x, l.y, '#ffffff', 16, 60); floatText(g, l.x, l.y - 12, '−1.800 €/anno', '#a8ffb0');
  toast('leak', pick(MSG.leak));
}
