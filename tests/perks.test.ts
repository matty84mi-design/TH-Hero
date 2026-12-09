import '../src/dev/fakeDom';
import { describe, expect, it } from 'vitest';
import { LEVELS, createGame } from '../src/level';
import { CHARACTERS, FORCES } from '../src/characters';
import { has, speedMul, jumpMul, thermalDrain, quizTime, hitCost, chargeMul, billMul } from '../src/perks';
import { updateEnemies } from '../src/entities/plug';
import { updateHazards, moverBox } from '../src/entities/hazards';
import { callHelp, suggested } from '../src/entities/help';
import { updateHelp } from '../src/entities/help';
import { cameosOf } from '../src/entities/cast';

const g = (id: string | null, lv = 0) => createGame(LEVELS[lv], id);

describe('personaggi e punti di forza', () => {
  it('14 colleghi, nomi unici, ogni punto di forza usato', () => {
    expect(CHARACTERS).toHaveLength(14);
    expect(new Set(CHARACTERS.map((c) => c.id)).size).toBe(14);
    expect(new Set(CHARACTERS.map((c) => c.force))).toEqual(new Set(Object.keys(FORCES)));
  });
  it('senza personaggio (bot, test) nessun bonus', () => {
    const x = g(null);
    expect([speedMul(x), jumpMul(x), thermalDrain(x), quizTime(x, 10), hitCost(x, 300), chargeMul(x), billMul(x)]).toEqual([1, 1, 11, 10, 300, 1, 1]);
  });
  it('ogni punto di forza fa quello che promette', () => {
    expect(speedMul(g('sanju'))).toBeCloseTo(1.12);
    expect(jumpMul(g('marco')) ** 2).toBeCloseTo(1.1);
    expect(thermalDrain(g('matty'))).toBe(5.5);
    expect(quizTime(g('raf'), 10)).toBe(15);
    expect(hitCost(g('gio'), 300)).toBe(150);
    expect(chargeMul(g('gigi'))).toBeCloseTo(1.15);
    expect(billMul(g('mary'))).toBeCloseTo(0.9);
    expect(has(g('luca'), 'velocista')).toBe(true);
  });
  it('Luca disintegra le spine al contatto, senza pagare', () => {
    const x = g('luca'), e = x.enemies[0];
    x.p.x = e.x; x.p.y = e.y - 4; x.p.vy = 0;
    updateEnemies(x, 0.016);
    expect(e.dead).toBe(true); expect(x.bill).toBe(0);
  });
  it('Luca disintegra la sedia che rotola; Giò paga la metà', () => {
    const a = g('luca', 1), m = a.movers[0], b = moverBox(m);
    a.p.x = b.x; a.p.y = b.y; updateHazards(a, 0.016);
    expect(a.movers).toHaveLength(1); expect(a.bill).toBe(0);
    const c = g('gio', 1), m2 = c.movers[0], b2 = moverBox(m2);
    c.p.x = b2.x; c.p.y = b2.y; updateHazards(c, 0.016);
    expect(c.bill).toBe(150);
  });
  it('chiama un collega: una volta, 20 secondi, poi finisce', () => {
    const x = g('matty', 3);
    const ids = suggested(x);
    expect(ids).toHaveLength(3); expect(ids).not.toContain('matty');
    expect(ids[0] === 'gigi' || ids[0] === 'marty').toBe(true); // nel parcheggio serve la mobilità
    callHelp(x, ids[0]);
    expect(chargeMul(x)).toBeCloseTo(1.15); expect(x.helpUsed).toBe(true);
    updateHelp(x, 21);
    expect(chargeMul(x)).toBe(1);
    callHelp(x, 'mary'); expect(x.help!.id).toBe(ids[0]); // non si richiama
  });
  it('il cameo non è mai il personaggio che gioca', () => {
    expect(cameosOf(g('sanju'))[0].id).toBe('matty');
    expect(cameosOf(g('gigi'))[0].id).toBe('sanju');
  });
});
