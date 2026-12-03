import type { Bulb, Game } from '../types';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { toast } from '../ui/island';
import { MSG } from '../ui/messages';
import { pick } from '../util';
import { fixOne } from './waste';

/** Le lampadine vecchie tremolano. */
export function updateBulbs(g: Game) {
  for (const b of g.bulbs) {
    if (b.led) { b.fl = 1; continue; }
    const n = Math.sin(g.time * 13 + b.seed) * 0.06 + Math.sin(g.time * 31 + b.seed * 3) * 0.04;
    b.fl = (Math.sin(g.time * 0.9 + b.seed) > 0.96 ? 0.45 : 0.88) + n;
  }
}

export function fixBulb(g: Game, b: Bulb) {
  b.led = true; fixOne(g); sfx.fix();
  burst(g, b.x, b.y, '#dff4ff', 18); floatText(g, b.x, b.y - 14, g.level.theme === 'office' ? '−50% kW' : '−85% kW', '#7fe3ff');
  const office = g.level.theme === 'office';
  toast('bulb', pick(office ? MSG.tube : MSG.bulb), office ? 'Pannello LED' : undefined);
}
