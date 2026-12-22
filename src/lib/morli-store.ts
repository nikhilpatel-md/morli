import { isWebSampleMode } from "./access";
import { UNLOCK_PRODUCT_ID } from "./morli-config";
import { isNativeMorliApp } from "./native-app";

export type StoreOffer = {
  productId: string;
  title: string;
  price: string;
  unlocked: boolean;
};

type MorliStorePlugin = {
  getOffer: (opts: { productId: string }) => Promise<StoreOffer>;
  purchase: (opts: { productId: string }) => Promise<StoreOffer>;
  restore: (opts: { productId: string }) => Promise<StoreOffer>;
};

function plugin(): MorliStorePlugin | null {
  if (typeof window === "undefined") return null;
  const cap = (window as Window & { Capacitor?: { Plugins?: { MorliStore?: MorliStorePlugin } } }).Capacitor;
  return cap?.Plugins?.MorliStore ?? null;
}

const FALLBACK_OFFER: StoreOffer = {
  productId: UNLOCK_PRODUCT_ID,
  title: "Unlock all of Morli",
  price: "$4.99",
  unlocked: false,
};

export async function loadStoreOffer(): Promise<StoreOffer> {
  if (!isNativeMorliApp()) {
    return { ...FALLBACK_OFFER, unlocked: !isWebSampleMode() };
  }
  try {
    const store = plugin();
    if (!store) return FALLBACK_OFFER;
    return await store.getOffer({ productId: UNLOCK_PRODUCT_ID });
  } catch {
    return FALLBACK_OFFER;
  }
}

export async function purchaseUnlock(): Promise<StoreOffer> {
  const store = plugin();
  if (!store) throw new Error("Purchases are available in the Morli iPhone and iPad app.");
  return store.purchase({ productId: UNLOCK_PRODUCT_ID });
}

export async function restoreUnlock(): Promise<StoreOffer> {
  const store = plugin();
  if (!store) throw new Error("Restore is available in the Morli iPhone and iPad app.");
  return store.restore({ productId: UNLOCK_PRODUCT_ID });
}
