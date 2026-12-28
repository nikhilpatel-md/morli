// Works at the site root (Netlify) and under /morli/ (GitHub Pages): every path is relative to where sw.js is served.
const BASE = new URL("./", self.location.href).pathname;
const at = (p) => BASE + p;
const CACHE = "morli-shell-v7.0-stories-words-jigsaw";
const VOICE_CACHE = "morli-voice-v7.0-stories-words-jigsaw";
const SHELL = ["", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"].map(at);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE && key !== VOICE_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(BASE)) return;

  // Voice clips: cache-first for immutable MP3s (preserving Safari range requests when present).
  if (url.pathname.startsWith(at("voice/"))) {
    // Always fetch manifest fresh when online, fall back to cache when offline
    if (url.pathname.endsWith("manifest.json")) {
      event.respondWith(
        fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(VOICE_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
            }
            return response;
          })
          .catch(() => caches.match(request))
      );
      return;
    }

    // For Safari partial Range requests, let network handle online, or synthesize from cached full response offline
    if (request.headers.has("range")) {
      event.respondWith(
        fetch(request).catch(async () => {
          const cached = await caches.match(url.href);
          if (cached) return cached;
          return new Response(null, { status: 503 });
        })
      );
      return;
    }

    event.respondWith(
      caches.open(VOICE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok && response.status === 200) {
          cache.put(request, response.clone()).catch(() => undefined);
        }
        return response;
      })
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match(at("")))),
  );
});
