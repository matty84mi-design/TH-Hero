// Prova automatica: avvia il gioco in un browser, gioca i Livelli 1-7 fino alla fine e cerca errori in console.
// Uso: npm run build && npm run smoke   (richiede Playwright installato)
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const root = new URL('../dist/', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  try { const p = join(root, req.url === '/' ? 'index.html' : req.url.split('?')[0]); res.setHeader('content-type', types[extname(p)] || 'application/octet-stream'); res.end(await readFile(p)); }
  catch { res.statusCode = 404; res.end(); }
}).listen(4173);

const out = process.argv[2] || 'shots';
const browser = await chromium.launch();
const errors = [];
async function run(name, ctxOpts, level = 0) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/Failed to load resource/.test(m.text())) errors.push(`[${name}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto('http://localhost:4173/'); await page.waitForTimeout(300); await page.keyboard.press('Enter'); await page.waitForTimeout(200); if (await page.isVisible('#pick.show')) await page.click('#pickGo'); // copertina e scelta del PM
  await page.waitForTimeout(800);
  if (level) await page.evaluate((i) => window.__wattHero.chooseLevel(i), level);
  await page.screenshot({ path: `${out}/${name}-1-menu.png` });
  if (level) await page.evaluate((i) => window.__wattHero.start(i), level); else await page.click('#startBtn');
  const key = async (k, ms) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); };
  await key('ArrowRight', 900);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${name}-2-gioco.png` });
  await page.keyboard.press('KeyT'); await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${name}-3-termocamera.png` });
  await page.keyboard.press('KeyT');

  // Ripara tutto teletrasportando il giocatore davanti a ogni spreco (verifica la logica, non i salti: quelli li verifica npm test).
  const press = async (code) => { await page.keyboard.down(code); await page.waitForTimeout(60); await page.keyboard.up(code); await page.waitForTimeout(60); };
  // invulnerabile durante il teletrasporto: sedie e spine non devono spingerlo via dallo spreco (i colpi li provano i test)
  const goTo = (x, y) => page.evaluate(([x, y]) => { const g = window.__wattHero.game; g.p.x = x - 6; g.p.y = y; g.p.vx = g.p.vy = 0; g.p.inv = 2; }, [x, y]).then(() => page.waitForTimeout(150));
  const G = () => page.evaluate(() => { const g = window.__wattHero.game; return { bulbs: g.bulbs.map((b) => [b.x, b.y]), leaks: g.leaks.map((l) => [l.x, l.y]), hot: g.panels.filter((q) => q.hot).map((q) => [q.x, q.y]), meters: g.meters.map((m) => [m.x, m.y, m.data.circuits.findIndex((c) => c.waste)]) }; });
  const w = await G();
  for (const [x, y] of w.bulbs) { await goTo(x, y - 8); await press('KeyE'); }
  for (const [x, y] of w.leaks) { await goTo(x, y - 10); await press('KeyE'); }
  for (const [x, y] of w.hot) { await goTo(x + 12, y); await press('KeyT'); await press('KeyE'); await press('KeyT'); }
  const quiz = {};
  for (const [n, [x, y, right]] of w.meters.entries()) {
    await goTo(x + 12, y); await press('KeyE');
    quiz.opened = (quiz.opened ?? 0) + (await page.isVisible('#quiz.show') ? 1 : 0);
    if (n === 0) {
      // tempo scaduto: la scheda si chiude e costa 200 €
      const b0 = await page.evaluate(() => window.__wattHero.game.bill);
      await page.waitForTimeout(11800);
      quiz.timeoutClosed = !(await page.isVisible('#quiz.show'));
      quiz.timeoutCost = Math.round((await page.evaluate(() => window.__wattHero.game.bill)) - b0);
      await press('KeyE');
    }
    if (n === 1) {
      // risposta sbagliata: +200 € e la scheda resta aperta
      const wrong = right === 0 ? 1 : 0;
      const b0 = await page.evaluate(() => window.__wattHero.game.bill);
      await page.click(`#quizRows button[data-i="${wrong}"]`); await page.click('#quizGo'); await page.waitForTimeout(150);
      quiz.wrongStaysOpen = await page.isVisible('#quiz.show');
      quiz.wrongCost = Math.round((await page.evaluate(() => window.__wattHero.game.bill)) - b0);
      await page.screenshot({ path: `${out}/${name}-5-lettura-errore.png` });
    }
    if (n === 2) { await page.screenshot({ path: `${out}/${name}-5-lettura.png` }); }
    await page.click(`#quizRows button[data-i="${right}"]`); await page.click('#quizGo'); await page.waitForTimeout(150);
  }
  if (w.meters.length) quiz.allClosed = !(await page.isVisible('#quiz.show'));
  const fixAll = await page.evaluate(() => { const g = window.__wattHero.game; return { fixed: g.fixed, total: g.total, bill: Math.round(g.bill) }; });
  await page.evaluate(async () => { const g = window.__wattHero.game; g.p.x = g.level.door.x + 8; g.p.y = 200; await new Promise((r) => setTimeout(r, 600)); });
  const state = await page.evaluate(() => window.__wattHero.game.state);
  await page.screenshot({ path: `${out}/${name}-4-fine.png` });
  await ctx.close();
  return { ...fixAll, state, ...(w.meters.length ? { quiz } : {}) };
}


async function runRoof(name, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/Failed to load resource/.test(m.text())) errors.push(`[${name}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto('http://localhost:4173/'); await page.waitForTimeout(300); await page.keyboard.press('Enter'); await page.waitForTimeout(200); if (await page.isVisible('#pick.show')) await page.click('#pickGo'); // copertina e scelta del PM
  await page.waitForTimeout(800);
  await page.evaluate(() => { window.__wattHero.chooseLevel(2); });
  await page.screenshot({ path: `${out}/${name}-1-menu.png` });
  await page.evaluate(() => window.__wattHero.start(2));
  await page.waitForTimeout(500);
  const ev = (f, a) => page.evaluate(f, a);
  const lockedBefore = await ev(() => window.__wattHero.game.ramps[0].locked);
  // prova la sbarra: senza DPI la prima rampa non regge
  await page.screenshot({ path: `${out}/${name}-2-piano-terra.png` });
  // componenti dell'inverter, poi collegamenti al quadro
  const comps = await ev(() => window.__wattHero.game.comps.map((c) => [c.x, c.y]));
  for (const [x, y] of comps) { await ev(([x, y]) => { const g = window.__wattHero.game; g.p.x = x - 6; g.p.y = y - 12; g.p.vx = g.p.vy = 0; }, [x, y]); await page.waitForTimeout(250); }
  const I = await ev(() => window.__wattHero.game.level.install);
  await ev(([x, y]) => { const g = window.__wattHero.game; g.p.x = x + 9; g.p.y = 690; g.p.vx = g.p.vy = 0; }, [I.x, I.y]);
  await page.waitForTimeout(300);
  await page.keyboard.down('KeyE'); await page.waitForTimeout(60); await page.keyboard.up('KeyE'); await page.waitForTimeout(200);
  const wire = { opened: await page.isVisible('#wire.show') };
  const bill = () => ev(() => window.__wattHero.game.bill);
  let b0 = await bill();
  await page.click('#wireCables button[data-c="0"]');                       // cavo toccato con l'impianto in tensione
  wire.liveCost = Math.round((await bill()) - b0);
  await page.click('#wireIso');                                              // apri il sezionatore
  await page.click('#wireCables button[data-c="0"]');
  b0 = await bill();
  await page.click('#wireTerms button[data-t="1"]');                        // morsetto sbagliato
  wire.wrongCost = Math.round((await bill()) - b0);
  await page.screenshot({ path: `${out}/${name}-2b-collegamenti.png` });
  for (let c = 0; c < 4; c++) { await page.click(`#wireCables button[data-c="${c}"]`); await page.click(`#wireTerms button[data-t="${c}"]`); }
  await page.click('#wireIso');                                              // chiudi e accendi
  await page.waitForTimeout(200);
  wire.closed = !(await page.isVisible('#wire.show'));
  const after = await ev(() => { const g = window.__wattHero.game; return { gear: Object.values(g.gear).every(Boolean), locked: g.ramps[0].locked, installed: g.installed }; });
  await page.screenshot({ path: `${out}/${name}-2c-armadietto.png` });
  // a metà salita, aspettando le bobine
  await ev(() => { const g = window.__wattHero.game; g.p.x = 420; g.p.y = 540; g.p.vx = g.p.vy = 0; g.p.inv = 99; });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${out}/${name}-3-salita.png` });
  const reels = await ev(() => window.__wattHero.game.reels.length);
  // al tetto
  await ev(() => { const g = window.__wattHero.game; g.p.inv = 0; g.p.x = 30; g.p.y = 290; g.p.vx = g.p.vy = 0; });
  await page.waitForTimeout(400);
  const roof = { entered: await page.isVisible('#roof.show') };
  for (let round = 0; round < 4; round++) {
    // la termocamera si accende da sola dopo il "Pronti…"
    await page.waitForTimeout(round === 0 ? 1700 : 2200);
    if (round === 0) await page.screenshot({ path: `${out}/${name}-4-tetto-ir.png` });
    roof['irPhase' + round] = await ev(() => window.__wattHero.game.roof?.phase);
    await page.waitForTimeout(3600);
    roof['tapPhase' + round] = await ev(() => window.__wattHero.game.roof?.phase);
    const hot = await ev(() => window.__wattHero.game.roof.hot);
    roof['hot' + round] = hot.length;
    if (round === 0) {
      const wrong = [...Array(24).keys()].find((i) => !hot.includes(i));
      const b0 = await ev(() => window.__wattHero.game.bill);
      await page.click(`#roofGrid button[data-i="${wrong}"]`);
      roof.wrongCost = Math.round((await ev(() => window.__wattHero.game.bill)) - b0);
      await page.click(`#roofGrid button[data-i="${hot[0]}"]`);
      await page.screenshot({ path: `${out}/${name}-5-tetto-tocca.png` });
      for (const i of hot.slice(1)) await page.click(`#roofGrid button[data-i="${i}"]`);
    } else for (const i of hot) await page.click(`#roofGrid button[data-i="${i}"]`);
    await page.waitForTimeout(1900);
  }
  const state = await ev(() => { const g = window.__wattHero.game; return { state: g.state, fixed: g.fixed, total: g.total, bill: Math.round(g.bill) }; });
  await page.screenshot({ path: `${out}/${name}-6-fine.png` });
  await ctx.close();
  return { lockedBefore, wire, ...after, reels, roof, ...state };
}


async function runGarage(name, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/Failed to load resource/.test(m.text())) errors.push(`[${name}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto('http://localhost:4173/'); await page.waitForTimeout(300); await page.keyboard.press('Enter'); await page.waitForTimeout(200); if (await page.isVisible('#pick.show')) await page.click('#pickGo'); // copertina e scelta del PM
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__wattHero.chooseLevel(3));
  await page.screenshot({ path: `${out}/${name}-1-menu.png` });
  // il bot: si teletrasporta davanti all'auto e preme E (stessa azione del tasto spina)
  const plug = (i) => page.evaluate(async (i) => {
    const g = window.__wattHero.game, s = g.spots[i], w = (ms) => new Promise((r) => setTimeout(r, ms));
    g.p.x = s.x - 6; g.p.y = s.y - 20; g.p.vx = g.p.vy = 0; await w(60);
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })); await w(50); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' })); await w(50);
  }, i);
  const state = () => page.evaluate(() => { const g = window.__wattHero.game; return { t: g.time, state: g.state, power: g.power, blackout: g.blackout, bill: g.bill, limit: g.level.timed.limit, target: g.level.timed.target,
    spots: g.spots.map((s) => ({ kw: s.kw, plugged: s.plugged, car: s.car >= 0 && g.cars[s.car].state === 'park' ? { b: g.cars[s.car].battery, left: g.cars[s.car].left } : null })), charged: g.charged, missed: g.missed }; });

  // 1) contatore: 4 auto insieme superano i 50 kW
  await page.evaluate(() => window.__wattHero.start(3));
  let st; do { await page.waitForTimeout(500); st = await state(); } while (st.spots.filter((s) => s.car).length < 4 && st.t < 40);
  const b0 = st.bill;
  for (const [i, s] of st.spots.entries()) if (s.car) await plug(i);
  await page.waitForTimeout(400);
  st = await state();
  const trip = { blackout: st.blackout > 0, cost: Math.round(st.bill - b0) };
  await page.screenshot({ path: `${out}/${name}-3-blackout.png` });

  // 2) turno completo con una strategia sensata
  await page.evaluate(() => window.__wattHero.start(3));
  let shot = false;
  for (;;) {
    st = await state();
    if (st.state !== 'play') break;
    if (st.blackout <= 0) {
      for (const [i, s] of st.spots.entries()) if (s.plugged && s.car && s.car.b >= st.target) await plug(i);   // stacca chi è carico
      st = await state();
      let pw = st.spots.reduce((a, s) => a + (s.plugged && s.car && s.car.b < 100 ? s.kw : 0), 0);
      const todo = st.spots.map((s, i) => ({ s, i })).filter(({ s }) => s.car && !s.plugged && s.car.b < st.target).sort((a, b) => a.s.car.left - b.s.car.left);
      for (const { s, i } of todo) if (pw + s.kw <= st.limit) { await plug(i); pw += s.kw; }
    }
    if (!shot && st.t > 30) { await page.screenshot({ path: `${out}/${name}-2-turno.png` }); shot = true; }
    await page.waitForTimeout(250);
  }
  await page.screenshot({ path: `${out}/${name}-4-fine.png` });
  await ctx.close();
  return { trip, state: st.state, charged: st.charged, missed: st.missed, bill: Math.round(st.bill) };
}


async function runSolar(name, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/Failed to load resource/.test(m.text())) errors.push(`[${name}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto('http://localhost:4173/'); await page.waitForTimeout(300); await page.keyboard.press('Enter'); await page.waitForTimeout(200); if (await page.isVisible('#pick.show')) await page.click('#pickGo'); // copertina e scelta del PM
  await page.waitForTimeout(800);
  await page.evaluate(() => { window.__wattHero.chooseLevel(4); window.__wattHero.start(4); });
  const ev = (f, a) => page.evaluate(f, a);
  const press = async (code) => { await page.keyboard.down(code); await page.waitForTimeout(60); await page.keyboard.up(code); await page.waitForTimeout(60); };
  const goTo = (x, y) => ev(([x, y]) => { const g = window.__wattHero.game; g.p.x = x - 6; g.p.y = y; g.p.vx = g.p.vy = 0; }, [x, y]).then(() => page.waitForTimeout(250));
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(700); await page.keyboard.up('ArrowRight'); await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${name}-1-tetti.png` });
  // caduta nel cortile: +300 €
  const b0 = await ev(() => window.__wattHero.game.bill);
  await goTo(665, 150); await page.waitForTimeout(1500);
  const yardCost = Math.round((await ev(() => window.__wattHero.game.bill)) - b0);
  const hot = await ev(() => window.__wattHero.game.panels.filter((q) => q.hot).map((q) => [q.x, q.y]));
  for (const [x, y] of hot) { await goTo(x + 12, y); await press('KeyT'); await press('KeyE'); await press('KeyT'); }
  const sites = await ev(() => window.__wattHero.game.sites.map((s) => [s.x, s.y]));
  const res = { yardCost, opened: 0, sunPhase: false, blockedDuringSun: false, wrongCost: 0, wrongStaysOpen: false, approved: 0 };
  for (const [n, [x, y]] of sites.entries()) {
    await goTo(x, y + 4); await press('KeyE');
    if (await page.isVisible('#solar.show')) res.opened++;
    await page.waitForTimeout(2500);
    if (n === 0) {
      res.sunPhase = (await ev(() => window.__wattHero.game.solar?.phase)) === 'sun';
      await page.screenshot({ path: `${out}/${name}-2-sole.png` });
      await page.click('#solarSvg [data-i="0"]', { force: true });
      res.blockedDuringSun = (await ev(() => window.__wattHero.game.solar.placed.length)) === 0;
    }
    await page.waitForTimeout(4200);
    const pick = await ev(() => { const g = window.__wattHero.game, S = g.solar.site.data, y = window.__wattHero.yields(S);
      const sud = y.map((v, i) => ({ v, i })).filter((o) => o.v >= 0 && window.__wattHero.falda(S, o.i) === 0);
      return { worst: [...sud].sort((a, b) => a.v - b.v).slice(0, S.need).map((o) => o.i), best: [...sud].sort((a, b) => b.v - a.v).slice(0, S.need).map((o) => o.i) }; });
    const tap = async (i) => { await page.click(`#solarSvg [data-i="${i}"]`); await page.waitForTimeout(40); };
    if (n === 0) {
      for (const i of pick.worst) await tap(i);
      await page.screenshot({ path: `${out}/${name}-3-posa.png` });
      const b1 = await ev(() => window.__wattHero.game.bill);
      await page.click('#solarOk'); await page.waitForTimeout(150);
      res.wrongCost = Math.round((await ev(() => window.__wattHero.game.bill)) - b1);
      res.wrongStaysOpen = await page.isVisible('#solar.show');
      for (const i of pick.worst) await tap(i);
    }
    for (const i of pick.best) await tap(i);
    await page.click('#solarOk'); await page.waitForTimeout(400);
    if (n === 0) await page.screenshot({ path: `${out}/${name}-4-approvato.png` });
    await page.waitForTimeout(1800);
    if (!(await page.isVisible('#solar.show'))) res.approved++;
  }
  const fix = await ev(() => { const g = window.__wattHero.game; return { fixed: g.fixed, total: g.total, bill: Math.round(g.bill) }; });
  await ev(async () => { const g = window.__wattHero.game; g.p.x = g.level.door.x + 8; g.p.y = 200; await new Promise((r) => setTimeout(r, 600)); });
  const state = await ev(() => window.__wattHero.game.state);
  const nextTxt = await page.textContent('#nextBtn');
  await page.screenshot({ path: `${out}/${name}-5-fine.png` });
  await ctx.close();
  return { ...res, ...fix, state, nextTxt };
}

async function runStorage(name, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/Failed to load resource/.test(m.text())) errors.push(`[${name}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto('http://localhost:4173/'); await page.waitForTimeout(300); await page.keyboard.press('Enter'); await page.waitForTimeout(200); if (await page.isVisible('#pick.show')) await page.click('#pickGo');
  await page.evaluate(() => { window.__wattHero.chooseLevel(5); window.__wattHero.start(5); });
  const ev = (f, a) => page.evaluate(f, a);
  const press = async (code) => { await page.keyboard.down(code); await page.waitForTimeout(60); await page.keyboard.up(code); await page.waitForTimeout(80); };
  const goTo = (x, y) => ev(([x, y]) => { const g = window.__wattHero.game; g.p.x = x - 6; g.p.y = y; g.p.vx = g.p.vy = 0; g.p.inv = 2; }, [x, y]).then(() => page.waitForTimeout(250));
  const S = await ev(() => window.__wattHero.game.level.storage);
  const res = {};
  await goTo(S.charge.x, S.charge.y + 2); await press('KeyE');
  res.charge = await ev(() => window.__wattHero.game.bat.mode);
  await page.waitForTimeout(1500);
  res.socUp = await ev(() => window.__wattHero.game.bat.soc) > S.capacity * S.soc0;
  await page.screenshot({ path: `${out}/${name}-1-carica.png` });
  await goTo(S.discharge.x, S.discharge.y + 2); await press('KeyE');
  res.discharge = await ev(() => window.__wattHero.game.bat.mode);
  res.hud = await page.textContent('#batMode');
  // il picco delle 18 senza batteria: scatto
  await ev(() => { const g = window.__wattHero.game; g.bat.mode = 'idle'; g.time = g.level.storage.duration * 18 / 24; });
  const b0 = await ev(() => window.__wattHero.game.bill); await page.waitForTimeout(400);
  res.trips = await ev(() => window.__wattHero.game.bat.trips); res.tripCost = Math.round((await ev(() => window.__wattHero.game.bill)) - b0);
  await page.screenshot({ path: `${out}/${name}-2-picco.png` });
  // fine giornata: riepilogo con il grafico, poi la premiazione
  await ev(() => { const g = window.__wattHero.game; g.time = g.level.storage.duration - 0.2; });
  await page.waitForTimeout(800);
  res.state = await ev(() => window.__wattHero.game.state);
  res.chart = await page.isVisible('#end .dayChart');
  res.nextTxt = await page.textContent('#nextBtn');
  await page.screenshot({ path: `${out}/${name}-3-fine-giornata.png` });
  await ctx.close();
  return res;
}

async function runPitch(name, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto('http://localhost:4173/'); await page.waitForTimeout(300); await page.keyboard.press('Enter'); await page.waitForTimeout(200); if (await page.isVisible('#pick.show')) await page.click('#pickGo');
  await page.evaluate(() => { window.__wattHero.chooseLevel(6); window.__wattHero.start(6); });
  const ev = (f, a) => page.evaluate(f, a);
  const press = async (code) => { await page.keyboard.down(code); await page.waitForTimeout(60); await page.keyboard.up(code); await page.waitForTimeout(80); };
  const res = {};
  const ms = await ev(() => window.__wattHero.game.meters.map((m) => [m.x, m.y, m.data.circuits.findIndex((c) => c.waste)]));
  for (const [n, [x, y, right]] of ms.entries()) {
    await ev(([x, y]) => { const g = window.__wattHero.game; g.p.x = x + 6; g.p.y = y; g.p.vx = g.p.vy = 0; g.p.inv = 2; }, [x, y]); await page.waitForTimeout(250);
    await press('KeyE');
    if (n === 0) { res.open = await page.isVisible('#quiz.show.pitch'); res.go = await page.textContent('#quizGo'); res.noKw = !(await page.isVisible('#quiz .qkw')); await page.screenshot({ path: `${out}/${name}-1-riunione.png` }); const b0 = await ev(() => window.__wattHero.game.bill); await page.click(`#quizRows button[data-i="${right === 0 ? 1 : 0}"]`); await page.click('#quizGo'); await page.waitForTimeout(150); res.wrongCost = Math.round((await ev(() => window.__wattHero.game.bill)) - b0); }
    await page.click(`#quizRows button[data-i="${right}"]`); await page.click('#quizGo'); await page.waitForTimeout(200);
  }
  res.fixed = await ev(() => window.__wattHero.game.fixed);
  await page.screenshot({ path: `${out}/${name}-2-firmati.png` });
  await ev(async () => { const g = window.__wattHero.game; g.p.x = g.level.door.x + 8; g.p.y = 200; await new Promise((r) => setTimeout(r, 600)); });
  res.state = await ev(() => window.__wattHero.game.state);
  res.nextTxt = await page.textContent('#nextBtn');
  await page.click('#nextBtn'); await page.waitForTimeout(400);
  res.ceremony = await page.isVisible('#finale.show:not(.summary)');
  await page.waitForTimeout(3000); await page.screenshot({ path: `${out}/${name}-4-premiazione.png` });
  await page.click('#finSkip'); await page.waitForTimeout(300);
  res.rows = await page.locator('.frow').count();
  await page.screenshot({ path: `${out}/${name}-5-riepilogo.png` });
  await page.click('#finMenu'); await page.waitForTimeout(300);
  res.menu = await page.isVisible('#menu.show');
  await ctx.close();
  return res;
}

async function runTutorial(name, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`[${name}] ${e.message}`));
  await page.goto('http://localhost:4173/'); await page.waitForTimeout(900);
  // copertina: visibile all'apertura, un tocco la chiude e lascia il menu
  cover.shown = await page.isVisible('#cover.show');
  cover.text = await page.textContent('#coverTap');
  await page.screenshot({ path: `${out}/${name}-0-copertina.png` });
  await page.tap('#cover');
  await page.waitForTimeout(200);
  cover.closed = !(await page.isVisible('#cover.show'));
  // prima apertura: si sceglie il PM
  cover.pick = await page.isVisible('#pick.show');
  cover.pickCount = await page.locator('#pickGrid .pk').count();
  await page.click('#pickGrid .pk[data-id="luca"]'); await page.waitForTimeout(100);
  cover.pickName = await page.textContent('#pickName');
  await page.screenshot({ path: `${out}/${name}-0b-scelta.png` });
  await page.click('#pickGrid .pk[data-id="matty"]'); await page.click('#pickGo'); await page.waitForTimeout(200);
  cover.menu = await page.isVisible('#menu.show') && (await page.textContent('#whoName')) === 'Matty';
  await page.waitForTimeout(800);
  await page.click('#startBtn');
  await page.waitForTimeout(300);
  const steps = [];
  const look = async () => steps.push({ show: await page.isVisible('#coach.show'), text: await page.textContent('#coachTxt'), hint: await page.evaluate(() => [...document.querySelectorAll('.tb.hint')].map((b) => b.dataset.k).join(',')), bill: await page.evaluate(() => Math.round(window.__wattHero.game.bill)) });
  await look();
  await page.screenshot({ path: `${out}/${name}-1-passo1.png` });
  const hold = async (sel, ms) => { const b = await page.$(sel); const bb = await b.boundingBox(); await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await page.waitForTimeout(ms); await page.mouse.up(); };
  await hold('.tb[data-k="right"]', 700); await page.waitForTimeout(300); await look();          // passo 2: salta
  await hold('.tb[data-k="jump"]', 250); await page.waitForTimeout(600); await look();           // passo 3: ripara
  await page.screenshot({ path: `${out}/${name}-2-passo3.png` });
  // vai sotto la prima lampadina e ripara
  await page.evaluate(() => { const g = window.__wattHero.game, b = g.bulbs[0]; g.p.x = b.x - 6; g.p.y = 220; g.p.vx = 0; });
  await page.waitForTimeout(300); await hold('.tb[data-k="act"]', 120); await page.waitForTimeout(400); await look();  // passo 4: termocamera
  await hold('.tb[data-k="thermal"]', 120); await page.waitForTimeout(400); await look();     // fine
  await page.waitForTimeout(3800); await look();                                              // il riquadro sparisce
  const billRuns = await page.evaluate(async () => { const b0 = window.__wattHero.game.bill; await new Promise((r) => setTimeout(r, 600)); return window.__wattHero.game.bill > b0; });
  // seconda partita: il tutorial non ricompare
  await page.evaluate(() => window.__wattHero.start(0)); await page.waitForTimeout(300);
  const again = await page.isVisible('#coach.show');
  await ctx.close();
  return { steps, billRuns, again };
}

const cover = {};
const tut = await runTutorial('tut-iphone', { ...devices['iPhone 13 landscape'] });
const iphone = await run('iphone', { ...devices['iPhone 13 landscape'] });
const pc = await run('pc', { viewport: { width: 1440, height: 860 } });
const l2 = await run('l2-iphone', { ...devices['iPhone 13 landscape'] }, 1);
const l3 = await runRoof('l3-iphone', { ...devices['iPhone 13 landscape'] });
const l4 = await runGarage('l4-iphone', { ...devices['iPhone 13 landscape'] });
const l5 = await runSolar('l5-iphone', { ...devices['iPhone 13 landscape'] });
const l5pc = await runSolar('l5-pc', { viewport: { width: 1440, height: 860 } });
const l6 = await runStorage('l6-iphone', { ...devices['iPhone 13 landscape'] });
const l7 = await runPitch('l7-iphone', { ...devices['iPhone 13 landscape'] });
await browser.close(); server.close();
console.log(JSON.stringify({ l6, l7, cover, tut, iphone, pc, l2, l3, l4, l5, l5pc, errors }, null, 2));
const solarOk = [l5, l5pc].every((s) => s.yardCost >= 300 && s.yardCost < 800 /* 300 € + la bolletta che corre durante la caduta */ && s.opened === 3 && s.sunPhase && s.blockedDuringSun && s.wrongCost >= 300 && s.wrongCost < 340 && s.wrongStaysOpen && s.approved === 3 && s.fixed === 5 && s.state === 'win' && s.nextTxt === 'Livello successivo');
const S = tut.steps;
const tutOk = S[0].show && S[0].hint === 'left,right' && S[1].hint === 'jump' && S[2].hint === 'act' && S[3].hint === 'thermal' && S[4].show && !S[5].show && S.slice(0, 4).every((x) => x.bill === 0) && tut.billRuns && !tut.again;
const garageOk = l4.trip.blackout && l4.trip.cost >= 500 && l4.state === 'win' && l4.charged >= 8;
const r = l3.roof;
const w = l3.wire;
const roofOk = w.opened && w.liveCost >= 300 && w.liveCost < 340 && w.wrongCost >= 300 && w.wrongCost < 340 && w.closed && l3.installed && l3.lockedBefore && l3.gear && !l3.locked && l3.reels > 0 && r.entered && r.hot0 === 3 && r.hot3 === 6 && r.irPhase0 === 'ir' && r.irPhase1 === 'ir' && r.tapPhase0 === 'tap' && r.tapPhase3 === 'tap' && r.wrongCost >= 300 && r.wrongCost < 340 && l3.state === 'win';
const q = l2.quiz;
const quizOk = q.opened === 3 && q.timeoutClosed && q.timeoutCost >= 200 && q.wrongStaysOpen && q.wrongCost >= 200 && q.wrongCost < 260 && q.allClosed;
if (errors.length || iphone.state !== 'win' || pc.state !== 'win' || l2.state !== 'win' || !quizOk || !roofOk || !garageOk || !tutOk || !solarOk || !(l6.charge === 'charge' && l6.socUp && l6.discharge === 'discharge' && l6.hud === 'IN SCARICA' && l6.trips >= 1 && l6.tripCost >= 500 && l6.state === 'win' && l6.chart && l6.nextTxt === 'Livello successivo') || !(l7.open && l7.go === 'Proponi' && l7.noKw && l7.wrongCost >= 200 && l7.wrongCost < 260 && l7.fixed === 4 && l7.state === 'win' && l7.nextTxt === 'Alla premiazione' && l7.ceremony && l7.rows === 7 && l7.menu) || !(cover.shown && cover.closed && cover.text === 'Tocca per iniziare' && cover.pick && cover.pickCount === 14 && cover.pickName === 'Luca' && cover.menu)) process.exit(1);
