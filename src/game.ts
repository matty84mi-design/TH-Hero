import type { Game, Viewport } from './types';
import { edge, clearEdges } from './input';
import { billRate } from './economy';
import { billMul, thermalDrain } from './perks';
import { sfx } from './audio';
import { clamp } from './util';
import { toast } from './ui/island';
import { TXT } from './ui/messages';
import { updatePlayer } from './entities/player';
import { updateBulbs } from './entities/bulb';
import { updateLeaks } from './entities/leak';
import { updateEnemies } from './entities/plug';
import { updateDoor } from './entities/door';
import { doAction } from './entities/waste';
import { updateQuiz } from './entities/meter';
import { updateWarehouse } from './entities/warehouse';
import { updateRoof } from './entities/roof';
import { updateGarage } from './entities/garage';
import { updateSolar } from './entities/solar';
import { updateHazards } from './entities/hazards';
import { updateHelp } from './entities/help';
import { updateCast } from './entities/cast';
import { updateStorage } from './entities/storage';
import { updateFx } from './fx';
import { billPaused, updateTutorial } from './entities/tutorial';

/** Un passo di logica. Stesso ordine del prototipo. */
export function update(g: Game, dt: number, vp: Viewport, on: { win: () => void; lose: () => void }) {
  // pannello "Chiama un collega" aperto: tutto fermo, bolletta compresa
  if (g.helpOpen) { clearEdges(); return; }
  g.time += dt;
  updateHelp(g, dt);
  if (g.allDoneAt && g.time >= g.allDoneAt) { g.allDoneAt = 0; toast('trophy', TXT.allDone); }

  // Lettura del quadro aperta: tutto fermo tranne bolletta, timer, luci e particelle.
  if (g.quiz) {
    clearEdges();
    updateQuiz(g, dt);
    g.bill += billRate(g.level, g.fixed, g.total) * billMul(g) * dt;
    if (g.bill >= g.level.budget) { on.lose(); return; }
    updateBulbs(g); updateFx(g, dt);
    return;
  }

  // Collegamenti dell'inverter aperti: fermo tutto tranne la bolletta
  if (g.wire) {
    clearEdges();
    g.bill += billRate(g.level, g.fixed, g.total) * billMul(g) * dt;
    if (g.bill >= g.level.budget) { on.lose(); return; }
    updateFx(g, dt);
    return;
  }

  // Progetto con il sole (Livello 5): fermo tutto tranne bolletta e sole
  if (g.solar) {
    clearEdges();
    updateSolar(g, dt);
    g.bill += billRate(g.level, g.fixed, g.total) * billMul(g) * dt;
    if (g.bill >= g.level.budget) { on.lose(); return; }
    updateFx(g, dt);
    return;
  }

  // Tetto (Livello 3): mini-gioco di memoria. La termocamera si accende da sola.
  if (g.roof) {
    clearEdges();
    if (updateRoof(g, dt)) { g.roof = null; on.win(); return; }
    g.bill += billRate(g.level, g.fixed, g.total) * billMul(g) * dt;
    if (g.bill >= g.level.budget) { on.lose(); return; }
    updateFx(g, dt);
    return;
  }

  updatePlayer(g, dt, g.level.viewHeight);
  if (g.level.theme === 'warehouse') updateWarehouse(g, dt);

  // Termocamera: −11%/s accesa, +9%/s spenta, si accende solo sopra il 12%.
  if (edge.thermal && g.level.timed) toast('think', TXT.noThermal, 'Termocamera');
  else if (edge.thermal) {
    if (!g.thermal && g.batt > 12) { g.thermal = true; sfx.cam(); }
    else if (g.thermal) { g.thermal = false; sfx.cam(); }
    else { toast('battery', TXT.battEmpty); sfx.no(); }
  }
  if (g.thermal) { g.batt -= thermalDrain(g) * dt; if (g.batt <= 0) { g.batt = 0; g.thermal = false; toast('battery', TXT.battOut); } }
  else g.batt = Math.min(100, g.batt + 9 * dt);

  if (edge.act) doAction(g);
  clearEdges();
  if (g.tut) updateTutorial(g, dt);

  updateEnemies(g, dt);
  updateHazards(g, dt);
  updateCast(g);
  if (g.level.storage) {
    if (updateStorage(g, dt) === 'win') { on.win(); return; }
  } else if (g.level.timed) {
    const r = updateGarage(g, dt);
    if (r === 'win') { on.win(); return; }
    if (r === 'lose') { on.lose(); return; }
  } else if (updateDoor(g, dt)) { on.win(); return; }

  if (!billPaused(g)) g.bill += billRate(g.level, g.fixed, g.total) * billMul(g) * dt;
  if (g.bill >= g.level.budget) { on.lose(); return; }

  updateBulbs(g);
  updateLeaks(g, dt);
  updateFx(g, dt);
  followCamera(g, dt, vp);
}

/** Limiti verticali della camera: il mondo va da 0 a viewHeight (270). */
function camYRange(g: Game, vp: Viewport) {
  const max = g.level.viewHeight - vp.viewH;
  return max <= 0 ? [max, max] : [0, max];
}

export function followCamera(g: Game, dt: number, vp: Viewport, instant = false) {
  const p = g.p;
  const tx = clamp(p.x - vp.viewW * 0.42 + p.face * 12, 0, Math.max(0, g.level.width - vp.viewW));
  const [lo, hi] = camYRange(g, vp);
  const ty = clamp(p.y + 10 - vp.viewH * 0.58, lo, hi);
  if (instant) { g.cam = tx; g.camY = ty; return; }
  g.cam += (tx - g.cam) * Math.min(1, dt * 6);
  g.camY += (ty - g.camY) * Math.min(1, dt * 5);
}

/** Nel menu la camera scorre piano sul livello. */
export function menuCamera(g: Game, dt: number, vp: Viewport) {
  // pannello "Chiama un collega" aperto: tutto fermo, bolletta compresa
  if (g.helpOpen) { clearEdges(); return; }
  g.time += dt;
  updateHelp(g, dt);
  g.cam = (Math.sin(g.time * 0.15) * 0.5 + 0.5) * Math.min(900, Math.max(0, g.level.width - vp.viewW));
  g.camY = camYRange(g, vp)[1];
  updateBulbs(g);
}
