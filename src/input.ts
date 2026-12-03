// Tastiera + tasti touch. `inp` = tasto tenuto, `edge` = appena premuto (vale un frame).
export type Key = 'left' | 'right' | 'jump' | 'act' | 'thermal';
export const inp: Record<Key, number> = { left: 0, right: 0, jump: 0, act: 0, thermal: 0 };
export const edge = { jump: 0, act: 0, thermal: 0 };

const KM: Record<string, Key> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyZ: 'jump',
  KeyE: 'act', KeyX: 'act', Enter: 'act', KeyT: 'thermal', KeyQ: 'thermal',
};

function press(k: Key) { if (!inp[k] && k in edge) edge[k as keyof typeof edge] = 1; inp[k] = 1; }

export function clearEdges() { edge.jump = edge.act = edge.thermal = 0; }
/** Rilascia tutti i tasti (es. quando si apre una scheda sopra il gioco). */
export function clearHeld() { (Object.keys(inp) as Key[]).forEach((k) => (inp[k] = 0)); clearEdges(); document.querySelectorAll('.tb.on').forEach((b) => b.classList.remove('on')); }

export function bindInput(h: { pause: () => void; mute: () => void; firstTouch: () => void }) {
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyP' || e.code === 'Escape') { h.pause(); return; }
    if (e.code === 'KeyM') { h.mute(); return; }
    const k = KM[e.code]; if (!k) return;
    // Invio sui bottoni dei menu deve funzionare: lo intercettiamo solo durante il gioco.
    if ((e.target as HTMLElement)?.tagName === 'BUTTON' && e.code === 'Enter') return;
    e.preventDefault(); press(k);
  });
  addEventListener('keyup', (e) => { const k = KM[e.code]; if (k) inp[k] = 0; });
  addEventListener('blur', () => { (Object.keys(inp) as Key[]).forEach((k) => (inp[k] = 0)); });

  document.querySelectorAll<HTMLButtonElement>('.tb').forEach((b) => {
    const k = b.dataset.k as Key;
    const on = (e: Event) => { e.preventDefault(); h.firstTouch(); press(k); b.classList.add('on'); };
    const off = (e: Event) => { e.preventDefault(); inp[k] = 0; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => b.addEventListener(ev, off));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
}
