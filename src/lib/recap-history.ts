import { localDateKey } from "@/content/missions";
import type { KidProgress, Lesson } from "@/content/types";

/** v7.5: dated learning history for the in-app parent weekly recap. Stays with the child's saved progress. */
export type RecapDay = {
  seconds: number;
  activities: number;
  lessons: string[];
  firstLessons: string[];
  items: string[];
};

export type RecapMiss = {
  count: number;
  lastMissedAt: number;
  correctedAt: number | null;
};

export type RecapHistory = {
  startedAt: number;
  days: Record<string, RecapDay>;
  misses: Record<string, RecapMiss>;
  /** Latest correct answer for items answered in lessons and reviews, including across devices. */
  corrects?: Record<string, number>;
};

const KEEP_DAYS = 35;

function isObj(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function num(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;
}

function strings(v: unknown): string[] {
  return Array.isArray(v) ? Array.from(new Set(v.filter((s): s is string => typeof s === "string" && s.length > 0))) : [];
}

export function validDay(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

/** Local calendar day, safely crossing daylight-saving changes and year boundaries. */
export function shiftDay(now: number, offset: number): string {
  const d = new Date(now);
  return localDateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, 12).getTime());
}

function emptyDay(): RecapDay {
  return { seconds: 0, activities: 0, lessons: [], firstLessons: [], items: [] };
}

export function cleanRecapHistory(raw: unknown): RecapHistory | undefined {
  if (!isObj(raw)) return undefined;
  const days: Record<string, RecapDay> = {};
  if (isObj(raw.days)) {
    for (const day of Object.keys(raw.days).filter(validDay).sort().slice(-KEEP_DAYS)) {
      const v = raw.days[day];
      if (!isObj(v)) continue;
      days[day] = {
        seconds: Math.min(86400, Math.floor(num(v.seconds))),
        activities: Math.floor(num(v.activities)),
        lessons: strings(v.lessons),
        firstLessons: strings(v.firstLessons),
        items: strings(v.items),
      };
    }
  }
  const misses: Record<string, RecapMiss> = {};
  if (isObj(raw.misses)) {
    const entries = Object.entries(raw.misses)
      .filter(([id, v]) => id.length > 0 && isObj(v) && num(v.lastMissedAt) > 0)
      .sort((a, b) => num((b[1] as Record<string, unknown>).lastMissedAt) - num((a[1] as Record<string, unknown>).lastMissedAt))
      .slice(0, 200);
    for (const [id, v] of entries) {
      const m = v as Record<string, unknown>;
      misses[id] = {
        count: Math.max(1, Math.floor(num(m.count))),
        lastMissedAt: num(m.lastMissedAt),
        correctedAt: num(m.correctedAt) || null,
      };
    }
  }
  const corrects: Record<string, number> = {};
  if (isObj(raw.corrects)) {
    const entries = Object.entries(raw.corrects)
      .filter(([, v]) => num(v) > 0)
      .sort((a, b) => num(b[1]) - num(a[1]))
      .slice(0, 300);
    for (const [id, v] of entries) setCorrect(corrects, id, num(v));
  }
  return {
    startedAt: num(raw.startedAt),
    days,
    misses,
    ...(Object.keys(corrects).length ? { corrects } : {}),
  };
}

function setCorrect(obj: Record<string, number>, key: string, value: number): void {
  Object.defineProperty(obj, key, { value, enumerable: true, writable: true, configurable: true });
}

export function hydrateRecap(raw: { recapHistory?: unknown }): { recapHistory?: RecapHistory } {
  const h = cleanRecapHistory(raw.recapHistory);
  return h ? { recapHistory: h } : {};
}

function own<T>(obj: Record<string, T> | undefined, key: string): T | undefined {
  return obj && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
}

function setOwn<T>(obj: Record<string, T>, key: string, value: T): void {
  Object.defineProperty(obj, key, { value, enumerable: true, writable: true, configurable: true });
}

const union = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));

export function mergeRecapHistory(a: KidProgress, b: KidProgress): { recapHistory?: RecapHistory } {
  const x = cleanRecapHistory(a.recapHistory);
  const y = cleanRecapHistory(b.recapHistory);
  if (!x && !y) return {};
  if (!x) return { recapHistory: y! };
  if (!y) return { recapHistory: x };
  const days: Record<string, RecapDay> = {};
  for (const day of union(Object.keys(x.days), Object.keys(y.days))) {
    const p = x.days[day];
    const q = y.days[day];
    if (!p || !q) {
      days[day] = (p ?? q)!;
      continue;
    }
    // Max keeps repeated syncing from counting the same practice twice.
    days[day] = {
      seconds: Math.max(p.seconds, q.seconds),
      activities: Math.max(p.activities, q.activities),
      lessons: union(p.lessons, q.lessons),
      firstLessons: union(p.firstLessons, q.firstLessons),
      items: union(p.items, q.items),
    };
  }
  const misses: Record<string, RecapMiss> = {};
  for (const id of union(Object.keys(x.misses), Object.keys(y.misses))) {
    const p = own(x.misses, id);
    const q = own(y.misses, id);
    const corrected = Math.max(p?.correctedAt ?? 0, q?.correctedAt ?? 0);
    const lastMissedAt = Math.max(p?.lastMissedAt ?? 0, q?.lastMissedAt ?? 0);
    setOwn(misses, id, {
      count: Math.max(p?.count ?? 0, q?.count ?? 0),
      lastMissedAt,
      correctedAt: corrected >= lastMissedAt && corrected > 0 ? corrected : null,
    });
  }
  const corrects: Record<string, number> = {};
  for (const id of union(Object.keys(x.corrects ?? {}), Object.keys(y.corrects ?? {}))) {
    setCorrect(corrects, id, Math.max(own(x.corrects, id) ?? 0, own(y.corrects, id) ?? 0));
  }
  for (const id of Object.keys(misses)) {
    const m = misses[id];
    const c = own(corrects, id) ?? 0;
    if (c >= m.lastMissedAt && c > 0) m.correctedAt = Math.max(m.correctedAt ?? 0, c);
  }
  const starts = [x.startedAt, y.startedAt].filter((n) => n > 0);
  return { recapHistory: cleanRecapHistory({ startedAt: starts.length ? Math.min(...starts) : 0, days, misses, corrects }) };
}

function editDay(p: KidProgress, now: number, edit: (d: RecapDay) => RecapDay): RecapHistory {
  const h: RecapHistory = p.recapHistory ?? { startedAt: now, days: {}, misses: {} };
  const day = localDateKey(now);
  const days = { ...h.days, [day]: edit(h.days[day] ?? emptyDay()) };
  const keys = Object.keys(days).sort();
  if (keys.length > KEEP_DAYS) for (const k of keys.slice(0, keys.length - KEEP_DAYS)) delete days[k];
  return { startedAt: h.startedAt || now, days, misses: h.misses };
}

export function logRecapActivity(p: KidProgress, now = Date.now(), itemIds: string[] = []): KidProgress {
  return {
    ...p,
    recapHistory: editDay(p, now, (d) => ({ ...d, activities: d.activities + 1, items: union(d.items, itemIds) })),
  };
}

export function logRecapLesson(before: KidProgress, after: KidProgress, lesson: Lesson, now = Date.now()): KidProgress {
  const first = (before.completedLessons[lesson.id] ?? 0) <= 0;
  return {
    ...after,
    recapHistory: editDay(after, now, (d) => ({
      ...d,
      activities: d.activities + 1,
      lessons: union(d.lessons, [lesson.id]),
      firstLessons: first ? union(d.firstLessons, [lesson.id]) : d.firstLessons,
      items: union(d.items, [...lesson.items.map((i) => i.id), ...(lesson.isCheck ? lesson.reviewItemIds ?? [] : [])]),
    })),
  };
}

export function logRecapMiss(p: KidProgress, id: string, now = Date.now()): KidProgress {
  const h = editDay(p, now, (d) => ({ ...d, items: union(d.items, [id]) }));
  const prev = own(h.misses, id);
  const misses = { ...h.misses };
  setOwn(misses, id, { count: (prev?.count ?? 0) + 1, lastMissedAt: now, correctedAt: null });
  return { ...p, recapHistory: { ...h, misses } };
}

export function logRecapAnswer(p: KidProgress, id: string, correct: boolean, now = Date.now()): KidProgress {
  if (!correct) return logRecapMiss(p, id, now);
  const h = editDay(p, now, (d) => ({ ...d, items: union(d.items, [id]) }));
  const prev = own(h.misses, id);
  const corrects = { ...(h.corrects ?? {}) };
  setOwn(corrects, id, now);
  const misses = { ...h.misses };
  if (prev) setOwn(misses, id, { ...prev, correctedAt: now });
  return { ...p, recapHistory: { ...h, misses, corrects } };
}

export function logRecapTime(p: KidProgress, seconds: number, now = Date.now()): KidProgress {
  const add = Math.min(3600, Math.floor(num(seconds)));
  if (add <= 0) return p;
  return {
    ...p,
    recapHistory: editDay(p, now, (d) => ({ ...d, seconds: Math.min(86400, d.seconds + add) })),
  };
}
