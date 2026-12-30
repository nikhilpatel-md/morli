import { useEffect, useRef } from "react";

/**
 * Counts time spent in learning activities while the app is visible.
 * Pauses after two minutes without a touch or key press, so a forgotten open screen is not counted.
 */
export function useRecapTimer(
  childId: string | null,
  active: boolean,
  save: (childId: string, seconds: number) => void
): void {
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  useEffect(() => {
    if (!childId || !active) return;
    let last = Date.now();
    let lastInteraction = last;
    let pending = 0;

    const tick = () => {
      const now = Date.now();
      const elapsed = Math.max(0, Math.min(now - last, 5000));
      if (document.visibilityState === "visible" && now - lastInteraction <= 120000) {
        pending += elapsed / 1000;
      }
      last = now;
    };
    const flush = () => {
      tick();
      const whole = Math.floor(pending);
      if (whole > 0) {
        pending -= whole;
        saveRef.current(childId, whole);
      }
    };
    const interact = () => {
      lastInteraction = Date.now();
    };
    const visibility = () => {
      if (document.visibilityState === "hidden") flush();
      else {
        last = Date.now();
        lastInteraction = last;
      }
    };

    const interval = window.setInterval(tick, 1000);
    const saver = window.setInterval(flush, 60000);
    window.addEventListener("pointerdown", interact, { capture: true, passive: true });
    window.addEventListener("keydown", interact, { capture: true });
    window.addEventListener("touchmove", interact, { capture: true, passive: true });
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      flush();
      window.clearInterval(interval);
      window.clearInterval(saver);
      window.removeEventListener("pointerdown", interact, true);
      window.removeEventListener("keydown", interact, true);
      window.removeEventListener("touchmove", interact, true);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [childId, active]);
}
