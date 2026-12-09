import type { Player, Ramp, Solid } from '../types';
import { moveX, moveY } from '../physics';
import { clamp } from '../util';

/** Comandi di un frame: tenuti (left/right/jump) e salto appena premuto. */
export interface Controls { left: boolean; right: boolean; jump: boolean; jumpPressed: boolean }

/**
 * Un passo di movimento del giocatore: accelerazione, attrito, coyote time, salto variabile.
 * Funzione pura (niente audio, DOM o input globali): la usano sia il gioco sia il test dei salti.
 * Numeri identici al prototipo. Ritorna true se in questo passo è partito un salto.
 */
/** Altezza della superficie della rampa in x, o null se x è fuori dalla rampa. */
export function rampY(r: Ramp, x: number): number | null {
  if (x < Math.min(r.x1, r.x2) || x > Math.max(r.x1, r.x2)) return null;
  return r.y1 + ((x - r.x1) * (r.y2 - r.y1)) / (r.x2 - r.x1);
}

export function stepPlayer(p: Player, c: Controls, dt: number, solids: Solid[], worldW: number, ramps: Ramp[] = []): boolean {
  const wasGround = p.onGround, prevFeet = p.y + p.h, wasRamp = p.onRamp ?? null;
  const ax = (c.right ? 1 : 0) - (c.left ? 1 : 0);
  if (ax) { p.vx += ax * (p.onGround ? 1100 : 750) * dt; p.face = ax as 1 | -1; }
  else { const fr = (p.onGround ? 950 : 220) * dt; p.vx = Math.abs(p.vx) <= fr ? 0 : p.vx - Math.sign(p.vx) * fr; }
  const vmax = 125 * (p.spd ?? 1);
  p.vx = clamp(p.vx, -vmax, vmax);
  p.coyote = p.onGround ? 0.1 : p.coyote - dt;
  p.jbuf = c.jumpPressed ? 0.12 : p.jbuf - dt;
  let jumped = false;
  if (p.jbuf > 0 && p.coyote > 0) {
    p.vy = -370 * (p.jmp ?? 1); p.jbuf = 0; p.coyote = 0; jumped = true;
    if (wasRamp?.jumpOff) p.drop = wasRamp; // saltando da questa rampa la si lascia
  }
  p.vy += (p.vy < 0 && !c.jump ? 2400 : 980) * dt; if (p.vy > 520) p.vy = 520;
  moveX(p, p.vx * dt, solids, worldW); moveY(p, p.vy * dt, solids);
  if (p.onGround) p.drop = null;
  p.onRamp = null;
  // Rampe: si atterra dall'alto e, se ci stavi già camminando, il personaggio resta "incollato" in discesa.
  if (ramps.length && p.vy >= 0) {
    const cx = p.x + p.w / 2, feet = p.y + p.h;
    let best: number | null = null, bestR: Ramp | null = null;
    for (const r of ramps) {
      if (r.locked || r === p.drop) continue;
      const sy = rampY(r, cx); if (sy === null) continue;
      if (prevFeet <= sy + 4 && feet >= sy - (wasGround ? 6 : 0) && (best === null || Math.abs(sy - prevFeet) < Math.abs(best - prevFeet))) { best = sy; bestR = r; }
    }
    if (best !== null) { p.y = best - p.h; p.vy = 0; p.onGround = true; p.onRamp = bestR; p.drop = null; }
  }
  return jumped;
}
