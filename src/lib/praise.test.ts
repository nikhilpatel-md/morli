import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { PRAISE_POOL, nextPraise, resetPraise } from "./praise";
import { speechKey } from "./clip-plan";

describe("varied praise", () => {
  it("has 6 short Gujarati praise words including Shabash", () => {
    expect(PRAISE_POOL.length).toBe(6);
    expect(PRAISE_POOL.map((p) => p.gu)).toContain("શાબાશ!");
    expect(new Set(PRAISE_POOL.map((p) => p.gu)).size).toBe(6);
  });

  it("never repeats the same praise twice in a row and uses every word", () => {
    resetPraise();
    const seen: string[] = [];
    for (let i = 0; i < 600; i++) seen.push(nextPraise().gu);
    for (let i = 1; i < seen.length; i++) expect(seen[i]).not.toBe(seen[i - 1]);
    expect(new Set(seen).size).toBe(6);
  });

  it("every praise word has a built-in Chirp 3 HD clip", () => {
    const dir = path.join(__dirname, "../../public/voice/gu");
    const manifest = JSON.parse(readFileSync(path.join(dir, "manifest.json"), "utf8")) as { clips: string[] };
    for (const p of PRAISE_POOL) {
      const key = speechKey(p.gu);
      expect(manifest.clips.includes(key), p.gu).toBe(true);
      expect(existsSync(path.join(dir, key + ".mp3")), p.gu).toBe(true);
    }
  });
});
