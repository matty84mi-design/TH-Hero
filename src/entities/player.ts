import type { Game } from '../types';
import { inp, edge } from '../input';
import { stepPlayer } from './movement';
import { jumpMul, speedMul } from '../perks';
import { sfx } from '../audio';
import { floatText } from '../fx';
import { toast } from '../ui/island';
import { TXT } from '../ui/messages';

/** Movimento del giocatore (vedi movement.ts) + caduta nelle vasche. */
export function updatePlayer(g: Game, dt: number, worldBottom: number) {
  const p = g.p;
  p.spd = speedMul(g); p.jmp = jumpMul(g);
  if (stepPlayer(p, { left: !!inp.left, right: !!inp.right, jump: !!inp.jump, jumpPressed: !!edge.jump }, dt, g.solids, g.level.width, g.ramps)) sfx.jump();
  if (p.onGround) { g.safe.x = p.x; g.safe.y = p.y; }
  p.inv = Math.max(0, p.inv - dt); p.act = Math.max(0, p.act - dt);

  // Caduta nella vasca d'olio (+500 €) o nel cortile tra i tetti (+300 €): ritorno sul bordo.
  if (p.y > worldBottom + 30) {
    const yard = g.level.theme === 'rooftops', cost = yard ? 300 : 500;
    g.bill += cost; floatText(g, p.x, 200, `+${cost} €`, '#ff6b6b'); sfx.hurt();
    if (yard) toast('yard', TXT.yard); else toast('oil', TXT.oil);
    let sx = g.safe.x;
    for (const { x: px, w: pw } of g.level.pits) if (sx + 12 > px - 4 && sx < px + pw + 4) sx = px - 24;
    p.x = sx; p.y = g.safe.y - 2; p.vx = p.vy = 0; p.inv = 1.2;
  }
}
