// Estrae i dati del Livello 1 dal prototipo, per garantire numeri identici.
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('../prototype/watt-hero.html', import.meta.url), 'utf8');
const grab = (re) => { const m = src.match(re); if (!m) throw new Error('non trovato: ' + re); return m[1]; };
const LW = 3520;
const ev = (s) => Function('LW', 'return (' + s + ')')(LW);
const plats = ev(grab(/const PLATS=(\[[\s\S]*?\n\]);/));
const grounds = ev(grab(/const GROUNDS=(\[.*?\]);/));
const pits = ev(grab(/const PITS=(\[.*?\]);/));
const signs = ev(grab(/const SIGNS=(\[.*?\]);/));
const door = ev(grab(/const DOOR=(\{.*?\});/));
const bulbs = ev(grab(/bulbs:(\[.*?\])\.map/));
const panels = ev(grab(/panels:(\[.*?\])\.map/));
const leaks = ev(grab(/leaks:(\[.*?\])\.map/));
const ghosts = ev(grab(/ghosts:(\[.*?\])\.map/));
const level = {
  id: 1,
  name: 'Spreconi S.p.A.',
  motto: '«Consumiamo con passione dal 1974»',
  width: LW, ground: 240, viewHeight: 270,
  budget: 30000,
  stars: { three: 14000, two: 21000 },
  bill: { base: 20, waste: 230 },
  start: { x: 40, y: 200 },
  grounds: grounds.map(([a, b]) => ({ from: a, to: b })),
  pits: pits.map(([x, w]) => ({ x, w })),
  platforms: plats.map(([type, x, y, w, h]) => ({ type, x, y, w, h })),
  signs: signs.map(([x, text]) => ({ x, text })),
  door,
  bulbs: bulbs.map(([x, y]) => ({ x, y })),
  panels: panels.map(([x, hot]) => ({ x, y: 206, hot })),
  leaks: leaks.map(([x, y]) => ({ x, y })),
  enemies: ghosts.map(([x, min, max]) => ({ type: 'plug', x, y: 222, min, max })),
};
writeFileSync(new URL('../src/levels/level-1.json', import.meta.url), JSON.stringify(level, null, 2) + '\n');
console.log('piattaforme', level.platforms.length, 'lampadine', level.bulbs.length, 'quadri', level.panels.length, 'perdite', level.leaks.length, 'nemici', level.enemies.length);
