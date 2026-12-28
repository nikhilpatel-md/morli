"use client";

import { useEffect } from "react";
import { isNativeMorliApp } from "@/lib/native-app";

let tourStarted = false;

function sleep(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function waitFor<T extends Element>(selector: string, timeoutMs = 12000): Promise<T | null> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const node = document.querySelector(selector);
    if (node) return node as T;
    await sleep(150);
  }
  return null;
}

function click(selector: string) {
  const node = document.querySelector(selector) as HTMLElement | null;
  node?.click();
  return Boolean(node);
}

async function mark(step: string) {
  console.log(`MORLI_SHOT:${step}`);
  const cap = (window as Window & {
    Capacitor?: { Plugins?: { MorliScreenshots?: { mark?: (opts: { step: string }) => Promise<{ acked?: boolean }> } } };
  }).Capacitor;
  const result = await cap?.Plugins?.MorliScreenshots?.mark?.({ step });
  if (result && result.acked === false) {
    throw new Error(`Screenshot capture did not acknowledge ${step}`);
  }
}

async function requireScreen(selector: string, step: string) {
  const node = await waitFor(selector, 15000);
  if (!node) {
    await mark(`failed-${step}`);
    throw new Error(`Screenshot tour never reached ${step}`);
  }
  await sleep(800);
  await mark(step);
}

async function runScreenshotTour() {
  const welcome = await waitFor('[data-testid="welcome-try-local"]', 20000);
  if (!welcome) {
    await mark("failed-welcome");
    return;
  }
  await sleep(800);
  await mark("welcome");

  click('[data-testid="welcome-try-local"]');
  const nameInput = await waitFor<HTMLInputElement>('[data-testid="child-name-input"]');
  if (nameInput) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(nameInput, "Maya");
    nameInput.dispatchEvent(new Event("input", { bubbles: true }));
  }
  await sleep(300);
  click('[data-testid="child-save-btn"]');
  await waitFor('[data-testid="path-start-node"]');
  await sleep(400);
  click('[data-testid="path-start-node"]');
  await requireScreen('[data-testid="exit-lesson-btn"]', "lesson");

  click('[data-testid="exit-lesson-btn"]');
  await waitFor('[data-testid="nav-letters"]');
  click('[data-testid="nav-letters"]');
  await waitFor('[data-testid="tracing-practice-hub"]');
  const firstVowel = document.querySelector('[data-testid^="trace-tile-"]') as HTMLElement | null;
  firstVowel?.click();
  await requireScreen('[data-testid="tracing-studio"]', "tracing");

  click('[data-testid="trace-back-tiles-btn"]');
  await waitFor('[data-testid="nav-stories"]');
  click('[data-testid="nav-stories"]');
  await waitFor('[data-testid="story-card-story-u1"]');
  click('[data-testid="story-card-story-u1"]');
  await requireScreen('[data-testid="story-book-runner"]', "story");

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const closeStory = document.querySelector('[data-testid="story-exit-btn"]') as HTMLElement | null;
    closeStory?.click();
    await sleep(400);
    if (!document.querySelector('[data-testid="story-book-runner"]')) break;
  }
  await waitFor('[data-testid="nav-games"]');
  click('[data-testid="nav-games"]');
  await waitFor('[data-testid="play-balloon-pop"]', 15000);
  click('[data-testid="play-balloon-pop"]');
  await requireScreen('[data-testid="arcade-runner-balloon-pop"]', "game");

  const exitGame = document.querySelector('[data-testid="arcade-exit-btn"]') as HTMLElement | null;
  exitGame?.click();
  await waitFor('[data-testid="nav-learn"]');
  click('[data-testid="nav-learn"]');
  await sleep(400);
  const lockedBadge = Array.from(document.querySelectorAll("div")).find((node) =>
    (node.textContent ?? "").includes("Locked")
  );
  lockedBadge?.closest("section")?.querySelector("button")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  const unit2 = document.querySelector('[data-testid="path-node-u2-1"]') as HTMLElement | null;
  unit2?.click();
  await waitFor('[data-testid="gentle-lock-card"]');
  click('[data-testid="gentle-lock-ask-btn"]');
  const question = await waitFor<HTMLElement>('[data-testid="native-parent-gate-question"]');
  const match = question?.textContent?.match(/(\d+)\s*×\s*(\d+)/);
  const answer = match ? String(Number(match[1]) * Number(match[2])) : "";
  const input = document.querySelector('[data-testid="native-parent-gate-input"]') as HTMLInputElement | null;
  if (input && answer) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(input, answer);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  click('[data-testid="native-parent-gate-submit"]');
  await requireScreen('[data-testid="unlock-paywall"]', "paywall");
  await mark("done");
}

function startTourOnce() {
  if (tourStarted) return;
  tourStarted = true;
  void runScreenshotTour().catch((error) => {
    console.error(error);
  });
}

/** Native-only tour used by CI to land on App Store screenshot screens. */
export function NativeScreenshotDriver() {
  useEffect(() => {
    if (!isNativeMorliApp()) return;

    const startIfRequested = (url?: string) => {
      const href = url ?? window.location.href;
      if (href.includes("screenshots") || window.location.search.includes("screenshots=1")) {
        startTourOnce();
      }
    };

    const cap = (window as Window & {
      Capacitor?: {
        Plugins?: {
          App?: { addListener?: (event: string, cb: (data: { url: string }) => void) => void };
          MorliScreenshots?: { isEnabled?: () => Promise<{ enabled: boolean }> };
        };
      };
    }).Capacitor;

    const startFromNativeFlag = async () => {
      for (let attempt = 0; attempt < 20; attempt += 1) {
        try {
          const result = await cap?.Plugins?.MorliScreenshots?.isEnabled?.();
          if (result?.enabled) {
            startTourOnce();
            return;
          }
          if (result && result.enabled === false) return;
        } catch {
          // Plugin may not be ready on the first ticks after launch.
        }
        await sleep(250);
      }
    };
    void startFromNativeFlag();

    startIfRequested();
    cap?.Plugins?.App?.addListener?.("appUrlOpen", (data) => startIfRequested(data.url));
  }, []);

  return null;
}
