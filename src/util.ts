export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
/** Numero intero con il punto delle migliaia anche a 4 cifre (toLocaleString italiano scrive 4475, non 4.475). */
export const num = (v: number) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const euro = (v: number) => '€ ' + num(Math.floor(v));
export const fmtTime = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export const isTouch = () => 'ontouchstart' in window || matchMedia('(pointer:coarse)').matches;
