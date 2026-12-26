"use client";

// Morli v6.7: links to the For parents, Privacy, and Terms pages (static pages in public/).
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  const link = "font-extrabold text-[#1488c4] hover:underline";
  return (
    <footer
      data-testid="site-footer"
      className={
        compact
          ? "flex flex-col items-center gap-1 pt-1 text-center text-[11px] text-soft"
          : "mt-2 flex w-full flex-col items-center gap-1 pb-2 text-center text-xs text-soft"
      }
    >
      <nav aria-label="About Morli and policies" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <a href={`${BASE}/parents/`} data-testid="footer-parents" className={link}>
          For parents
        </a>
        <span aria-hidden="true">·</span>
        <a href={`${BASE}/privacy/`} data-testid="footer-privacy" className={link}>
          Privacy
        </a>
        <span aria-hidden="true">·</span>
        <a href={`${BASE}/terms/`} data-testid="footer-terms" className={link}>
          Terms
        </a>
      </nav>
      <p>Morli by Morli LLC · <a href="mailto:hello@morliapp.com" className="hover:underline">hello@morliapp.com</a></p>
    </footer>
  );
}
