import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const nativeRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(nativeRoot, "..");
const outDir = join(repoRoot, "out");
const wwwDir = join(nativeRoot, "www");
const voiceDir = join(outDir, "voice", "gu");

if (!existsSync(join(outDir, "index.html"))) {
  console.error("Missing web build at out/index.html. Run `npm run build` in the repo root first.");
  process.exit(1);
}

if (!existsSync(voiceDir)) {
  console.error("Missing Gujarati voice clips in out/voice/gu.");
  process.exit(1);
}

const clips = readdirSync(voiceDir).filter((name) => name.endsWith(".mp3"));
if (clips.length < 384) {
  console.error(`Expected at least 384 bundled voice clips, found ${clips.length}.`);
  process.exit(1);
}

function collectTextFiles(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) files.push(...collectTextFiles(path));
    else if (/\.(html|js|txt|json)$/.test(name)) files.push(path);
  }
  return files;
}

const bundledText = collectTextFiles(outDir)
  .map((path) => readFileSync(path, "utf8"))
  .join("\n");
if (
  !bundledText.includes("Continue Learning") ||
  !bundledText.includes("Tracing Practice") ||
  !bundledText.includes("morli-shell-v7.3.1-pomegranate") ||
  !bundledText.includes("morli-voice-v7.3.1-pomegranate")
) {
  console.error("Bundled web assets are missing the v7.3.1 pomegranate cache marker.");
  process.exit(1);
}

rmSync(wwwDir, { recursive: true, force: true });
mkdirSync(wwwDir, { recursive: true });
cpSync(outDir, wwwDir, { recursive: true });

const bytes = clips.reduce((sum, name) => sum + statSync(join(voiceDir, name)).size, 0);
console.log(`Copied web build into native/www with ${clips.length} voice clips (${Math.round(bytes / 1024)} KB).`);
