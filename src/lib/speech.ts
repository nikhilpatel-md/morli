import { speechKey } from "./clip-plan";
import { createSpeech, type SpeakResult } from "./speech-engine";

const CLIP_BASE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/voice/gu`;
const VOICE_CACHE_NAME = "morli-voice-v7.0-stories-words-jigsaw";

/**
 * Morli v6.0 voice: built-in pre-rendered natural Gujarati clips in public/voice/gu.
 * Normal speed (1.0) and slow turtle speed (0.78 with pitch preservation) both use the same clean clip.
 * No family recordings, no parent mic, and no robotic browser voices for Gujarati.
 */
export const voice = createSpeech({
  storageKey: "morli-voice-v4",
  clipBase: CLIP_BASE,
  lang: "gu-IN",
  pitch: 1,
});
export type { SpeakResult };

/** Says Gujarati text at normal speed. Call directly from a tap handler so iPhone allows audio. */
export function say(text: string, opts?: { slow?: boolean }): Promise<SpeakResult> {
  const started = typeof performance !== "undefined" ? performance.now() : 0;
  const rate = opts?.slow ? 0.78 : 1;
  return voice.speak(text, { lang: "gu-IN", strictLang: true, rate }).then((result) => {
    if (typeof window !== "undefined") {
      const w = window as Window & { __morliSpoken?: { text: string; slow: boolean; result: SpeakResult; ms: number }[] };
      (w.__morliSpoken ??= []).push({ text, slow: Boolean(opts?.slow), result, ms: Math.round(performance.now() - started) });
    }
    return result;
  });
}

/** Says Gujarati text slowly (0.78x with pitch preserved) for learning new sounds and matras. */
export function saySlow(text: string): Promise<SpeakResult> {
  return say(text, { slow: true });
}

export function stopVoice(): void {
  voice.stop();
}

let cachedManifestPromise: Promise<{ version?: number; clips: string[] } | null> | null = null;

function fetchVoiceManifest(): Promise<{ version?: number; clips: string[] } | null> {
  if (!cachedManifestPromise) {
    cachedManifestPromise = fetch(`${CLIP_BASE}/manifest.json`)
      .then((res) => (res.ok ? (res.json() as Promise<{ version?: number; clips: string[] }>) : null))
      .catch(() => null);
  }
  return cachedManifestPromise;
}

/** Gently pre-caches a unit's Gujarati voice clips into the browser Cache API for offline car/plane play. */
export async function precacheUnitClips(texts: string[]): Promise<void> {
  if (typeof window === "undefined" || typeof caches === "undefined") return;
  try {
    const manifest = await fetchVoiceManifest();
    if (!manifest || !Array.isArray(manifest.clips) || manifest.clips.length === 0) return;
    const available = new Set(manifest.clips);
    const cache = await caches.open(VOICE_CACHE_NAME);
    const ver = manifest.version ? `?v=${manifest.version}` : "";
    const urls: string[] = [];
    const seen = new Set<string>();
    for (const raw of texts) {
      const key = speechKey(raw);
      if (!available.has(key) || seen.has(key)) continue;
      seen.add(key);
      urls.push(`${CLIP_BASE}/${key}.mp3${ver}`);
    }
    const batchSize = 4;
    for (let i = 0; i < urls.length; i += batchSize) {
      const batch = urls.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (url) => {
          const existing = await cache.match(url);
          if (existing) return;
          const res = await fetch(url).catch(() => null);
          if (res && res.ok && res.status === 200) {
            await cache.put(url, res);
          }
        })
      );
    }
  } catch {
    // Offline or private mode: ignore silently
  }
}
