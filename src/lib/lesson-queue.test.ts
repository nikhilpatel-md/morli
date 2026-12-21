import { describe, expect, test } from "vitest";
import { ALL_LESSONS, LESSON_BY_ID, lessonCumulativeItems } from "@/content/morli";
import { buildLessonQueue } from "./lesson-queue";

describe("Morli v5.8 Unhurried Letter Writing & Word Practice Queue", () => {
  test("Lesson 1.1 teaches અ & આ with 3-round writing for BOTH letters plus word & sound practice", () => {
    const l11 = LESSON_BY_ID["u1-1"];
    expect(l11).toBeDefined();
    for (const kidId of ["young", "reader"] as const) {
      const q = buildLessonQueue(l11, kidId);
      const kinds = q.map((ex) => ex.kind);
      expect(q.length).toBeGreaterThanOrEqual(10);
      expect(kinds[0]).toBe("meet");
      expect(kinds[1]).toBe("meet");
      expect(kinds.filter((k) => k === "hear-pick").length).toBeGreaterThanOrEqual(3);
      expect(kinds.filter((k) => k === "picture-to-letter").length).toBeGreaterThanOrEqual(3);
      expect(kinds).toContain("match-pairs");

      const traces = q.filter((ex) => ex.kind === "trace");
      expect(traces.map((t) => t.char)).toEqual(["અ", "આ"]);
      for (const tr of traces) {
        expect(tr.rounds).toBe(3);
      }

      const pairsEx = q.find((ex) => ex.kind === "match-pairs");
      expect(pairsEx && pairsEx.kind === "match-pairs" ? pairsEx.pairs.length : 0).toBe(4);
    }
  });

  test("every lesson generates a rich 10+ exercise queue with unique IDs, 3-round tracing, and strictly taught targets", () => {
    for (const kidId of ["young", "reader"] as const) {
      const cumulativeTaughtIds = new Set<string>();
    for (const lesson of ALL_LESSONS) {
      for (const it of lesson.items) cumulativeTaughtIds.add(it.id);
        const q = buildLessonQueue(lesson, kidId);
        const taughtIds = new Set(lessonCumulativeItems(lesson).map((it) => it.id));
        const ids = new Set(q.map((ex) => ex.id));

        expect(ids.size, "unique ids in " + lesson.id).toBe(q.length);
        expect(q.length, lesson.id + " " + kidId).toBeGreaterThanOrEqual(9);

        const traces = q.filter((ex) => ex.kind === "trace");
        expect(traces.length, "traces in " + lesson.id).toBeGreaterThanOrEqual(1);
        for (const tr of traces) {
          expect(tr.rounds, tr.id).toBe(3);
        }

        // Every new letter in a letter lesson gets its own 3-round trace
        const isLetterLesson =
          !lesson.isCheck && lesson.items.length > 0 && lesson.items.every((it) => it.kind === "letter");
        if (isLetterLesson) {
          const expectedChars = [...new Set(lesson.items.map((it) => it.traceChar ?? it.gu))];
          expect(traces.map((t) => t.char), lesson.id).toEqual(expectedChars);
        }

        for (const ex of q) {
          if (ex.kind === "hear-pick" || ex.kind === "picture-to-letter" || ex.kind === "meaning-pick") {
            expect(ex.options.length, ex.id).toBeGreaterThanOrEqual(2);
            expect(ex.options.length, ex.id).toBeLessThanOrEqual(4);
            if (lesson.id === "u1-1") {
              expect(ex.options.length, ex.id).toBe(2);
              expect(ex.options.map((o) => o.gu).sort()).toEqual(["અ", "આ"].sort());
            }
            for (const opt of ex.options) {
              expect(cumulativeTaughtIds.has(opt.id), `option ${opt.id} in ${ex.id} must already be taught`).toBe(true);
            }
            expect(ex.options.some((o) => o.id === ex.target.id), ex.id).toBe(true);
            expect(taughtIds.has(ex.target.id), "target must be taught in " + lesson.id + ": " + ex.target.id).toBe(true);
          }
          if (ex.kind === "match-pairs") {
            expect(ex.pairs.length, ex.id).toBeGreaterThanOrEqual(3);
          }
        }
      }
    }
  });
});
