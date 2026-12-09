import type { BatMode, Game, LevelData, Storage, StorageData } from '../types';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { toast } from '../ui/island';
import { TXT } from '../ui/messages';
import { billMul, hitCost } from '../perks';

// Livello 6: una giornata in `duration` secondi. La bolletta paga l'energia presa dalla rete al prezzo dell'ora.
// Leva CARICA: la batteria assorbe `power` kW (più carico in rete). Leva SCARICA: la batteria copre fino a `power` kW.
// Se la potenza dalla rete supera il contratto (`limit`) scatta: +tripCost € e qualche secondo di tregua.

/** Ore della giornata (0-24) al tempo t. */
export const hourAt = (S: StorageData, t: number) => Math.min(24, (t / S.duration) * 24);
const lerp24 = (v: number[], h: number) => { const i = Math.floor(h) % 24, f = h - Math.floor(h); return v[i] + (v[(i + 1) % 24] - v[i]) * f; };
export const priceAt = (S: StorageData, h: number) => lerp24(S.prices, h);
export const loadAt = (S: StorageData, h: number) => lerp24(S.load, h);
export const clock = (h: number) => { const m = Math.floor(h * 60) % 1440; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };

/** Un passo della batteria e della rete (funzione pura, la usa anche la simulazione). Ritorna € di energia e se è scattato. */
export function stepStorage(S: StorageData, b: Storage, t: number, dt: number) {
  const h = hourAt(S, t), load = loadAt(S, h), hours = (dt * 24) / S.duration;
  let bat = 0;
  if (b.mode === 'charge' && b.soc < S.capacity) bat = Math.min(S.power, (S.capacity - b.soc) / S.efficiency / hours);
  if (b.mode === 'discharge' && b.soc > 0) bat = -Math.min(S.power, b.soc / hours, load);
  b.soc = Math.max(0, Math.min(S.capacity, b.soc + (bat > 0 ? bat * S.efficiency : bat) * hours));
  b.grid = load + bat;
  const euro = (b.grid * hours * priceAt(S, h)) / 1000 * S.scale;
  b.tripCd = Math.max(0, b.tripCd - dt);
  const trip = b.grid > S.limit && b.tripCd <= 0;
  if (trip) { b.trips++; b.tripCd = S.tripCooldown; }
  const hi = Math.floor(h);
  if (hi < 24 && !b.hourly[hi]) b.hourly[hi] = { price: priceAt(S, h), load, grid: b.grid, mode: b.mode }; // un campione per ora
  return { euro, trip };
}

export function updateStorage(g: Game, dt: number): 'win' | null {
  const S = g.level.storage, b = g.bat; if (!S || !b) return null;
  const was = b.mode, { euro, trip } = stepStorage(S, b, g.time, dt);
  g.bill += euro * billMul(g);
  if (trip) {
    const cost = hitCost(g, S.tripCost); // Sicurezza: anche lo scatto costa la metà
    g.bill += cost; sfx.hurt();
    floatText(g, S.container.x + S.container.w / 2, S.container.y - 8, `+${cost} €`, '#ff6b6b');
    toast('blackout', TXT.storageTrip(Math.round(b.grid), S.limit), 'Scatto!');
  }
  if (was === 'charge' && b.soc >= S.capacity - 0.5) { b.mode = 'idle'; toast('battery', TXT.storageFull, 'Batteria piena'); }
  if (was === 'discharge' && b.soc <= 0.5) { b.mode = 'idle'; toast('battery', TXT.storageEmpty, 'Batteria vuota'); }
  return g.time >= S.duration ? 'win' : null;
}

/** Tirare una leva: CARICA o SCARICA; tirare di nuovo la stessa la mette a riposo. */
export function pullLever(g: Game, which: Exclude<BatMode, 'idle'>) {
  const b = g.bat, S = g.level.storage; if (!b || !S) return;
  b.mode = b.mode === which ? 'idle' : which; sfx.cam();
  const L = which === 'charge' ? S.charge : S.discharge;
  burst(g, L.x, L.y + 8, which === 'charge' ? '#34C759' : '#FF9F0A', 14, 70);
  toast('battery', b.mode === 'idle' ? TXT.storageIdle : which === 'charge' ? TXT.storageCharge : TXT.storageDischarge, b.mode === 'idle' ? 'Batteria a riposo' : which === 'charge' ? 'Carica' : 'Scarica');
}

/** Giornata senza toccare le leve: la bolletta "senza batteria", per il confronto finale. */
export function dayWithout(L: LevelData) {
  const S = L.storage!, b: Storage = { mode: 'idle', soc: 0, grid: 0, trips: 0, tripCd: 0, hourly: [] };
  let bill = 0; const dt = 1 / 60;
  for (let t = 0; t < S.duration; t += dt) { const r = stepStorage(S, b, t, dt); bill += r.euro + (r.trip ? S.tripCost : 0); }
  return { bill: Math.round(bill), trips: b.trips };
}
