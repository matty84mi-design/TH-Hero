// Suoni sintetizzati con WebAudio: nessun file audio esterno.
let AC: AudioContext | null = null;
let hissG: GainNode | null = null;
let muted = false;

export const isMuted = () => muted;

export function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    AC = new Ctx();
    const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = AC.createBufferSource(); s.buffer = b; s.loop = true;
    const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500;
    hissG = AC.createGain(); hissG.gain.value = 0;
    s.connect(f).connect(hissG).connect(AC.destination); s.start();
  } catch { AC = null; }
}

function beep(fr: number, du: number, type: OscillatorType = 'square', vol = 0.05, to = 0, delay = 0) {
  if (!AC || muted) return;
  try {
    const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(fr, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + du);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + du);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + du + 0.02);
  } catch { /* audio non disponibile */ }
}

export const sfx = {
  jump: () => beep(320, 0.14, 'square', 0.04, 620),
  fix: () => { beep(660, 0.1, 'triangle', 0.07); beep(990, 0.16, 'triangle', 0.07, 0, 0.09); },
  big: () => { beep(523, 0.1, 'triangle', 0.07); beep(659, 0.1, 'triangle', 0.07, 0, 0.1); beep(784, 0.22, 'triangle', 0.07, 0, 0.2); },
  hurt: () => beep(180, 0.3, 'sawtooth', 0.05, 70),
  stomp: () => beep(500, 0.12, 'square', 0.05, 140),
  no: () => beep(220, 0.12, 'square', 0.035),
  cam: () => beep(1200, 0.06, 'sine', 0.05, 1800),
  win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.25, 'triangle', 0.07, 0, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => beep(f, 0.3, 'sawtooth', 0.04, 0, i * 0.18)),
};

/** Volume del sibilo in base alla distanza dalla perdita più vicina. */
export function setHiss(dist: number) {
  if (hissG && AC) hissG.gain.setTargetAtTime(muted ? 0 : Math.max(0, 1 - dist / 280) * 0.07, AC.currentTime, 0.08);
}
export function silenceHiss() { if (hissG) hissG.gain.value = 0; }
export function toggleMute() { muted = !muted; if (muted) silenceHiss(); return muted; }
