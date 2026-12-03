// Genera le icone dell'app (PNG) da un disegno SVG originale: casco da cantiere giallo con saetta.
// Uso: NODE_PATH=$(npm root -g) node scripts/make-icons.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16304A"/><stop offset="1" stop-color="#0B0F19"/></linearGradient></defs>
  <rect width="100" height="100" fill="url(#bg)"/>
  <g transform="translate(50 52) scale(${1 - pad}) translate(-50 -52)">
    <path d="M20 66 C20 40 32 24 50 24 C68 24 80 40 80 66 z" fill="#FFD23A"/>
    <path d="M44 25 h12 v41 h-12 z" fill="#FFE27A"/>
    <path d="M30 34 q-4 14 -4 32 h4 q0-18 4-30z M70 34 q4 14 4 32 h-4 q0-18 -4-30z" fill="#E0A800" opacity=".7"/>
    <path d="M12 66 h82 q4 0 2 5 q-2 4-8 4 h-70 q-6 0-6-4.5z" fill="#E0A800"/>
    <path d="M53 34 l-9 14 h7 l-4 12 12-16 h-7 l4-10z" fill="#0B0F19"/>
  </g>
  </g>
</svg>`;

const out = new URL('../public/icons/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const page = await b.newPage();
// "maskable": Android ritaglia l'icona, quindi il disegno sta più al centro
for (const [name, size, pad] of [['icon-192.png', 192, 0.08], ['icon-512.png', 512, 0.08], ['apple-touch-icon.png', 180, 0.08], ['icon-maskable-512.png', 512, 0.25]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${svg(pad)}</body></html>`);
  await page.screenshot({ path: out + name });
}
await b.close();
console.log('icone create in public/icons');
