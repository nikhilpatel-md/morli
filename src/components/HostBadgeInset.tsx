"use client";

import { useEffect } from "react";

/**
 * Netlify's free plan injects a "Powered by Netlify" badge (#nl-badge-frame) fixed to the
 * bottom-right corner. Measures its exact height + 10px breathing room and exposes it as
 * --host-badge-h so every bottom nav, Continue button, and book footer stays 100% tappable.
 */
export function HostBadgeInset() {
  useEffect(() => {
    const root = document.documentElement;
    let frame: HTMLElement | null = null;
    let resize: ResizeObserver | null = null;
    const update = () => {
      const rect = frame && frame.isConnected ? frame.getBoundingClientRect() : null;
      const rawH = rect && rect.height > 0 ? Math.min(window.innerHeight - rect.top, 120) : 0;
      const height = rawH > 0 ? Math.round(rawH + 10) : 0;
      root.style.setProperty("--host-badge-h", `${height}px`);
    };
    const find = () => {
      const next =
        document.getElementById("nl-badge-frame") ??
        document.getElementById("nl-hud-frame") ??
        (document.querySelector('iframe[src*="netlify"]') as HTMLElement | null);
      if (next === frame) return update();
      resize?.disconnect();
      frame = next;
      if (frame && typeof ResizeObserver !== "undefined") {
        resize = new ResizeObserver(update);
        resize.observe(frame);
      }
      update();
    };
    find();
    const watch = new MutationObserver(find);
    watch.observe(document.body, { childList: true });
    window.addEventListener("resize", update);
    return () => {
      watch.disconnect();
      resize?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  return null;
}
