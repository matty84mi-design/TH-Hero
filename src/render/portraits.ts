import { charById, fullSvg, headSvg } from '../characters';

// I disegni SVG dei colleghi diventano immagini, una volta sola: il canvas del gioco le disegna come sprite.
// Testa: riquadro arte x 8..30, y 0..24. Figura intera: 36×62.

const cache = new Map<string, HTMLImageElement | null>();
const HEAD = { x: 8, y: 0, w: 22, h: 24 };

function load(key: string, svg: string, vb: string, w: number, h: number) {
  if (cache.has(key)) return cache.get(key) ?? null;
  if (typeof Image === 'undefined') { cache.set(key, null); return null; } // Node: bot e test non disegnano
  const img = new Image(w, h);
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${svg}</svg>`);
  cache.set(key, img);
  return img;
}
const ready = (i: HTMLImageElement | null) => (i && i.complete && i.naturalWidth > 0 ? i : null);

/** Testa del collega (senza capelli sotto il casco), già pronta o null finché carica. */
export function headImage(id: string, hairOn: boolean) {
  const c = charById(id);
  return { img: ready(load(`h:${id}:${hairOn}`, headSvg(c, hairOn), `${HEAD.x} ${HEAD.y} ${HEAD.w} ${HEAD.h}`, HEAD.w * 8, HEAD.h * 8)), box: HEAD };
}
/** Figura intera (cameo nei livelli). */
export function fullImage(id: string) {
  const c = charById(id), s = c.height ?? 1, top = 62 - 62 * s - 2;
  return { img: ready(load(`f:${id}`, fullSvg(c), `0 ${top} 36 ${64 - top}`, 36 * 6, Math.round((64 - top) * 6))), top };
}
/** Prepara in anticipo le immagini di un personaggio. */
export function preload(id: string) { headImage(id, true); headImage(id, false); fullImage(id); }
