// Prova dell'app installabile: manifesto valido, service worker attivo, gioco che parte anche offline.
// Uso: npm run build && npm run pwa   (richiede Playwright)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const root = new URL('../dist/', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  try { const p = join(root, req.url === '/' ? 'index.html' : req.url.split('?')[0]); res.setHeader('content-type', types[extname(p)] || 'application/octet-stream'); res.end(await readFile(p)); }
  catch { res.statusCode = 404; res.end(); }
}).listen(4180);

const out = process.argv[2];
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['iPhone 13 landscape'] });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://localhost:4180/');
const manifest = await page.evaluate(async () => {
  const href = document.querySelector('link[rel="manifest"]').href;
  const m = await (await fetch(href)).json();
  const icons = await Promise.all(m.icons.map(async (i) => (await fetch(new URL(i.src, href))).ok));
  return { name: m.name, display: m.display, orientation: m.orientation, icons: icons.every(Boolean) };
});
await page.evaluate(() => navigator.serviceWorker.ready);
await page.reload();
await page.waitForTimeout(800);
const controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
// senza rete
await ctx.setOffline(true);
await page.reload();
await page.waitForTimeout(1200);
const offline = await page.evaluate(() => ({ menu: !!document.querySelector('#menu.show'), game: typeof window.__wattHero === 'object' }));
await page.tap('#cover'); // chiude la copertina
await page.waitForTimeout(200);
if (await page.isVisible('#pick.show')) await page.click('#pickGo');
await page.click('#startBtn');
await page.waitForTimeout(800);
offline.playing = await page.evaluate(() => window.__wattHero.game.state === 'play');
if (out) await page.screenshot({ path: out });
await browser.close(); server.close();
const ok = manifest.icons && manifest.display === 'fullscreen' && controlled && offline.menu && offline.game && offline.playing && !errors.length;
console.log(JSON.stringify({ manifest, controlled, offline, errors, ok }, null, 2));
if (!ok) process.exit(1);
