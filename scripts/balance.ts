// Campagna di bilanciamento: i giocatori simulati giocano centinaia di partite per livello e bravura,
// poi si provano varianti dei numeri (solo in simulazione: il gioco non cambia).
// Uso: npx tsx scripts/balance.ts [partite per combinazione] > report/balance.json
import { writeFileSync, mkdirSync } from 'node:fs';
import { LEVELS } from '../src/level';
import type { LevelData } from '../src/types';
import { SKILLS, playGame, type GameResult } from '../src/dev/sim/bot';

const N = Number(process.argv[2] ?? 300);
const pct = (xs: number[], p: number) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))]; };
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

function summarize(rs: GameResult[]) {
  const wins = rs.filter((r) => r.result === 'win');
  const ev: Record<string, number> = {};
  for (const r of rs) for (const [k, v] of Object.entries(r.events)) ev[k] = (ev[k] ?? 0) + v;
  const per = Object.fromEntries(Object.entries(ev).map(([k, v]) => [k, Math.round((v / rs.length) * 100) / 100]));
  const stuck: Record<string, number> = {};
  for (const r of rs) for (const s of r.stuck) { const k = `${s.what} @ x${Math.round(s.x / 20) * 20} y${Math.round(s.y / 20) * 20}`; stuck[k] = (stuck[k] ?? 0) + 1; }
  const bills = rs.map((r) => r.bill), times = rs.map((r) => r.time);
  const stars = [0, 1, 2, 3].map((s) => rs.filter((r) => r.stars === s && (s > 0 || r.result !== 'win')).length);
  const g = rs.filter((r) => r.garage).map((r) => r.garage!);
  return {
    games: rs.length,
    win: Math.round((wins.length / rs.length) * 1000) / 10,
    results: Object.fromEntries(['win', 'lose', 'stuck', 'timeout'].map((k) => [k, rs.filter((r) => r.result === k).length])),
    bill: { p10: pct(bills, 0.1), p25: pct(bills, 0.25), p50: pct(bills, 0.5), p75: pct(bills, 0.75), p90: pct(bills, 0.9), max: Math.max(...bills) },
    winBill: { p50: pct(wins.map((r) => r.bill), 0.5), p75: pct(wins.map((r) => r.bill), 0.75), p90: pct(wins.map((r) => r.bill), 0.9) },
    time: { p10: pct(times, 0.1), p50: pct(times, 0.5), p90: pct(times, 0.9) },
    stars, eventsPerGame: per,
    stuck: Object.entries(stuck).sort((a, b) => b[1] - a[1]).slice(0, 6),
    garage: g.length ? { charged: { p10: pct(g.map((x) => x.charged), 0.1), p50: pct(g.map((x) => x.charged), 0.5), p90: pct(g.map((x) => x.charged), 0.9) }, missed: mean(g.map((x) => x.missed)), blackouts: mean(g.map((x) => x.blackouts)) } : undefined,
    // tempo medio a cui si arriva al k-esimo spreco risolto (curva di avanzamento)
    progress: (() => { const k = Math.max(...rs.map((r) => r.fixes.length)); return Array.from({ length: k }, (_, i) => Math.round(mean(rs.filter((r) => r.fixes.length > i).map((r) => r.fixes[i])) * 10) / 10); })(),
  };
}

function campaign(L: LevelData, n: number, seed0 = 1) {
  const out: Record<string, ReturnType<typeof summarize>> = {};
  for (const sk of SKILLS) {
    const rs: GameResult[] = [];
    for (let i = 0; i < n; i++) rs.push(playGame(L, sk, seed0 + i * 7919));
    out[sk.name] = summarize(rs);
    process.stderr.write(`L${L.id} ${sk.name}: vittorie ${out[sk.name].win}%  bolletta mediana ${out[sk.name].bill.p50} €  tempo mediano ${out[sk.name].time.p50} s\n`);
  }
  return out;
}

const clone = (L: LevelData) => structuredClone(L) as LevelData;
const t0 = Date.now();
const base = Object.fromEntries(LEVELS.map((L) => [L.id, { name: L.name, budget: L.budget, stars: L.stars, timed: L.timed, campaign: campaign(L, N) }]));

// Varianti: solo simulazione, per misurare l'effetto delle leve sulla difficoltà
const V = Math.max(60, Math.round(N / 3));
const variants: { level: number; label: string; change: string; result: ReturnType<typeof campaign> }[] = [];
const vary = (id: number, label: string, change: string, f: (L: LevelData) => void) => {
  const L = clone(LEVELS[id - 1]); f(L);
  process.stderr.write(`-- variante L${id}: ${label}\n`);
  variants.push({ level: id, label, change, result: campaign(L, V, 100001) });
};
vary(1, 'Bolletta più veloce', 'bolletta 20 + 330 €/s invece di 20 + 230', (L) => { L.bill.waste = 330; });
vary(2, 'Bolletta più veloce', 'bolletta 20 + 330 €/s invece di 20 + 230', (L) => { L.bill.waste = 330; });
vary(3, 'Memoria 4 secondi', 'termocamera sul tetto 4 s invece di 3', (L) => { L.roof!.memorize = 4; });
vary(3, 'Budget 36.000 €', 'budget 36.000 € invece di 32.000', (L) => { L.budget = 36000; });
vary(4, 'Contatore 40 kW', 'contatore da 40 kW invece di 50', (L) => { L.timed!.limit = 40; });
vary(4, 'Partenze anticipate', 'ogni auto resta il 25% in meno', (L) => { L.cars!.forEach((c) => (c.stay = Math.round(c.stay * 0.75))); });
vary(4, 'Ricarica più lenta', 'velocità di ricarica 0,18 %/s per kW invece di 0,25', (L) => { L.timed!.rate = 0.18; });
vary(4, 'Tutto insieme', '40 kW + partenze −25% + ricarica 0,18', (L) => { L.timed!.limit = 40; L.cars!.forEach((c) => (c.stay = Math.round(c.stay * 0.75))); L.timed!.rate = 0.18; });

mkdirSync('report', { recursive: true });
const report = { generated: new Date().toISOString(), gamesPerCombo: N, variantGames: V, seconds: Math.round((Date.now() - t0) / 1000), skills: SKILLS.map((s) => s.name), base, variants };
writeFileSync('report/balance.json', JSON.stringify(report, null, 1));
process.stderr.write(`fatto in ${report.seconds} s\n`);
