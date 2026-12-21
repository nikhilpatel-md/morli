// Playful Web Audio API arcade sound effects (zero external MP3s, works offline, never blocks Chirp 3 HD speech)

let ctx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (muted || typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function setSfxMuted(value: boolean) {
  muted = value;
}

export function isSfxMuted(): boolean {
  return muted;
}

export function playPop(combo = 1) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const base = 340 + Math.min(combo, 6) * 55;

  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(base, now);
  osc.frequency.exponentialRampToValueAtTime(base * 2.2, now + 0.085);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.15);

  // Tiny sparkle chime
  const chime = c.createOscillator();
  const cGain = c.createGain();
  chime.type = "triangle";
  chime.frequency.setValueAtTime(base * 2.5, now + 0.06);
  cGain.gain.setValueAtTime(0.001, now + 0.06);
  cGain.gain.linearRampToValueAtTime(0.11, now + 0.08);
  cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  chime.connect(cGain).connect(c.destination);
  chime.start(now + 0.06);
  chime.stop(now + 0.25);
}

export function playWhoosh() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;

  // Airy swoop + bright kite chime
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(820, now + 0.16);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.23);

  const notes = [659.25, 880, 1046.5];
  notes.forEach((freq, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, now + 0.08 + i * 0.05);
    g.gain.setValueAtTime(0.001, now + 0.08 + i * 0.05);
    g.gain.linearRampToValueAtTime(0.1, now + 0.1 + i * 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26 + i * 0.05);
    o.connect(g).connect(c.destination);
    o.start(now + 0.08 + i * 0.05);
    o.stop(now + 0.28 + i * 0.05);
  });
}

export function playCardFlip() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(760, now + 0.05);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

export function playPairMatch() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    const t = now + idx * 0.06;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 0.24);
  });
}

export function playRocketFuel(step = 1) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const freq = 360 + step * 110;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 1.4, now + 0.12);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.17);
}

export function playRocketBlast() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;

  // Cheerful rumble
  const rumble = c.createOscillator();
  const rGain = c.createGain();
  rumble.type = "sawtooth";
  rumble.frequency.setValueAtTime(95, now);
  rumble.frequency.exponentialRampToValueAtTime(240, now + 0.45);
  rGain.gain.setValueAtTime(0.001, now);
  rGain.gain.linearRampToValueAtTime(0.11, now + 0.06);
  rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  rumble.connect(rGain).connect(c.destination);
  rumble.start(now);
  rumble.stop(now + 0.52);

  // Rising triumphant chord
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "triangle";
    const t = now + 0.12 + i * 0.07;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 0.36);
  });
}

export function playGentleBoing() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(260, now);
  osc.frequency.exponentialRampToValueAtTime(175, now + 0.14);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  osc.connect(gain).connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.19);
}

export function playVictoryFanfare() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const melody = [
    { f: 523.25, t: 0, d: 0.14 },
    { f: 659.25, t: 0.11, d: 0.14 },
    { f: 783.99, t: 0.22, d: 0.14 },
    { f: 1046.5, t: 0.34, d: 0.38 },
    { f: 880.0, t: 0.48, d: 0.16 },
    { f: 1046.5, t: 0.62, d: 0.45 },
  ];
  melody.forEach(({ f, t, d }) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(f, now + t);
    g.gain.setValueAtTime(0.001, now + t);
    g.gain.linearRampToValueAtTime(0.16, now + t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + t + d);
    o.connect(g).connect(c.destination);
    o.start(now + t);
    o.stop(now + t + d + 0.02);
  });
}
