import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const nativeRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(nativeRoot, "..");
const require = createRequire(join(repoRoot, "package.json"));
const sharp = require("sharp");
const sourceIcon = join(repoRoot, "public", "icons", "icon-512.png");
const cream = { r: 255, g: 246, b: 232, alpha: 1 };

const iosDir = join(nativeRoot, "ios", "App", "App", "Assets.xcassets", "AppIcon.appiconset");
const splashDir = join(nativeRoot, "ios", "App", "App", "Assets.xcassets", "Splash.imageset");
const storeDir = join(nativeRoot, "store");

mkdirSync(iosDir, { recursive: true });
mkdirSync(splashDir, { recursive: true });
mkdirSync(storeDir, { recursive: true });

async function squareIcon(size) {
  const peacock = await sharp(sourceIcon)
    .resize(Math.round(size * 0.78), Math.round(size * 0.78), { fit: "contain", background: cream })
    .flatten({ background: cream })
    .png()
    .toBuffer();

  return sharp({
    create: { width: size, height: size, channels: 3, background: cream },
  })
    .composite([{ input: peacock, gravity: "centre" }])
    .png()
    .toBuffer();
}

async function splash(size) {
  const mark = await squareIcon(Math.round(size * 0.28));
  return sharp({
    create: { width: size, height: size, channels: 3, background: cream },
  })
    .composite([{ input: mark, gravity: "centre" }])
    .png()
    .toBuffer();
}

const iconSlots = [
  { idiom: "iphone", size: "20x20", scale: "2x", px: 40 },
  { idiom: "iphone", size: "20x20", scale: "3x", px: 60 },
  { idiom: "iphone", size: "29x29", scale: "2x", px: 58 },
  { idiom: "iphone", size: "29x29", scale: "3x", px: 87 },
  { idiom: "iphone", size: "40x40", scale: "2x", px: 80 },
  { idiom: "iphone", size: "40x40", scale: "3x", px: 120 },
  { idiom: "iphone", size: "60x60", scale: "2x", px: 120 },
  { idiom: "iphone", size: "60x60", scale: "3x", px: 180 },
  { idiom: "ipad", size: "20x20", scale: "1x", px: 20 },
  { idiom: "ipad", size: "20x20", scale: "2x", px: 40 },
  { idiom: "ipad", size: "29x29", scale: "1x", px: 29 },
  { idiom: "ipad", size: "29x29", scale: "2x", px: 58 },
  { idiom: "ipad", size: "40x40", scale: "1x", px: 40 },
  { idiom: "ipad", size: "40x40", scale: "2x", px: 80 },
  { idiom: "ipad", size: "76x76", scale: "1x", px: 76 },
  { idiom: "ipad", size: "76x76", scale: "2x", px: 152 },
  { idiom: "ipad", size: "83.5x83.5", scale: "2x", px: 167 },
  { idiom: "ios-marketing", size: "1024x1024", scale: "1x", px: 1024 },
];

const images = [];
for (const slot of iconSlots) {
  const filename = `icon-${slot.px}.png`;
  writeFileSync(join(iosDir, filename), await squareIcon(slot.px));
  images.push({
    idiom: slot.idiom,
    size: slot.size,
    scale: slot.scale,
    filename,
  });
}

writeFileSync(
  join(iosDir, "Contents.json"),
  JSON.stringify({ images, info: { author: "xcode", version: 1 } }, null, 2)
);

const splashBuf = await splash(2732);
for (const name of ["splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"]) {
  writeFileSync(join(splashDir, name), splashBuf);
}
writeFileSync(
  join(splashDir, "Contents.json"),
  JSON.stringify(
    {
      images: [
        { idiom: "universal", filename: "splash-2732x2732.png", scale: "1x" },
        { idiom: "universal", filename: "splash-2732x2732-1.png", scale: "2x" },
        { idiom: "universal", filename: "splash-2732x2732-2.png", scale: "3x" },
      ],
      info: { author: "xcode", version: 1 },
    },
    null,
    2
  )
);

writeFileSync(join(storeDir, "AppIcon-1024.png"), await squareIcon(1024));
writeFileSync(join(storeDir, "Splash-2732.png"), splashBuf);
console.log("Generated iOS app icons, splash images, and App Store 1024 icon.");
