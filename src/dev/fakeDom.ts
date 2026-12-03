// Un "browser minimo" finto: permette di far girare la logica del gioco in Node (test e bot),
// senza disegnare niente. Gli elementi della pagina sono oggetti vuoti che accettano tutto.
type Fake = Record<string, unknown>;

function fakeEl(): Fake {
  const el: Fake = {
    style: { setProperty() {}, removeProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    dataset: {}, textContent: '', innerHTML: '', value: '',
    setAttribute() {}, removeAttribute() {}, addEventListener() {}, removeEventListener() {},
    appendChild() {}, focus() {}, getBoundingClientRect: () => ({ width: 800, height: 400, left: 0, top: 0 }),
  };
  el.querySelector = () => fakeEl();
  el.querySelectorAll = () => [];
  return el;
}

export function installFakeDom() {
  const g = globalThis as unknown as Fake;
  if ((g as { __fakeDom?: boolean }).__fakeDom) return;
  const els = new Map<string, Fake>();
  const store = new Map<string, string>();
  g.document = {
    getElementById: (id: string) => {
      if (!els.has(id)) {
        const el = fakeEl();
        // il titolo della Dynamic Island finisce in un registro: i bot contano così gli eventi (morsi, errori, blackout)
        if (id === 'isTitle') {
          let v = '';
          Object.defineProperty(el, 'textContent', { get: () => v, set: (s: string) => { v = s; (g.__domLog as string[] | undefined)?.push(s); } });
        }
        els.set(id, el);
      }
      return els.get(id);
    },
    querySelector: () => fakeEl(), querySelectorAll: () => [], createElement: () => fakeEl(),
    documentElement: fakeEl(), addEventListener() {},
  };
  g.localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) };
  if (!g.addEventListener) g.addEventListener = () => {};
  if (!g.window) g.window = g;
  (g as { __fakeDom?: boolean }).__fakeDom = true;
}
installFakeDom();
