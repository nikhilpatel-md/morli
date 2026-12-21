/**
 * Morli's voice engine.
 *
 * Order of voices for Gujarati text:
 *   1. A family recording (the store passes it in as a Blob).
 *   2. Morli's built-in clips (neural Gujarati voice rendered at build time). This is the default.
 *   3. A real Gujarati (gu-IN) voice installed on the device, only when no clip exists.
 *   4. Nothing. English voices are never used for Gujarati.
 *
 * iPhone and iPad rules this file follows:
 *   - One shared <audio> element. It is "blessed" by playing inside the first tap, after which the
 *     app may play it again from timers and effects (auto-play of the next prompt).
 *   - play() is called synchronously inside the tap whenever the clip list is already loaded, which it
 *     is after start-up (preload()).
 *   - Unlock runs on touchend / click / keydown (pointerdown does not count as a gesture on iOS) and
 *     keeps trying on later taps until it succeeds.
 */
import { clipPlan, speechText } from "./clip-plan";
import { pickBestVoice, rankVoices } from "./voice-rank";

export type SpeakResult = "clip" | "recording" | "tts" | "none";
export type VoicePrefs = { voiceURI: string; speed: number };
export type SpeakOptions = { rate?: number; lang?: string; strictLang?: boolean; pitch?: number; prefs?: VoicePrefs };

export const AUTO_VOICE = "auto";
/** Built-in clips only (then a device Gujarati voice for anything without a clip). Same as Automatic. */
export const CLIP_VOICE = "clips";
export const MIN_SPEED = 0.65;
export const MAX_SPEED = 1.3;
/** Pause between the parts of a multi-clip phrase like "અ આ ઇ". */
const GAP_MS = 280;

type EngineConfig = {
  storageKey: string;
  clipBase: string;
  lang: string;
  pitch: number;
};

function clampSpeed(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(MAX_SPEED, Math.max(MIN_SPEED, value));
}

/** Splits long text into sentences so each utterance stays short and natural. */
export function sentences(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= 160) return [clean];
  return clean
    .split(/(?<=[.!?।])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function createSpeech(config: EngineConfig) {
  const hasWindow = () => typeof window !== "undefined";
  const synth = () => (hasWindow() && "speechSynthesis" in window && window.speechSynthesis ? window.speechSynthesis : null);
  let manifest: Promise<Set<string>> | null = null;
  let known: Set<string> | null = null;
  let clipVersion = "";
  let audio: HTMLAudioElement | null = null;
  let generation = 0;
  let unlocked = false;
  let unlocking = false;
  let voicesSettled = false;
  let endCurrent: (() => void) | null = null;
  let blobUrl: string | null = null;
  let prefsCache: VoicePrefs | null = null;
  const listeners = new Set<() => void>();
  const unlockListeners = new Set<() => void>();

  function loadPrefs(): VoicePrefs {
    if (prefsCache) return prefsCache;
    const fallback: VoicePrefs = { voiceURI: AUTO_VOICE, speed: 1 };
    if (!hasWindow()) return fallback;
    try {
      const raw = JSON.parse(window.localStorage.getItem(config.storageKey) ?? "null") as Partial<VoicePrefs> | null;
      prefsCache = {
        voiceURI: typeof raw?.voiceURI === "string" && raw.voiceURI ? raw.voiceURI : AUTO_VOICE,
        speed: clampSpeed(Number(raw?.speed ?? 1)),
      };
    } catch {
      prefsCache = fallback;
    }
    return prefsCache;
  }

  function savePrefs(next: Partial<VoicePrefs>): VoicePrefs {
    const merged = { ...loadPrefs(), ...next };
    merged.speed = clampSpeed(merged.speed);
    prefsCache = merged;
    try {
      window.localStorage.setItem(config.storageKey, JSON.stringify(merged));
    } catch {
      // Private mode: keep the choice for this visit only.
    }
    listeners.forEach((listener) => listener());
    return merged;
  }

  function onPrefsChange(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  /** iOS and Chrome load voices late. Wait for them briefly. */
  function voices(): Promise<SpeechSynthesisVoice[]> {
    const s = synth();
    if (!s) return Promise.resolve([]);
    const now = s.getVoices();
    if (now.length || voicesSettled) return Promise.resolve(now);
    return new Promise((resolve) => {
      let done = false;
      let tries = 0;
      const finish = () => {
        if (done) return;
        done = true;
        voicesSettled = true;
        s.removeEventListener?.("voiceschanged", finish);
        window.clearInterval(timer);
        resolve(s.getVoices());
      };
      const timer = window.setInterval(() => {
        tries += 1;
        if (s.getVoices().length || tries > 6) finish();
      }, 200);
      s.addEventListener?.("voiceschanged", finish);
    });
  }

  function voicesNow(): SpeechSynthesisVoice[] {
    return synth()?.getVoices() ?? [];
  }

  /** A real installed voice for this language, or null. Never a voice from another language. */
  async function deviceVoice(lang: string, prefs: VoicePrefs): Promise<SpeechSynthesisVoice | null> {
    const list = await voices();
    if (prefs.voiceURI !== AUTO_VOICE && prefs.voiceURI !== CLIP_VOICE) {
      const chosen = list.find((voice) => voice.voiceURI === prefs.voiceURI || voice.name === prefs.voiceURI);
      if (chosen && rankVoices([chosen], lang).length) return chosen;
    }
    return pickBestVoice(list, lang);
  }

  /** Loads the clip list. Called at start-up so a tap can play without waiting. */
  function clips(): Promise<Set<string>> {
    if (!hasWindow()) return Promise.resolve(new Set());
    // no-store: after an update the phone must see the new clip list (and version) right away.
    manifest ??= fetch(`${config.clipBase}/manifest.json`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { clips: [] }))
      .then((data: { clips?: string[]; version?: string }) => {
        clipVersion = data.version ?? "";
        known = new Set(data.clips ?? []);
        if (!known.size) manifest = null;
        return known;
      })
      .catch(() => {
        manifest = null;
        return new Set<string>();
      });
    return manifest;
  }

  function preload(): void {
    void clips();
    void voices();
  }

  function player(): HTMLAudioElement | null {
    if (!hasWindow() || typeof Audio === "undefined") return null;
    if (!audio) {
      audio = new Audio();
      audio.preload = "auto";
      audio.setAttribute("playsinline", "");
      (audio as HTMLAudioElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean }).preservesPitch = true;
      (audio as HTMLAudioElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
      audio.dataset.morliVoice = "1";
    }
    return audio;
  }

  function markUnlocked() {
    if (unlocked) return;
    unlocked = true;
    unlockListeners.forEach((listener) => listener());
  }

  /**
   * Call inside a tap (touchend / click). Plays a silent clip on the shared element so later plays
   * are allowed. If something is already playing, that play already unlocked the element.
   */
  function unlock(): void {
    if (unlocked || unlocking || !hasWindow()) return;
    preload();
    try {
      // iOS 17+: let Morli's voice play even when the ring/silent switch is on silent.
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session && session.type !== "playback") session.type = "playback";
    } catch {
      // Older browsers.
    }
    const element = player();
    if (!element) return;
    if (!element.paused && element.src) {
      markUnlocked();
      return;
    }
    unlocking = true;
    const token = generation;
    element.src = `${config.clipBase}/silence.mp3`;
    void element
      .play()
      .then(() => {
        markUnlocked();
        if (token === generation) element.pause();
      })
      .catch((error: { name?: string }) => {
        // AbortError: a real clip replaced the silence inside the same tap. That also unlocks.
        if (error?.name === "AbortError") markUnlocked();
      })
      .finally(() => {
        unlocking = false;
      });
    const s = synth();
    if (s && !s.speaking) {
      try {
        const hush = new SpeechSynthesisUtterance(" ");
        hush.volume = 0;
        s.speak(hush);
      } catch {
        // No speech here; clips still work.
      }
    }
  }

  function isUnlocked(): boolean {
    return unlocked;
  }

  function onUnlock(listener: () => void): () => void {
    unlockListeners.add(listener);
    return () => unlockListeners.delete(listener);
  }

  function stop(): void {
    generation += 1;
    try {
      synth()?.cancel();
    } catch {
      // ignore
    }
    endCurrent?.();
    if (audio && !audio.paused) audio.pause();
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      blobUrl = null;
    }
  }

  /** Plays one URL on the shared element. play() runs synchronously, so call it inside the tap. */
  function playUrl(url: string, speed: number, token: number): Promise<boolean> {
    const element = player();
    if (!element) return Promise.resolve(false);
    return new Promise((resolve) => {
      let settled = false;
      let timer = 0;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        element.removeEventListener("ended", onEnded);
        element.removeEventListener("error", onError);
        if (endCurrent === stopThis) endCurrent = null;
        resolve(ok);
      };
      const onEnded = () => finish(true);
      const onError = () => finish(false);
      const stopThis = () => finish(true);
      endCurrent = stopThis;
      element.addEventListener("ended", onEnded);
      element.addEventListener("error", onError);
      element.src = url;
      element.volume = 1;
      element.muted = false;
      element.playbackRate = speed;
      element.defaultPlaybackRate = speed;
      element
        .play()
        .then(() => {
          markUnlocked();
          if (token !== generation) finish(true);
        })
        .catch((error: { name?: string }) => finish(error?.name === "AbortError"));
      timer = window.setTimeout(() => finish(true), 20000);
    });
  }

  async function playKeys(keys: string[], speed: number, token: number): Promise<boolean> {
    for (let index = 0; index < keys.length; index++) {
      if (token !== generation) return true;
      if (index > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, GAP_MS));
        if (token !== generation) return true;
      }
      const ok = await playUrl(`${config.clipBase}/${keys[index]}.mp3${clipVersion ? `?v=${clipVersion}` : ""}`, speed, token);
      if (!ok) return false;
    }
    return true;
  }

  function speakDevice(text: string, voice: SpeechSynthesisVoice, opts: { rate: number; pitch: number }, token: number): Promise<SpeakResult> {
    const s = synth();
    if (!s) return Promise.resolve("none");
    const parts = sentences(text);
    if (!parts.length || token !== generation) return Promise.resolve("tts");
    return new Promise<SpeakResult>((resolve) => {
      let settled = false;
      const finish = (result: SpeakResult) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };
      try {
        parts.forEach((part, index) => {
          const utter = new SpeechSynthesisUtterance(part);
          utter.voice = voice;
          utter.lang = voice.lang;
          utter.rate = opts.rate;
          utter.pitch = opts.pitch;
          utter.volume = 1;
          if (index === parts.length - 1) {
            utter.onend = () => finish("tts");
            utter.onerror = (event) => finish(event.error === "interrupted" || event.error === "canceled" ? "tts" : "none");
          }
          s.speak(utter);
        });
      } catch {
        finish("none");
        return;
      }
      window.setTimeout(() => finish("tts"), Math.min(30000, 2500 + (text.length * 90) / Math.max(opts.rate, 0.5)));
    });
  }

  /**
   * Stops anything playing, then says the text: built-in clip first, then a real device voice for
   * this language. Call it straight from a tap handler (no await before it) so iOS allows the sound.
   */
  function speak(text: string, opts: SpeakOptions = {}): Promise<SpeakResult> {
    const clean = speechText(text);
    stop();
    const token = generation;
    if (!clean || !hasWindow()) return Promise.resolve("none");
    const prefs = opts.prefs ?? loadPrefs();
    const lang = opts.lang ?? config.lang;
    const speed = clampSpeed(prefs.speed * (opts.rate ?? 1));
    const tryDevice = async (): Promise<SpeakResult> => {
      if (token !== generation) return "tts";
      const voice = await deviceVoice(lang, prefs);
      if (token !== generation) return "tts";
      if (!voice) return "none";
      // Safari drops an utterance queued in the same tick as cancel().
      await new Promise((resolve) => window.setTimeout(resolve, 40));
      if (token !== generation) return "tts";
      return speakDevice(clean, voice, { rate: clampSpeed((opts.rate ?? 0.93) * speed), pitch: opts.pitch ?? config.pitch }, token);
    };
    const withPlanOnly = (set: ReadonlySet<string>): Promise<SpeakResult> => {
      const keys = clipPlan(clean, set);
      if (!keys || token !== generation) return Promise.resolve("none");
      return playKeys(keys, speed, token).then((ok) => (ok ? "clip" : "none"));
    };
    const withPlan = (set: ReadonlySet<string>): Promise<SpeakResult> => {
      const keys = clipPlan(clean, set);
      if (!keys) return tryDevice();
      return playKeys(keys, speed, token).then((ok) => (ok || token !== generation ? "clip" : tryDevice()));
    };
    // A parent who picked a specific device voice in Parent > Voice gets it first, clips as backup.
    const pickedDevice = prefs.voiceURI !== AUTO_VOICE && prefs.voiceURI !== CLIP_VOICE;
    if (pickedDevice) {
      return tryDevice().then((result) => (result === "none" && token === generation ? clips().then(withPlanOnly) : result));
    }
    // Fast path: clip list already loaded, so play() starts inside this same tap.
    if (known) return withPlan(known);
    return clips().then((set) => (token === generation ? withPlan(set) : "tts"));
  }

  /** Plays a family recording on the same shared element (so it also works on iOS). */
  function playBlob(blob: Blob): Promise<SpeakResult> {
    stop();
    const token = generation;
    blobUrl = URL.createObjectURL(blob);
    return playUrl(blobUrl, 1, token).then((ok) => (ok ? "recording" : "none"));
  }

  /** Used by the parent "Test voice" button before the choice is saved. */
  function testVoice(text: string, voiceURI: string, speed: number, opts: SpeakOptions = {}): Promise<SpeakResult> {
    unlock();
    return speak(text, { ...opts, prefs: { voiceURI, speed: clampSpeed(speed) } });
  }

  /** True when the built-in clips can say this text. */
  function hasClip(text: string): boolean {
    return Boolean(known && clipPlan(text, known));
  }

  return {
    speak,
    stop,
    unlock,
    isUnlocked,
    onUnlock,
    preload,
    voices,
    voicesNow,
    loadPrefs,
    savePrefs,
    onPrefsChange,
    testVoice,
    clips,
    hasClip,
    playBlob,
  };
}
