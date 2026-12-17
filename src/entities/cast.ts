import type { Game } from '../types';

// Colleghi in cameo: danno un consiglio quando passi vicino (mai il personaggio che gioca).

export const CAMEO_NEAR = 46;

/** Chi compare in ogni cameo: il primo della lista che non è il giocatore. */
export function cameosOf(g: Game) {
  return (g.level.cameos ?? []).map((c) => ({ x: c.x, y: c.y, id: c.ids.find((id) => id !== g.char) ?? c.ids[0] }));
}
