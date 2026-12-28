import { ALL_LESSONS, ITEM_BY_ID, itemSpoken, lessonCumulativeItems } from "@/content/morli";
import { isYoungTrack, type ExplanationCard, type KidId, type Lesson, type SentenceTask, type SpellingGrammarTask, type TeachItem } from "@/content/types";
import { buildBarakhadiLadder, type BarakhadiStep } from "@/content/matra-drills";
import { TRACE_ROUNDS_DEFAULT } from "./tracing";

export type MatchPairEntry = {
  id: string;
  leftGu: string;
  leftSay: string;
  rightLabel: string;
  rightSub?: string;
  rightEmoji?: string;
};

export type LessonExercise =
  | {
      kind: "meet";
      id: string;
      item: TeachItem;
    }
  | {
      kind: "hear-pick";
      id: string;
      target: TeachItem;
      options: TeachItem[];
    }
  | {
      kind: "picture-to-letter";
      id: string;
      target: TeachItem;
      options: TeachItem[];
    }
  | {
      kind: "meaning-pick";
      id: string;
      target: TeachItem;
      options: TeachItem[];
    }
  | {
      kind: "match-pairs";
      id: string;
      promptEn: string;
      pairs: MatchPairEntry[];
    }
  | {
      kind: "trace";
      id: string;
      char: string;
      sayText: string;
      latin: string;
      wordHint?: string;
      rounds: number;
    }
  | {
      kind: "build";
      id: string;
      task: SentenceTask;
    }
  | {
      kind: "explanation";
      id: string;
      card: ExplanationCard;
    }
  | {
      kind: "matra-ladder";
      id: string;
      base: string;
      steps: BarakhadiStep[];
      targetStep: BarakhadiStep;
      options: BarakhadiStep[];
    }
  | {
      kind: "spelling-grammar";
      id: string;
      task: SpellingGrammarTask;
    };

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function shuffleSeeded<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = (seed % 233280) + 17;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Returns every TeachItem introduced in lessons up to and including `lesson`. Never leaks future untaught items. */
export function taughtItemsUpTo(lesson: Lesson): TeachItem[] {
  const idx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const cutoff = idx >= 0 ? idx : ALL_LESSONS.length - 1;
  const out: TeachItem[] = [];
  const seen = new Set<string>();
  for (let i = 0; i <= cutoff; i++) {
    for (const it of ALL_LESSONS[i].items) {
      if (!seen.has(it.id)) {
        seen.add(it.id);
        out.push(it);
      }
    }
  }
  return out;
}

/**
 * Picks up to 3 distinct distractors strictly from already-taught items (this lesson + earlier lessons).
 * Early lessons with only 2 or 3 taught items return 1 or 2 distractors (2 or 3 total choices),
 * NEVER pulling untaught future letters or words.
 */
function pickDistractors(
  target: TeachItem,
  preferredPool: TeachItem[],
  taughtPool: TeachItem[],
  seed: number
): TeachItem[] {
  const sameKind = (it: TeachItem) =>
    it.id !== target.id && it.gu !== target.gu && (it.kind ?? "word") === (target.kind ?? "word");

  const chosen: TeachItem[] = [];
  const usedGu = new Set<string>([target.gu]);

  const tryAdd = (pool: TeachItem[], requireSameKind: boolean) => {
    for (const it of shuffleSeeded(pool, seed)) {
      if (chosen.length >= 3) break;
      if (!usedGu.has(it.gu) && (!requireSameKind || sameKind(it))) {
        usedGu.add(it.gu);
        chosen.push(it);
      }
    }
  };

  // 1. Prefer items from this lesson + its cumulative review (same kind)
  tryAdd(preferredPool, true);

  // 2. Then earlier already-taught items of the same kind (strictly up to this lesson)
  if (chosen.length < 3) {
    tryAdd(taughtPool, true);
  }

  // 3. Only if we still have 0 distractors (single-item edge case), allow any other taught item
  if (chosen.length === 0) {
    tryAdd(taughtPool, false);
  }

  return chosen.slice(0, 3);
}

function buildMatchPairsExercise(
  lesson: Lesson,
  pool: TeachItem[],
  kidId: KidId,
  idSuffix = "pairs"
): LessonExercise | null {
  const letters = pool.filter((it) => it.kind === "letter" && it.startWord);

  // Special case: 2-letter starter lesson (like Lesson 1.1 અ & આ) -> 4 pairs (2 letter-sounds + 2 starting words!)
  if (letters.length === 2 && pool.length === 2) {
    const [a, b] = letters;
    const pairs: MatchPairEntry[] = [
      {
        id: "pair-snd-" + a.id,
        leftGu: a.gu,
        leftSay: itemSpoken(a),
        rightLabel: '"' + a.latin + '" sound',
        rightEmoji: "🔊",
      },
      {
        id: "pair-snd-" + b.id,
        leftGu: b.gu,
        leftSay: itemSpoken(b),
        rightLabel: '"' + b.latin + '" sound',
        rightEmoji: "🔊",
      },
      {
        id: "pair-wrd-" + a.id,
        leftGu: a.startWord!.gu,
        leftSay: a.startWord!.gu,
        rightLabel: a.startWord!.en,
        rightSub: isYoungTrack(kidId) ? a.startWord!.latin : undefined,
        rightEmoji: a.startWord!.emoji,
      },
      {
        id: "pair-wrd-" + b.id,
        leftGu: b.startWord!.gu,
        leftSay: b.startWord!.gu,
        rightLabel: b.startWord!.en,
        rightSub: isYoungTrack(kidId) ? b.startWord!.latin : undefined,
        rightEmoji: b.startWord!.emoji,
      },
    ];
    return {
      kind: "match-pairs",
      id: lesson.id + "-" + idSuffix,
      promptEn: "Tap the matching pairs",
      pairs,
    };
  }

  const picked = pool.slice(0, 4);
  if (picked.length < 3) return null;

  const pairs: MatchPairEntry[] = picked.map((it) => {
    if (it.kind === "letter" && it.startWord) {
      return {
        id: "pair-" + it.id,
        leftGu: it.gu,
        leftSay: itemSpoken(it),
        rightLabel: '"' + it.latin + '" · ' + it.startWord.en,
        rightSub: isYoungTrack(kidId) ? it.startWord.gu : undefined,
        rightEmoji: it.startWord.emoji,
      };
    }
    return {
      id: "pair-" + it.id,
      leftGu: it.gu,
      leftSay: itemSpoken(it),
      rightLabel: it.en,
      rightSub: isYoungTrack(kidId) ? it.latin : undefined,
      rightEmoji: it.emoji,
    };
  });

  return {
    kind: "match-pairs",
    id: lesson.id + "-" + idSuffix,
    promptEn: "Tap the matching pairs",
    pairs,
  };
}

function makeTraceExercise(
  lessonId: string,
  char: string,
  focusItem: TeachItem | undefined,
  idx: number
): LessonExercise {
  return {
    kind: "trace",
    id: lessonId + "-trace-" + idx + "-" + char,
    char,
    sayText: focusItem ? itemSpoken(focusItem) : char + " અક્ષર",
    latin: focusItem?.latin ?? "",
    wordHint: focusItem?.startWord
      ? focusItem.startWord.emoji + " " + focusItem.startWord.gu + " (" + focusItem.startWord.en + ")"
      : focusItem
      ? focusItem.emoji + " " + focusItem.en
      : undefined,
    rounds: TRACE_ROUNDS_DEFAULT,
  };
}

/**
 * Builds a rich, unhurried Duolingo-style exercise queue (~10 to 16 exercises per section)
 * so kids get real repetition on BOTH words/sounds AND progressive 3-round letter writing:
 *  - Meet every new letter / word in this lesson
 *  - Hear & Pick (all new items + earlier learned review)
 *  - Picture / Starting Word -> Letter (or Meaning Pick for words/matras/phrases)
 *  - In-lesson Match Pairs
 *  - Progressive 3-round Letter Writing (Guided -> Light Guide -> Write It!) for EVERY new letter
 *  - Word / Phrase Build (all sentences in this lesson)
 *  - Post-writing Word & Sound Mastery Review (strictly limited to taught items)
 */
export function buildLessonQueue(lesson: Lesson, kidId: KidId): LessonExercise[] {
  const taughtPool = taughtItemsUpTo(lesson);
  const queue: LessonExercise[] = [];
  const seed = hashSeed(lesson.id + ":" + kidId);
  const newItems = lesson.items;
  const cumulative = lessonCumulativeItems(lesson);
  const newIds = new Set(newItems.map((it) => it.id));
  const earlierLearned = cumulative.filter((it) => !newIds.has(it.id));
  const isLetterLesson = newItems.length > 0 && newItems.every((it) => it.kind === "letter");

  // 0. Kid-friendly Explanation cards (taught BEFORE they are quizzed)
  if (!lesson.isCheck && lesson.explanations && lesson.explanations.length > 0) {
    for (const card of lesson.explanations) {
      queue.push({ kind: "explanation", id: lesson.id + "-exp-" + card.id, card });
    }
  }

  // 1. Meet cards for every new item in this section
  if (!lesson.isCheck) {
    for (const item of newItems) {
      queue.push({ kind: "meet", id: lesson.id + "-meet-" + item.id, item });
    }
  }

  // 2. Hear & Pick exercises (new items + 1 earlier learned review item when available)
  const hearTargets: TeachItem[] = lesson.isCheck
    ? shuffleSeeded(cumulative, seed + 1).slice(0, 3)
    : [
        ...newItems.slice(0, 3),
        ...(earlierLearned.length > 0
          ? shuffleSeeded(earlierLearned, seed + 5).slice(0, lesson.levelId >= 2 ? 2 : newItems.length <= 3 ? 1 : 0)
          : []),
      ];

  hearTargets.forEach((target, idx) => {
    const distractors = pickDistractors(target, cumulative, taughtPool, seed + 11 + idx * 7);
    const options = shuffleSeeded([target, ...distractors], seed + 23 + idx * 13);
    queue.push({
      kind: "hear-pick",
      id: lesson.id + "-hear-" + idx + "-" + target.id,
      target,
      options,
    });
  });

  // 3. Picture/Starting-Word -> Letter (for letter lessons/checks) OR Meaning Pick (for words/matras/phrases)
  const picPool = (lesson.isCheck ? cumulative : newItems).filter(
    (it) => it.kind === "letter" && Boolean(it.startWord)
  );
  const earlierPicPool = earlierLearned.filter((it) => it.kind === "letter" && Boolean(it.startWord));

  if (isLetterLesson || (lesson.isCheck && picPool.length >= 2)) {
    const picTargets: TeachItem[] = lesson.isCheck
      ? shuffleSeeded(picPool, seed + 31).slice(0, 3)
      : [
          ...shuffleSeeded(picPool, seed + 31).slice(0, 3),
          ...(picPool.length <= 3 && earlierPicPool.length > 0
            ? shuffleSeeded(earlierPicPool, seed + 37).slice(0, 1)
            : []),
        ];

    picTargets.forEach((target, idx) => {
      const distractors = pickDistractors(target, cumulative, taughtPool, seed + 41 + idx * 9);
      const options = shuffleSeeded([target, ...distractors], seed + 53 + idx * 17);
      queue.push({
        kind: "picture-to-letter",
        id: lesson.id + "-pic-" + idx + "-" + target.id,
        target,
        options,
      });
    });
  } else {
    const meaningTargets: TeachItem[] = lesson.isCheck
      ? shuffleSeeded(cumulative, seed + 31).slice(0, 3)
      : [
          ...newItems.slice(0, 3),
          ...(newItems.length <= 3 && earlierLearned.length > 0
            ? shuffleSeeded(earlierLearned, seed + 37).slice(0, 1)
            : []),
        ];

    meaningTargets.forEach((target, idx) => {
      const distractors = pickDistractors(target, cumulative, taughtPool, seed + 41 + idx * 9);
      const options = shuffleSeeded([target, ...distractors], seed + 53 + idx * 17);
      queue.push({
        kind: "meaning-pick",
        id: lesson.id + "-mean-" + idx + "-" + target.id,
        target,
        options,
      });
    });
  }

  // 4. Duolingo Match Pairs right inside the lesson
  const pairsPool = lesson.isCheck ? shuffleSeeded(cumulative, seed + 61) : cumulative;
  const pairsEx = buildMatchPairsExercise(lesson, pairsPool, kidId, "pairs");
  if (pairsEx) {
    queue.push(pairsEx);
  }

  // 5. Progressive 3-round Letter Writing (Guided -> Light Guide -> Write It!)
  if (!lesson.isCheck && isLetterLesson) {
    // Every new letter introduced in a letter lesson gets its own 3-round writing section
    const seen = new Set<string>();
    let traceIdx = 0;
    for (const item of newItems) {
      const ch = item.traceChar ?? item.gu;
      if (!ch || seen.has(ch)) continue;
      seen.add(ch);
      queue.push(makeTraceExercise(lesson.id, ch, item, traceIdx++));
    }
  } else if (!lesson.isCheck) {
    // Word / matra / phrase lessons: up to 2 unique trace characters (lesson.traceChar first)
    const traceCandidates: { char: string; item?: TeachItem }[] = [];
    const seen = new Set<string>();
    const addCandidate = (char: string | undefined, item?: TeachItem) => {
      if (!char || seen.has(char)) return;
      seen.add(char);
      traceCandidates.push({ char, item });
    };
    const primaryItem = newItems.find((it) => it.traceChar === lesson.traceChar) ?? newItems[0];
    addCandidate(lesson.traceChar, primaryItem);
    if (lesson.levelId <= 4) {
      for (const item of newItems) {
        if (traceCandidates.length >= 2) break;
        addCandidate(item.traceChar, item);
      }
    }
    traceCandidates.forEach((cand, idx) => {
      queue.push(makeTraceExercise(lesson.id, cand.char, cand.item, idx));
    });
  } else {
    // Review check lessons also include 1 focused 3-round letter writing exercise
    const focusItem = cumulative.find((it) => it.traceChar === lesson.traceChar) ?? cumulative[0];
    queue.push(makeTraceExercise(lesson.id, lesson.traceChar, focusItem, 0));
  }

  // 5b. Barakhadi Matra-Change Ladder (Consonant + all vowel marks drill)
  if (!lesson.isCheck && lesson.matraDrillConsonant) {
    const steps = buildBarakhadiLadder(lesson.matraDrillConsonant);
    const nonBase = steps.filter((s) => s.sign.length > 0);
    const targetStep = shuffleSeeded(nonBase, seed + 67)[0] ?? steps[1];
    const distractors = shuffleSeeded(nonBase.filter((s) => s.gu !== targetStep.gu), seed + 71).slice(0, 3);
    queue.push({
      kind: "matra-ladder",
      id: lesson.id + "-matra-ladder-" + lesson.matraDrillConsonant,
      base: lesson.matraDrillConsonant,
      steps,
      targetStep,
      options: shuffleSeeded([targetStep, ...distractors], seed + 73),
    });
  }

  // 5c. Spelling, Punctuation & Grammar practice (follows the explanation cards)
  if (!lesson.isCheck && lesson.spellingGrammar && lesson.spellingGrammar.length > 0) {
    for (const task of lesson.spellingGrammar) {
      queue.push({ kind: "spelling-grammar", id: lesson.id + "-sg-" + task.id, task });
    }
  }

  // 6. Cumulative Build exercises (include all sentences up to 3 so kids practice words & phrases thoroughly)
  if (lesson.sentences.length > 0) {
    const buildCount = Math.min(3, lesson.sentences.length);
    for (let i = 0; i < buildCount; i++) {
      queue.push({
        kind: "build",
        id: lesson.id + "-build-" + i,
        task: lesson.sentences[i],
      });
    }
  }

  // 7. Post-Writing Word & Sound Mastery Review (strictly taught items from this lesson / cumulative)
  const reviewPool = newItems.length > 0 ? newItems : cumulative;
  if (reviewPool.length > 0) {
    const reviewOrder = shuffleSeeded(reviewPool, seed + 79);
    const reviewHearTarget = reviewOrder[0];
    const hearDistractors = pickDistractors(reviewHearTarget, cumulative, taughtPool, seed + 83);
    queue.push({
      kind: "hear-pick",
      id: lesson.id + "-review-hear-" + reviewHearTarget.id,
      target: reviewHearTarget,
      options: shuffleSeeded([reviewHearTarget, ...hearDistractors], seed + 89),
    });

    const secondTarget = reviewOrder[1] ?? reviewOrder[0];
    if (isLetterLesson || (lesson.isCheck && secondTarget.kind === "letter" && secondTarget.startWord)) {
      if (secondTarget.startWord) {
        const picDistractors = pickDistractors(secondTarget, cumulative, taughtPool, seed + 97);
        queue.push({
          kind: "picture-to-letter",
          id: lesson.id + "-review-pic-" + secondTarget.id,
          target: secondTarget,
          options: shuffleSeeded([secondTarget, ...picDistractors], seed + 101),
        });
      }
    } else {
      const meanDistractors = pickDistractors(secondTarget, cumulative, taughtPool, seed + 97);
      queue.push({
        kind: "meaning-pick",
        id: lesson.id + "-review-mean-" + secondTarget.id,
        target: secondTarget,
        options: shuffleSeeded([secondTarget, ...meanDistractors], seed + 101),
      });
    }
  }

  return queue;
}
