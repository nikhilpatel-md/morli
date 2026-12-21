"use client";

import { useEffect } from "react";

/**
 * Netlify's free plan injects a "Powered by Netlify" badge (an iframe, #nl-badge-frame) fixed to the
 * bottom-right corner. It cannot be turned off on the free plan, and it sat on top of the bottom tabs.
 * This measures the badge and exposes its height as --host-badge-h, so bottom bars sit above it.
 * Without a badge (local, paid plan) the variable stays 0px.
 */
export function HostBadgeInset() {
  useEffect(() => {
    const root = document.documentElement;
    let frame: HTMLElement | null = null;
    let resize: ResizeObserver | null = null;
    const update = () => {
      // Room the badge takes from the bottom of the screen: its height plus its offset from the edge.
      const rect = frame && frame.isConnected ? frame.getBoundingClientRect() : null;
      const height = rect && rect.height > 0 ? Math.min(window.innerHeight - rect.top, 120) : 0;
      root.style.setProperty("--host-badge-h", `${Math.max(0, Math.round(height))}px`);
    };
    const find = () => {
      const next = document.getElementById("nl-badge-frame") ?? document.getElementById("nl-hud-frame");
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
    return () => {
      watch.disconnect();
      resize?.disconnect();
    };
  }, []);
  return null;
}
