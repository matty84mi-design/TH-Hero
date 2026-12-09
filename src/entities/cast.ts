import type { Game } from '../types';
import { overlap } from '../physics';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { toast } from '../ui/island';
import { TXT } from '../ui/messages';
import { addBottle, getBottles } from '../storage';

// Colleghi in cameo (danno un consiglio quando passi vicino) e bottiglia di Tisi nascosta.

export const BOTTLE = { w: 6, h: 11 };
export const CAMEO_NEAR = 46;

/** Chi compare in ogni cameo: il primo della lista che non è il giocatore. */
export function cameosOf(g: Game) {
  return (g.level.cameos ?? []).map((c) => ({ x: c.x, y: c.y, id: c.ids.find((id) => id !== g.char) ?? c.ids[0] }));
}

export function updateCast(g: Game) {
  const b = g.level.bottle;
  if (b && !g.bottle && overlap(g.p, { x: b.x - BOTTLE.w / 2, y: b.y - BOTTLE.h, w: BOTTLE.w, h: BOTTLE.h })) {
    g.bottle = true; addBottle(g.level.id); sfx.fix();
    burst(g, b.x, b.y - 5, '#C8A64A', 16, 80);
    floatText(g, b.x, b.y - 16, 'Bottiglia!', '#FFE27A');
    toast('trophy', TXT.bottle(Math.max(getBottles().length, 1)), 'Cantina di Tisi');
  }
}
