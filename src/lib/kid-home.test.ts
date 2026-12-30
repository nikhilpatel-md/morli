import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// v7.6: the kid home is simplified (Nikhil, Dec 30, 2026): one big Today's lesson button,
// three tiles (Play, Stories, Stickers) and one quiet Grown-ups link. Nothing is deleted.
const read = (rel: string) => readFileSync(join(__dirname, "..", rel), "utf8");
const home = read("components/KidHome.tsx");
const app = read("components/App.tsx");

describe("v7.6 simplified kid home", () => {
  it("has one Today's lesson button and exactly three tiles", () => {
    expect(home.match(/data-testid="home-continue-btn"/g)?.length).toBe(1);
    expect(home).toContain("Today&apos;s lesson");
    const tiles = home.match(/id="home-tile-[a-z]+"/g) ?? [];
    expect(tiles).toEqual(['id="home-tile-play"', 'id="home-tile-stories"', 'id="home-tile-stickers"']);
  });

  it("keeps Morli, the streak and a small quest line, plus one Grown-ups link", () => {
    expect(home).toContain('data-testid="companion-morli-btn"');
    expect(home).toContain('data-testid="topbar-streak"');
    expect(home).toContain('data-testid="home-quest-line"');
    expect(home.match(/data-testid="open-parents-btn"/g)?.length).toBe(1);
    expect(home).toContain("Grown-ups");
    expect(home).not.toContain("\u2014");
  });

  it("shows the kid home first and opens sections from the three tiles", () => {
    expect(app).toContain("const [kidHome, setKidHome] = useState(true);");
    expect(app).toContain("if (kidHome) {");
    expect(app).toContain("onGrownUps={openParentGate}");
    expect(app).toContain('setTab("stickers")');
  });

  it("keeps every older feature reachable from Play, Stories, Stickers or Grown-ups", () => {
    for (const id of [
      "play-lessons",
      "home-trace-btn",
      "play-words",
      "play-review",
      "open-name-jigsaw-btn",
      "learn-festival-banner",
      "stories-bonus-pages",
      "open-my-certificates",
      "learn-open-shop-btn",
      "family-mission-toggle",
      "child-switcher-pill",
    ]) {
      expect(app, id).toContain('id="' + id + '"');
    }
    for (const marker of ["<GamesHub", "<StoryShelf", "<DailyStickerCard", "<DailyQuestsCard", "<WordBankView", "<TracingPracticeView", 'data-testid="duolingo-path"', 'data-testid="parent-open-weekly-recap"', "<ShareMorliCard"]) {
      expect(app, marker).toContain(marker);
    }
  });

  it("removes the busy five-tab bottom navigation", () => {
    expect(app).not.toContain('data-testid={"nav-" + item.id}');
  });

  it("bumps the service worker cache to v7.6", () => {
    const sw = readFileSync(join(__dirname, "..", "..", "public", "sw.js"), "utf8");
    expect(sw).toContain("morli-shell-v7.6-simple-home");
  });
});
