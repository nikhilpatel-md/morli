/**
 * Varied correct-answer praise (Morli v4.1).
 * Parent feedback: "You can do Shabash, but have other things. Don't just use the same word over and over."
 * Each correct answer plays a short pleasant chime, then one short Gujarati praise clip from this pool,
 * shuffled so the same word never plays twice in a row. The matching praise text shows on screen.
 */
import { say } from "./speech";

export type Praise = { gu: string; latin: string; en: string };

export const PRAISE_POOL: Praise[] = [
  { gu: "શાબાશ!", latin: "Shabaash!", en: "Well done!" },
  { gu: "સરસ!", latin: "Saras!", en: "Nice!" },
  { gu: "વાહ!", latin: "Vaah!", en: "Awesome!" },
  { gu: "ખૂબ સરસ!", latin: "Khoob saras!", en: "Very good!" },
  { gu: "બરાબર!", latin: "Barabar!", en: "Right on!" },
  { gu: "મસ્ત!", latin: "Mast!", en: "Great!" },
];

let bag: number[] = [];
let lastIndex = -1;

function shuffle(n: number, avoidFirst: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // Never start a new round with the word that ended the last round.
  if (order.length > 1 && order[0] === avoidFirst) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return order;
}

/** Next praise in a shuffled rotation: every word is used once per round, never the same twice in a row. */
export function nextPraise(): Praise {
  if (bag.length === 0) bag = shuffle(PRAISE_POOL.length, lastIndex);
  const idx = bag.shift()!;
  lastIndex = idx;
  return PRAISE_POOL[idx];
}

/** Test helper: forget the rotation state. */
export function resetPraise(): void {
  bag = [];
  lastIndex = -1;
}

let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx ??= new Ctor();
  if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
  return ctx;
}

/** A quick, warm two-note ding (E6 then B6) with a soft sparkle, made with Web Audio (no file, no voice). */
export function playCorrectChime(): void {
  try {
    const ac = audioContext();
    if (!ac) return;
    const t0 = ac.currentTime + 0.01;
    const notes: [number, number, number][] = [
      [1318.5, 0, 0.28],
      [1975.5, 0.09, 0.42],
      [2637.0, 0.09, 0.3],
    ];
    for (const [freq, delay, dur] of notes) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = t0 + delay;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(freq > 2500 ? 0.06 : 0.18, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }
    const w = window as Window & { __morliChimes?: number };
    w.__morliChimes = (w.__morliChimes ?? 0) + 1;
  } catch {
    // Sound is a bonus; never block the lesson.
  }
}

/**
 * Correct-answer feedback: chime right away, then (after a short beat) one varied Gujarati praise clip.
 * Pass speakPraise=false when the Gujarati word or sentence being learned should play instead.
 */
export function celebrateCorrect(opts: { speakPraise?: boolean } = {}): Praise {
  const praise = nextPraise();
  playCorrectChime();
  // Said straight from the tap (no delay) so iPhone allows the sound.
  if (opts.speakPraise !== false) void say(praise.gu);
  const w = typeof window !== "undefined" ? (window as Window & { __morliPraise?: string[] }) : null;
  if (w) (w.__morliPraise ??= []).push(praise.gu);
  return praise;
}
