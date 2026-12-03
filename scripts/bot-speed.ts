import { LEVELS } from '../src/level';
import { SKILLS, playGame } from '../src/dev/sim/bot';
for (const [li, L] of LEVELS.entries()) for (const sk of SKILLS) {
  const t0 = Date.now(); const rs = [1, 2, 3].map((s) => playGame(L, sk, s));
  console.log(li + 1, sk.name, rs.map((r) => `${r.result} ${r.time}s ${r.bill}€ ${r.stars}*`).join(' | '), `${((Date.now() - t0) / 3000).toFixed(1)}s/partita`);
}
