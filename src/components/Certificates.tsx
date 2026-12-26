"use client";

import { Award, Download, Printer, Share2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { KidProgress } from "@/content/types";
import {
  CERTIFICATE_LINE,
  formatCertificateDate,
  getEarnedCertificates,
  type CertificateDef,
} from "@/lib/certificates";
import { playVictoryFanfare } from "@/lib/sfx";
import { say } from "@/lib/speech";
import { Mascot } from "./Mascot";
import { Button } from "./ui/button";

/**
 * Morli v6.6: printable certificates.
 * The certificate is drawn on a canvas (landscape, fits Letter or A4 on one page) so the saved PNG
 * and the printed page look the same, with correct Gujarati shaping from the app's own font.
 */

const W = 1600;
const H = 1132;

const PEACOCK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 170">
<g transform="translate(100 108) scale(1.08) translate(-100 -108)">
<ellipse cx="62" cy="78" rx="16" ry="38" fill="#1aa6b8" transform="rotate(-28 62 78)"/>
<ellipse cx="78" cy="62" rx="16" ry="42" fill="#0f8f86" transform="rotate(-12 78 62)"/>
<ellipse cx="98" cy="54" rx="16" ry="46" fill="#147aaf"/>
<ellipse cx="118" cy="62" rx="16" ry="42" fill="#2f8f55" transform="rotate(12 118 62)"/>
<ellipse cx="134" cy="78" rx="16" ry="36" fill="#ef8b1f" transform="rotate(26 134 78)"/>
<circle cx="78" cy="58" r="6" fill="#fff6e8"/><circle cx="78" cy="58" r="3" fill="#1e2a4a"/>
<circle cx="98" cy="48" r="6" fill="#fff6e8"/><circle cx="98" cy="48" r="3" fill="#1e2a4a"/>
<circle cx="118" cy="58" r="6" fill="#fff6e8"/><circle cx="118" cy="58" r="3" fill="#1e2a4a"/>
</g>
<ellipse cx="108" cy="118" rx="40" ry="32" fill="#0f8f86"/>
<ellipse cx="112" cy="124" rx="22" ry="18" fill="#fff6e8"/>
<path d="M124 96c10-16 18-22 22-18" stroke="#0b6e68" stroke-width="10" stroke-linecap="round" fill="none"/>
<circle cx="146" cy="72" r="22" fill="#128f86"/>
<circle cx="140" cy="78" r="6" fill="#ffd0dc" opacity="0.8"/>
<path d="M138 70c3 5 10 5 13 0" stroke="#1e2a4a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M164 74l14 4-14 6z" fill="#f2c14e"/>
<path d="M140 54c2-12 8-14 8-14M148 52c4-12 12-10 12-10M156 56c6-10 14-6 14-6" stroke="#ef8b1f" stroke-width="3" stroke-linecap="round" fill="none"/>
</svg>`;

let peacockPromise: Promise<HTMLImageElement> | null = null;
function loadPeacock(): Promise<HTMLImageElement> {
  if (!peacockPromise) {
    peacockPromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(PEACOCK_SVG);
    });
  }
  return peacockPromise;
}

async function ensureFonts() {
  try {
    await Promise.all([
      document.fonts.load('700 60px "Noto Sans Gujarati"', "પ્રમાણપત્ર"),
      document.fonts.load('800 60px "Noto Sans Gujarati"', "પ્રમાણપત્ર"),
      document.fonts.load('700 60px "Fredoka"', "Certificate"),
      document.fonts.load('600 60px "Fredoka"', "Certificate"),
    ]);
    await document.fonts.ready;
  } catch {
    // fonts fall back to system fonts
  }
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, startPx: number, font: (px: number) => string) {
  let px = startPx;
  ctx.font = font(px);
  while (px > 28 && ctx.measureText(text).width > maxWidth) {
    px -= 4;
    ctx.font = font(px);
  }
  return px;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function drawCertificate(canvas: HTMLCanvasElement, def: CertificateDef, childName: string, earnedOn: string) {
  await ensureFonts();
  const peacock = await loadPeacock().catch(() => null);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const GU = '"Noto Sans Gujarati", sans-serif';
  const EN = '"Fredoka", "Noto Sans Gujarati", sans-serif';

  // Background and borders
  ctx.fillStyle = "#fffdf6";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fff7e0";
  roundRect(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = def.color;
  roundRect(ctx, 40, 40, W - 80, H - 80, 30);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#e2b84a";
  roundRect(ctx, 66, 66, W - 132, H - 132, 22);
  ctx.stroke();

  // Corner dots
  ctx.fillStyle = "#e2b84a";
  for (const [x, y] of [[92, 92], [W - 92, 92], [92, H - 92], [W - 92, H - 92]]) {
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  if (peacock) ctx.drawImage(peacock, W / 2 - 130, 84, 260, 221);

  ctx.fillStyle = "#0f7f78";
  ctx.font = `800 64px ${GU}`;
  ctx.fillText("પ્રમાણપત્ર", W / 2, 372);

  ctx.fillStyle = "#1e2a4a";
  ctx.font = `700 58px ${EN}`;
  ctx.fillText("Certificate of Achievement", W / 2, 440);

  ctx.fillStyle = "#6b7280";
  ctx.font = `600 34px ${EN}`;
  ctx.fillText("This certificate is proudly presented to", W / 2, 510);
  ctx.font = `600 32px ${GU}`;
  ctx.fillText("આ પ્રમાણપત્ર ગર્વથી આપવામાં આવે છે", W / 2, 552);

  // Child's own profile name
  const name = childName.trim() || "Morli Learner";
  ctx.fillStyle = def.color;
  fitText(ctx, name, W - 360, 110, (px) => `700 ${px}px ${EN}`);
  ctx.fillText(name, W / 2, 672);
  ctx.strokeStyle = "#e2b84a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 380, 700);
  ctx.lineTo(W / 2 + 380, 700);
  ctx.stroke();

  ctx.fillStyle = "#1e2a4a";
  fitText(ctx, def.titleGu, W - 300, 50, (px) => `700 ${px}px ${GU}`);
  ctx.fillText(def.titleGu, W / 2, 770);
  ctx.fillStyle = "#374151";
  fitText(ctx, def.titleEn, W - 300, 44, (px) => `600 ${px}px ${EN}`);
  ctx.fillText(def.titleEn, W / 2, 830);

  // Seal
  ctx.beginPath();
  ctx.arc(W / 2, 935, 58, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd666";
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = def.color;
  ctx.stroke();
  ctx.font = "64px serif";
  ctx.fillText(def.icon, W / 2, 958);

  const dateText = formatCertificateDate(earnedOn);
  ctx.fillStyle = "#374151";
  ctx.font = `600 32px ${EN}`;
  ctx.textAlign = "left";
  ctx.fillText("Date: " + dateText, 150, 1040);
  ctx.textAlign = "right";
  ctx.fillText("Morli · Learn Gujarati", W - 150, 1040);

  ctx.textAlign = "center";
  ctx.fillStyle = "#9ca3af";
  ctx.font = `500 24px ${EN}`;
  ctx.fillText("morliapp.com", W / 2, 1052);
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}

function fileName(def: CertificateDef, childName: string) {
  const safe = (childName || "morli").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "morli";
  return `morli-certificate-${safe}-${def.id}.png`;
}

/** One certificate with Print and Save/Share image buttons. */
export function CertificateView({
  def,
  earnedOn,
  childName,
  onBack,
  onClose,
}: {
  def: CertificateDef;
  earnedOn: string;
  childName: string;
  onBack?: () => void;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const printRef = useRef<HTMLImageElement | null>(null);
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    void drawCertificate(canvas, def, childName, earnedOn).then(async () => {
      const blob = await canvasToBlob(canvas);
      if (!blob || cancelled) return;
      url = URL.createObjectURL(blob);
      setPngUrl(url);
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [def, childName, earnedOn]);

  const onPrint = () => {
    document.body.classList.add("morli-printing-certificate");
    const done = () => {
      document.body.classList.remove("morli-printing-certificate");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
    window.setTimeout(done, 1500);
  };

  const onSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blob = await canvasToBlob(canvas);
    if (!blob) return;
    const file = new File([blob], fileName(def, childName), { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean; share?: (d: ShareData) => Promise<void> };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], title: "Morli certificate" });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    setNote("Image saved!");
    window.setTimeout(() => setNote(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Certificate" data-testid="certificate-view">
      <div className="flex max-h-[96dvh] w-full max-w-3xl flex-col gap-3 overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          {onBack ? (
            <button type="button" onClick={onBack} data-testid="certificate-back-btn" className="rounded-full border-2 border-[#e5e7eb] px-3 py-1.5 text-sm font-extrabold text-soft">
              ‹ My certificates
            </button>
          ) : (
            <span />
          )}
          <button type="button" onClick={onClose} aria-label="Close certificate" data-testid="certificate-close-btn" className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft">
            <X className="h-5 w-5" />
          </button>
        </div>
        <canvas
          ref={canvasRef}
          data-testid="certificate-canvas"
          role="img"
          aria-label={`Certificate for ${childName}: ${def.label}`}
          className="block h-auto w-full rounded-xl border border-[#f1e2bd]"
        />
        <div className="grid grid-cols-2 gap-2">
          <Button variant="paper" size="lg" onClick={onPrint} data-testid="certificate-print-btn" className="uppercase tracking-wider">
            <Printer className="h-5 w-5" /> Print
          </Button>
          <Button size="lg" onClick={() => void onSave()} data-testid="certificate-save-btn" className="uppercase tracking-wider">
            <Download className="h-5 w-5" /> Save image
          </Button>
        </div>
        <div className="min-h-[18px] text-center text-xs font-bold text-soft" aria-live="polite" data-testid="certificate-note">
          {note ?? "Print on Letter or A4 paper, or save the picture to share with family."}
        </div>
      </div>
      {/* Print-only copy: shown alone when printing, one landscape page. */}
      {pngUrl &&
        createPortal(
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={printRef} src={pngUrl} alt="" className="certificate-print-sheet" data-testid="certificate-print-sheet" />,
          document.body
        )}
    </div>
  );
}

/** "My certificates": earned certificates can be reopened; upcoming ones are shown gently. */
export function MyCertificatesModal({
  progress,
  childName,
  onClose,
  initialId,
}: {
  progress: KidProgress;
  childName: string;
  onClose: () => void;
  initialId?: string | null;
}) {
  const earned = getEarnedCertificates(progress);
  const [openId, setOpenId] = useState<string | null>(initialId ?? null);
  const open = openId ? earned.find((e) => e.def.id === openId) : undefined;
  if (open) {
    return <CertificateView def={open.def} earnedOn={open.earnedOn} childName={childName} onBack={() => setOpenId(null)} onClose={onClose} />;
  }
  return (
    <div className="fixed inset-0 z-[65] flex items-end justify-center bg-black/45 sm:items-center" role="dialog" aria-modal="true" aria-label="My certificates" data-testid="my-certificates-modal" onClick={onClose}>
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#fffdf6] shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b-2 border-[#f1e2bd] bg-white px-4 py-3">
          <div>
            <div className="text-lg font-extrabold text-ink">🏅 My Certificates</div>
            <div className="text-xs font-bold text-soft" data-testid="my-certificates-count">
              {childName} · {earned.length} earned
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close my certificates" data-testid="close-my-certificates" className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-4 pb-6 pt-3">
          {earned.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl bg-[#fff7e0] p-5 text-center" data-testid="my-certificates-empty">
              <Mascot mood="cheer" className="h-24 w-28" />
              <div className="text-sm font-extrabold text-ink">Your first certificate is on its way!</div>
              <div className="text-xs font-bold text-soft">Finish every lesson in a unit, collect 7 stickers, or learn 3 days in a row.</div>
            </div>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {earned.map(({ def, earnedOn }) => (
                <li key={def.id}>
                  <button
                    type="button"
                    data-testid={`certificate-item-${def.id}`}
                    onClick={() => setOpenId(def.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border-2 bg-white p-3 text-left shadow-[0_3px_0_#f1e2bd] active:translate-y-0.5 touch-manipulation"
                    style={{ borderColor: def.color }}
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-2xl" style={{ backgroundColor: "#fff3c4" }}>
                      {def.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-extrabold text-ink">{def.label}</span>
                      <span className="gu block text-sm font-bold text-[#0f7f78]">{def.titleGu}</span>
                      <span className="block text-xs font-bold text-soft">{formatCertificateDate(earnedOn)}</span>
                    </span>
                    <Award className="h-5 w-5 shrink-0 text-[#d9a400]" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/** Gentle celebration for a newly earned certificate. */
export function CertificateCelebration({
  def,
  onSee,
  onClose,
}: {
  def: CertificateDef;
  onSee: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    playVictoryFanfare();
    void say(CERTIFICATE_LINE);
  }, [def]);
  return (
    <div className="fixed inset-0 z-[62] flex items-center justify-center bg-[#1e2a4a]/50 px-4" role="dialog" aria-modal="true" aria-label="New certificate" data-testid="certificate-celebration">
      <div className="sticker-pop relative w-full max-w-sm rounded-3xl border-4 border-[#ffd666] bg-white px-5 pb-5 pt-4 text-center shadow-2xl">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#d97d00]">New certificate!</div>
        <div className="relative mx-auto mt-1 flex h-36 items-end justify-center">
          <Mascot mood="celebrate" className="h-32 w-36 sticker-dance" />
          <span className="absolute right-8 top-2 text-5xl" aria-hidden>{def.icon}</span>
        </div>
        <div className="gu text-2xl font-extrabold text-[#0f7f78]">અભિનંદન!</div>
        <div className="mt-1 text-lg font-extrabold text-ink" data-testid="certificate-celebration-label">{def.label}</div>
        <div className="gu text-sm font-bold text-soft">{def.titleGu}</div>
        <div className="mt-4 flex gap-2">
          <Button variant="paper" onClick={onClose} className="flex-1 uppercase tracking-wider" data-testid="certificate-celebration-later">
            Later
          </Button>
          <Button onClick={onSee} className="flex-1 uppercase tracking-wider" data-testid="certificate-celebration-see">
            <Share2 className="h-4 w-4" /> See it
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Home entry: a small card that opens My certificates. */
export function CertificatesCard({ progress, onOpen }: { progress: KidProgress; onOpen: () => void }) {
  const n = getEarnedCertificates(progress).length;
  return (
    <button
      type="button"
      onClick={onOpen}
      data-testid="open-my-certificates"
      className="flex w-full items-center gap-3 rounded-2xl border-2 border-[#f1e2bd] bg-white px-4 py-3 text-left shadow-[0_3px_0_#f1e2bd] active:translate-y-0.5 touch-manipulation"
    >
      <span className="text-2xl" aria-hidden>🏅</span>
      <span className="flex-1">
        <span className="block text-sm font-extrabold text-ink">My Certificates · પ્રમાણપત્ર</span>
        <span className="block text-xs font-bold text-soft">
          {n === 0 ? "Finish a unit, collect stickers, or keep a streak to earn one" : `${n} earned · tap to see and print`}
        </span>
      </span>
      <span className="text-soft">›</span>
    </button>
  );
}
