import type { NextConfig } from "next";
import appConfig from "./native/app-config.json";

// Morli v3 is a static site (no server routes): "next build" writes it to out/, which Netlify serves as-is.
// GitHub Pages serves the site under /morli/, so scripts/build-gh-pages.sh sets MORLI_BASE_PATH=/morli.
// With no MORLI_BASE_PATH (Netlify), the site is built at the root exactly as before.
const basePath = process.env.MORLI_BASE_PATH || "";
const webSample = process.env.MORLI_WEB_SAMPLE === "1" ? "1" : "";
const unlockAll = process.env.MORLI_UNLOCK_ALL === "1" ? "1" : "";

const nextConfig: NextConfig = {
  output: "export",
  ...(basePath ? { basePath } : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_MORLI_WEB_SAMPLE: webSample,
    NEXT_PUBLIC_MORLI_UNLOCK_ALL: unlockAll,
    NEXT_PUBLIC_UNLOCK_PRODUCT_ID: appConfig.unlockProductId,
    NEXT_PUBLIC_APP_STORE_URL: appConfig.appStoreUrl,
  },
  outputFileTracingRoot: import.meta.dirname,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
