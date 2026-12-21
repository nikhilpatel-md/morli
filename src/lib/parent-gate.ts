export type ParentMathChallenge = {
  a: number;
  b: number;
  answer: number;
  prompt: string;
};

/** Generates a random multiplication question (4..9 × 4..9) so kids can't accidentally open Parent Guide. */
export function generateParentChallenge(rng: () => number = Math.random): ParentMathChallenge {
  const a = 4 + Math.floor(rng() * 6); // 4..9
  const b = 4 + Math.floor(rng() * 6); // 4..9
  return {
    a,
    b,
    answer: a * b,
    prompt: `${a} × ${b} = ?`,
  };
}

export function verifyParentAnswer(challenge: ParentMathChallenge, rawInput: string): boolean {
  const parsed = Number.parseInt(rawInput.trim(), 10);
  return Number.isFinite(parsed) && parsed === challenge.answer;
}

/** Requires typing the child's exact name (case-insensitive, trimmed) before resetting their progress. */
export function matchesChildNameForReset(childName: string, typedInput: string): boolean {
  const target = childName.trim().toLowerCase();
  const typed = typedInput.trim().toLowerCase();
  return target.length > 0 && typed === target;
}
