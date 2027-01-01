import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// v7.7: Nikhil liked the older v7.5 look better, just calmer (Dec 30, 2026).
// The v7.5 header, five-tab bottom bar and lesson path are back; the Learn tab has one slim strip above the path.
const read = (rel: string) => readFileSync(join(__dirname, "..", rel), "utf8");
const app = read("components/App.tsx");

describe("v7.7 calm Learn tab with the v7.5 layout", () => {
  it("restores the v7.5 header and five-tab bottom bar", () => {
    for (const id of ["child-switcher-pill", "topbar-streak", "topbar-xp", "open-parents-btn"]) {
      expect(app, id).toContain('data-testid="' + id + '"');
    }
    expect(app).toContain('data-testid={"nav-" + item.id}');
    for (const label of ["Learn", "Words", "Stories", "Games", "Trace"]) {
      expect(app).toContain('label: "' + label + '"');
    }
  });

  it("removes the v7.6 tile home and per-screen Home buttons", () => {
    expect(app).not.toContain("<KidHome");
    expect(app).not.toContain("kid-home-back");
    expect(app).not.toContain("home-tile-play");
  });

  it("keeps only one slim Continue strip above the lesson path", () => {
    const learn = app.slice(app.indexOf('data-testid="duolingo-path"'), app.indexOf("{LEVELS.map((level, unitIdx) => {"));
    expect(learn.match(/<button/g)?.length).toBe(1);
    expect(learn).toContain("Continue: Lesson");
    for (const moved of ["<CompanionGreeting", "<GameOfDayCard", "home-trace-btn", "learn-open-shop-btn", "<DailyStickerCard", "<DailyQuestsCard", "learn-festival-banner", "open-name-jigsaw-btn", "home-weekly-recap", "family-mission-toggle"]) {
      expect(learn, moved).not.toContain(moved);
    }
  });

  it("keeps every moved card reachable elsewhere", () => {
    for (const kept of ["<CompanionGreeting", "<DailyStickerCard", "<DailyQuestsCard", "open-my-certificates", "today-sheet", "open-name-jigsaw-btn", "words-review-btn", "family-mission-toggle", "daily-family-mission", "parent-open-weekly-recap", "<GamesHub", "<TracingPracticeView", "<StoryShelf"]) {
      expect(app, kept).toContain(kept);
    }
    expect(read("components/GemShopModal.tsx")).toContain("forgiving-streak-badge");
    expect(read("components/GamesHub.tsx")).toContain("<GameOfDayCard");
    expect(read("components/GamesHub.tsx")).toContain("festival-card-");
  });

  it("bumps the service worker cache to v7.7.2", () => {
    const sw = readFileSync(join(__dirname, "..", "..", "public", "sw.js"), "utf8");
    expect(sw).toContain("morli-shell-v7.7.2-taught-words");
  });
});
