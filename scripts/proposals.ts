// Proposte di bilanciamento calcolate dai dati dei bot, poi verificate rigiocando con i numeri proposti.
// Il gioco NON cambia: le proposte finiscono in report/proposals.json e vanno approvate a mano.
// Uso: npx tsx scripts/proposals.ts [partite per bravura]
import { readFileSync, writeFileSync } from 'node:fs';
import { LEVELS } from '../src/level';
import type { LevelData } from '../src/types';
import { SKILLS, playGame } from '../src/dev/sim/bot';

const N = Number(process.argv[2] ?? 150);
const B = JSON.parse(readFileSync('report/balance.json', 'utf8'));
const up = (v: number, step: number) => Math.ceil(v / step) * step;

type Proposal = { level: number; name: string; current: Record<string, number | string>; proposed: Record<string, number | string>; why: string[] };
const proposals: Proposal[] = [];

for (const L of LEVELS) {
  const c = B.base[L.id].campaign;
  if (L.timed) {
    proposals.push({
      level: L.id, name: L.name,
      current: { 'stelle': 'dalla bolletta (3★ < 15.000 €)', 'contatore': `${L.timed.limit} kW` },
      proposed: { 'stelle': 'dalle auto cariche: 3★ = 10, 2★ = 9, 1★ = 8', 'contatore': '45 kW' },
      why: [
        `La bolletta finale è quasi uguale per tutti (medio ed esperto: ${c.medio.bill.p50} € in tutte le partite): dipende da quando partono le auto, non da come giochi. Le stelle oggi non premiano la bravura.`,
        `Con 50 kW anche il principiante che attacca tutto senza guardare vince il ${c.principiante.win}% delle volte; a 40 kW scende allo 0%. 45 kW è la via di mezzo da provare.`,
      ],
    });
    continue;
  }
  const three = up(c.esperto.winBill.p75 * 1.1, 500);
  const two = Math.max(three + 1500, up(c.medio.winBill.p75 * 1.1, 500));
  const budget = Math.max(two + 4000, up(c.principiante.bill.p90 * 1.2, 1000));
  proposals.push({
    level: L.id, name: L.name,
    current: { budget: L.budget, '3★ sotto': L.stars.three, '2★ sotto': L.stars.two },
    proposed: { budget, '3★ sotto': three, '2★ sotto': two },
    why: [
      `3★ = bolletta di un esperto (75° percentile ${c.esperto.winBill.p75} €) + 10%.`,
      `2★ = bolletta di un giocatore medio (75° percentile ${c.medio.winBill.p75} €) + 10%.`,
      `Budget = principiante molto lento (90° percentile ${c.principiante.bill.p90} €) + 20%: quasi tutti arrivano in fondo, ma il budget torna a contare.`,
    ],
  });
}

// Verifica: si rigioca con i numeri proposti (solo in simulazione)
const verify: Record<string, Record<string, { win: number; stars: number[] }>> = {};
const apply = (L: LevelData, p: Proposal) => {
  const M = structuredClone(L) as LevelData;
  if (M.timed) M.timed.limit = 45;
  else { M.budget = p.proposed.budget as number; M.stars = { three: p.proposed['3★ sotto'] as number, two: p.proposed['2★ sotto'] as number }; }
  return M;
};
for (const p of proposals) {
  const L = LEVELS[p.level - 1], M = apply(L, p);
  verify[p.level] = {};
  for (const sk of SKILLS) {
    let win = 0; const stars = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) {
      const r = playGame(M, sk, 500001 + i * 7919);
      if (r.result === 'win') win++;
      // nel Livello 4 le stelle proposte vengono dalle auto cariche
      const s = M.timed ? (r.result === 'win' ? (r.garage!.charged >= 10 ? 3 : r.garage!.charged >= 9 ? 2 : 1) : 0) : r.stars;
      stars[s]++;
    }
    verify[p.level][sk.name] = { win: Math.round((win / N) * 1000) / 10, stars };
    process.stderr.write(`verifica L${p.level} ${sk.name}: vittorie ${verify[p.level][sk.name].win}%  stelle 0/1/2/3 = ${stars.join('/')}\n`);
  }
}
writeFileSync('report/proposals.json', JSON.stringify({ games: N, proposals, verify }, null, 1));
