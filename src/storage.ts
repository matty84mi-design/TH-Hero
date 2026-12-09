// Record e livelli sbloccati: solo su questo dispositivo (localStorage). Nessun dato esce dal telefono.
/** Record di un livello. stomps/enemies/charged ci sono solo dai record fatti dalla v0.9 in poi. */
export interface Best { bill: number; time: number; stars: number; stomps?: number; enemies?: number; charged?: number; cars?: number; char?: string }
// Il Livello 1 tiene la chiave del prototipo, così i record già fatti restano.
const bestKey = (level: number) => (level === 1 ? 'wattHeroBest' : `wattHeroBest-${level}`);
const UNLOCK = 'wattHeroUnlocked';

function read<T>(k: string, fallback: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }
function write(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage bloccato */ } }

export const getBest = (level: number) => read<Best | null>(bestKey(level), null);
export const setBest = (level: number, b: Best) => write(bestKey(level), b);
/** Numero del livello più alto sbloccato (almeno 1). */
/** Fase di prova: tutti i livelli aperti, in qualunque ordine. Rimettere false per lo sblocco in sequenza. */
export const ALL_OPEN = true;
/** Il livello si può giocare? (con ALL_OPEN sempre; altrimenti solo fino all'ultimo sbloccato) */
export const levelOpen = (id: number) => ALL_OPEN || id <= getUnlocked();
export const getUnlocked = () => Math.max(1, Number(read<number>(UNLOCK, 1)) || 1);
const CHAR = 'wattHeroChar', BOTTLES = 'wattHeroBottles';
/** Collega scelto (id) o null se non ancora scelto. */
export const getChar = () => read<string | null>(CHAR, null);
export const setChar = (id: string) => write(CHAR, id);
/** Bottiglie di Tisi trovate: numeri dei livelli. */
export const getBottles = () => read<number[]>(BOTTLES, []);
export const addBottle = (level: number) => { const b = getBottles(); if (!b.includes(level)) write(BOTTLES, [...b, level].sort()); };
const TUT = 'wattHeroTutorial';
export const tutorialDone = () => read<boolean>(TUT, false);
export const setTutorialDone = (v = true) => write(TUT, v);
export const unlock = (level: number) => { if (level > getUnlocked()) write(UNLOCK, level); };
