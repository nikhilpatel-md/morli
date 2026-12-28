import type { Metadata, Viewport } from "next";
import "@fontsource/fredoka/latin-400.css";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/noto-sans-gujarati/gujarati-400.css";
import "@fontsource/noto-sans-gujarati/gujarati-700.css";
import "./globals.css";
import { HostBadgeInset } from "@/components/HostBadgeInset";
import { NativeScreenshotDriver } from "@/components/NativeScreenshotDriver";

// "" on Netlify, "/morli" on GitHub Pages (set at build time by next.config.ts).
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "Morli · Learn Gujarati for Kids",
  description:
    "Fun Gujarati letters, tracing, stories and games for kids ages 4 to 12, in a natural Gujarati voice.",
  applicationName: "Morli",
  manifest: `${BASE}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    title: "Morli",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: `${BASE}/favicon.png`, sizes: "32x32", type: "image/png" },
      { url: `${BASE}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: `${BASE}/icons/apple-touch-icon.png`, sizes: "180x180", type: "image/png" }],
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#1E2A4A",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-dvh antialiased">
        {children}
        <HostBadgeInset />
        <NativeScreenshotDriver />
      </body>
    </html>
  );
}
