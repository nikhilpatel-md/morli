"use client";

import { Check, Gem, Lock, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { SHOP_ITEMS, type ShopCategory } from "@/content/shop";
import type { KidProgress } from "@/content/types";
import { cn } from "@/lib/cn";
import { getAvailableGems, getEquippedShop, getUnlockedShopIds } from "@/lib/progress";
import { Mascot } from "./Mascot";
import { Button } from "./ui/button";

const CATEGORIES: { id: ShopCategory; label: string; emoji: string; hint: string }[] = [
  { id: "feather", label: "Feathers", emoji: "🦚", hint: "Changes Morli's peacock feathers!" },
  { id: "flower", label: "Flowers", emoji: "🌼", hint: "Blooms on your profile & Peacock Garden!" },
  { id: "kite", label: "Kites", emoji: "🪁", hint: "Flies in Kite Catch!" },
];

export function GemShopModal({
  progress,
  onBuy,
  onEquip,
  onClose,
  streakNote,
}: {
  progress: KidProgress;
  /** v7.7: the forgiving streak line, moved here from the Learn tab */
  streakNote?: string;
  onBuy: (itemId: string) => void;
  onEquip: (itemId: string) => void;
  onClose: () => void;
}) {
  const [category, setCategory] = useState<ShopCategory>("feather");
  const gems = getAvailableGems(progress);
  const unlocked = new Set(getUnlockedShopIds(progress));
  const equipped = getEquippedShop(progress);
  const items = SHOP_ITEMS.filter((i) => i.category === category);
  const activeCat = CATEGORIES.find((c) => c.id === category)!;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center sm:p-4"
      onClick={onClose}
      data-testid="gem-shop-modal"
    >
      <div
        className="card story-in flex max-h-[88dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#eef9ff] text-[#1cb0f6]">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-ink">Morli Gem Shop</h2>
              <p className="text-xs font-medium text-soft">Spend your earned gems on fun styles!</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              data-testid="shop-gems-balance"
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#bae6fd] bg-[#eef9ff] px-3 py-1.5 text-sm font-extrabold text-[#1488c4]"
            >
              <Gem className="h-4 w-4 fill-current text-[#1cb0f6]" />
              {gems}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Gem Shop"
              className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {streakNote && (
          <div className="flex items-center gap-2 rounded-2xl border-2 border-[#ffe2c2] bg-[#fffaf2] px-3.5 py-2 text-xs font-bold text-[#9a4d00]" data-testid="forgiving-streak-badge">
            <span aria-hidden>🛡️</span>
            <span>{streakNote}</span>
          </div>
        )}

        {/* Live Morli Preview */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#e5e7eb] bg-gradient-to-r from-[#f0fdf4] via-[#fffbeb] to-[#eef9ff] px-4 py-3">
          <div className="flex items-center gap-3">
            <Mascot mood="cheer" featherStyle={equipped.feather} className="h-16 w-20 shrink-0" />
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#1488c4]">
                Equipped Now
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5 text-xs font-bold text-ink">
                <span className="rounded-full bg-white px-2.5 py-0.5 shadow-sm">
                  {SHOP_ITEMS.find((i) => i.id === equipped.feather)?.emoji}{" "}
                  {SHOP_ITEMS.find((i) => i.id === equipped.feather)?.name}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 shadow-sm">
                  {SHOP_ITEMS.find((i) => i.id === equipped.flower)?.emoji}{" "}
                  {SHOP_ITEMS.find((i) => i.id === equipped.flower)?.name}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 shadow-sm">
                  {SHOP_ITEMS.find((i) => i.id === equipped.kite)?.emoji}{" "}
                  {SHOP_ITEMS.find((i) => i.id === equipped.kite)?.name}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Shop categories">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`shop-cat-${cat.id}`}
                onClick={() => setCategory(cat.id)}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 px-3 py-2 text-xs font-extrabold transition touch-manipulation",
                  active
                    ? "border-[#1488c4] bg-[#eef9ff] text-[#1488c4]"
                    : "border-[#e5e7eb] bg-white text-soft hover:border-[#cbd5e1]"
                )}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs font-semibold text-soft">{activeCat.hint}</p>

        {/* Shop Item Cards */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {items.map((item) => {
            const owned = unlocked.has(item.id);
            const isEquipped = equipped[item.category] === item.id;
            const canAfford = gems >= item.cost;

            return (
              <div
                key={item.id}
                data-testid={`shop-item-${item.id}`}
                className={cn(
                  "flex flex-col justify-between gap-2.5 rounded-2xl border-2 p-3.5 transition",
                  isEquipped
                    ? "border-[#58cc02] bg-[#f6ffed]"
                    : "border-[#e5e7eb] bg-white"
                )}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl text-white shadow-sm"
                    style={{
                      background: `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`,
                    }}
                  >
                    {item.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-ink">{item.name}</div>
                    <div className="gu text-xs font-bold text-[#1488c4]">{item.gu}</div>
                    <p className="mt-0.5 text-[11px] leading-snug text-soft">{item.description}</p>
                  </div>
                </div>

                {isEquipped ? (
                  <div className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-[#e8f8dc] py-2 text-xs font-extrabold text-[#46a302]">
                    <Check className="h-4 w-4" />
                    Equipped
                  </div>
                ) : owned ? (
                  <button
                    type="button"
                    onClick={() => onEquip(item.id)}
                    className="w-full rounded-xl border-2 border-[#58cc02] border-b-4 bg-white py-2 text-xs font-extrabold text-[#46a302] active:translate-y-0.5 active:border-b-2 touch-manipulation"
                  >
                    Equip
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuy(item.id)}
                    className={cn(
                      "inline-flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 py-2 text-xs font-extrabold transition touch-manipulation",
                      canAfford
                        ? "border-[#1488c4] bg-[#1cb0f6] text-white active:translate-y-0.5 active:border-b-2"
                        : "cursor-not-allowed border-[#e5e7eb] bg-[#f3f4f6] text-soft"
                    )}
                  >
                    {canAfford ? (
                      <>
                        <Gem className="h-3.5 w-3.5 fill-current" />
                        Unlock for {item.cost}
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        Need {item.cost} Gems
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <Button type="button" variant="paper" onClick={onClose} className="w-full">
          Done
        </Button>
      </div>
    </div>
  );
}
