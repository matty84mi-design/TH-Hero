import { LEVELS } from '../src/level';
import { SKILLS, playGame } from '../src/dev/sim/bot';
const lv = Number(process.argv[2] ?? 1) - 1, sk = SKILLS.find((s) => s.name === (process.argv[3] ?? 'medio'))!;
const t0 = Date.now();
const r = playGame(LEVELS[lv], sk, Number(process.argv[4] ?? 1));
console.log(JSON.stringify(r), `${((Date.now() - t0) / 1000).toFixed(1)}s`);
