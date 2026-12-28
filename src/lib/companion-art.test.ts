import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { STORY_BEATS } from "@/content/companion";
import { StoryBeatCelebration, StoryShelf } from "@/components/Companion";
import { emptyKidProgress } from "@/lib/progress";

describe("companion story art", () => {
  it("shows the pomegranate drawing for Unit 1 in the story moment and on the shelf", () => {
    const progress = { ...emptyKidProgress(), storyBeatsSeen: [0, 1] };
    const moment = renderToStaticMarkup(createElement(StoryBeatCelebration, { beat: STORY_BEATS[0], progress, onClose: () => {} }));
    const shelf = renderToStaticMarkup(createElement(StoryShelf, { progress }));
    for (const html of [moment, shelf]) {
      expect(html).toContain('aria-label="Pomegranate"');
      expect(html).not.toContain("🍎");
    }
    expect(moment).toContain("અનાર");
    expect(shelf).toContain(STORY_BEATS[1].emoji);
    const other = renderToStaticMarkup(createElement(StoryBeatCelebration, { beat: STORY_BEATS[1], progress, onClose: () => {} }));
    expect(other).toContain(STORY_BEATS[1].emoji);
    expect(other).not.toContain('aria-label="Pomegranate"');
  });
});
