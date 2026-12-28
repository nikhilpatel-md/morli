"use client";

import { Lock, X } from "lucide-react";
import { useEffect, useState } from "react";
import { APP_STORE_URL } from "@/lib/morli-config";
import { isNativeMorliApp } from "@/lib/native-app";
import { isWebSampleMode } from "@/lib/access";
import { loadStoreOffer, purchaseUnlock, restoreUnlock, type StoreOffer } from "@/lib/morli-store";
import { Button } from "./ui/button";

export function UnlockPaywall({
  onClose,
  onUnlocked,
}: {
  onClose: () => void;
  onUnlocked: () => void;
}) {
  const native = isNativeMorliApp();
  const webSample = isWebSampleMode();
  const [offer, setOffer] = useState<StoreOffer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadStoreOffer().then(setOffer);
  }, []);

  async function handlePurchase() {
    setBusy(true);
    setError(null);
    try {
      const next = await purchaseUnlock();
      setOffer(next);
      if (next.unlocked) onUnlocked();
    } catch (err) {
      setError(err instanceof Error ? err.message : "The purchase could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRestore() {
    setBusy(true);
    setError(null);
    try {
      const next = await restoreUnlock();
      setOffer(next);
      if (next.unlocked) onUnlocked();
      else setError("No previous unlock was found for this Apple ID.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Restore could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-4 sm:items-center"
      onClick={onClose}
      data-testid="unlock-paywall"
    >
      <div
        className="card story-in flex w-full max-w-md flex-col gap-4 p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff8eb] text-[#d97d00]">
              <Lock className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-extrabold text-ink">Unlock all of Morli</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close unlock screen"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-soft">
          Unit 1 stays free. One purchase unlocks the rest of the letters, stories, and games for this
          family, including Family Sharing.
        </p>

        {native ? (
          <>
            <div className="rounded-2xl border-2 border-[#ffe2c2] bg-[#fff8eb] px-4 py-3 text-center">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#c86d00]">
                {offer?.title ?? "Unlock all of Morli"}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-ink" data-testid="unlock-price">
                {offer?.price ?? "$4.99"}
              </div>
              <div className="mt-1 text-[11px] font-bold text-soft">One-time purchase · Family Sharing</div>
            </div>
            {error && (
              <div className="rounded-xl border-2 border-[#ffc1c1] bg-[#ffdfe0] px-3 py-2 text-xs font-bold text-[#c92a2a]">
                {error}
              </div>
            )}
            <Button
              size="lg"
              data-testid="unlock-buy-btn"
              disabled={busy}
              onClick={() => void handlePurchase()}
              className="w-full"
            >
              {busy ? "Please wait..." : `Unlock for ${offer?.price ?? "$4.99"}`}
            </Button>
            <Button
              variant="paper"
              size="lg"
              data-testid="unlock-restore-btn"
              disabled={busy}
              onClick={() => void handleRestore()}
              className="w-full"
            >
              Restore Purchases
            </Button>
          </>
        ) : webSample ? (
          <>
            <p className="text-sm text-ink">
              The full Morli app for iPhone and iPad includes every unit after this free sample.
            </p>
            <a
              href={APP_STORE_URL}
              data-testid="web-sample-app-store-link"
              className="inline-flex min-h-13 w-full items-center justify-center rounded-2xl border-b-4 border-[#1488c4] bg-[#1cb0f6] px-6 text-base font-bold text-white"
            >
              Get the full app on the App Store
            </a>
          </>
        ) : null}
      </div>
    </div>
  );
}
