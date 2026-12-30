"use client";

import { ArrowRight, Check, Eye, Play, RotateCcw, Sparkles, Star, Ticket, Volume2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MINI_GAMES, MINI_GAME_FINISH_LINE, SPOTLIGHT_GEMS, miniGameById, type MiniGameId } from "@/content/mini-games";
import { itemSpoken } from "@/content/morli";
import type { KidProgress, TeachItem } from "@/content/types";
import { computeStars } from "@/lib/arcade";
import { cn } from "@/lib/cn";
import { buildMiniRounds, canPlayMiniGames, gameOfTheDay, spotlightDoneToday, type MiniRound } from "@/lib/mini-games";
import { playCorrectChime } from "@/lib/praise";
import { playGentleBoing, playPop, playVictoryFanfare, playWhoosh } from "@/lib/sfx";
import { say, stopVoice } from "@/lib/speech";
import { QuestStrip } from "./DailyQuests";
import { Mascot } from "./Mascot";
import { TomorrowTeaser } from "./StickerAlbum";
import { WordArt } from "./WordArt";

/** The intro starts straight from the child's tap; the first question waits until Morli finishes it. */
let introPlaying: Promise<unknown> = Promise.resolve();
function playIntro(text: string) {
  introPlaying = say(text);
}

/** Resolves when the intro ends, or after a safe maximum wait. */
function waitForIntro(): Promise<unknown> {
  return Promise.race([introPlaying, new Promise<void>((resolve) => window.setTimeout(resolve, 5000))]);
}

function useToday(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return now;
}

export function GameOfDayCard({
  progress,
  onStart,
  compact = false,
}: {
  progress: KidProgress;
  onStart: (id: MiniGameId) => void;
  compact?: boolean;
}) {
  const now = useToday();
  const game = gameOfTheDay(now);
  const tomorrow = gameOfTheDay(now, 1);
  const done = spotlightDoneToday(progress, now);
  const ready = canPlayMiniGames(progress);
  const tickets = Object.keys(progress.spotlightDays ?? {}).length;

  return (
    <section
      data-testid={compact ? "home-game-of-day" : "games-game-of-day"}
      data-game={game.id}
      className="w-full min-w-0 rounded-3xl border-2 border-b-4 p-3.5 shadow-sm"
      style={{ backgroundColor: game.softBg, borderColor: game.shadow }}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm" aria-hidden>
          {game.icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider" style={{ color: game.shadow }}>
            <Sparkles className="h-3.5 w-3.5" />
            Game of the day
          </div>
          <h2 className="text-base font-extrabold leading-tight text-ink">{game.title}</h2>
          <p className="mt-0.5 text-xs font-semibold text-soft">
            {!ready
              ? "Finish your first lesson to play!"
              : done
                ? "Today's play ticket collected! Play again for fun."
                : "First finish: +" + SPOTLIGHT_GEMS + " gems and 1 play ticket"}
          </p>
        </div>
        <button
          type="button"
          data-testid={compact ? "home-play-game-of-day" : "play-game-of-day"}
          aria-label={"Play " + game.title}
          onClick={() => {
            if (ready) playIntro(game.intro);
            onStart(game.id);
          }}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-b-4 text-white active:translate-y-0.5 touch-manipulation"
          style={{ backgroundColor: game.shadow, borderBottomColor: game.shadow }}
        >
          <Play className="h-5 w-5 fill-current" />
        </button>
      </div>
      {!compact && (
        <>
          <p className="mt-2.5 text-sm font-semibold text-ink">{game.subtitle} Only words you have learned.</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-1 border-t border-black/10 pt-2 text-xs font-bold text-soft">
            <span data-testid="spotlight-tickets"><Ticket className="mr-1 inline h-3.5 w-3.5" aria-hidden />{tickets} play {tickets === 1 ? "ticket" : "tickets"}</span>
            <span>Tomorrow: {tomorrow.icon} {tomorrow.title}</span>
          </div>
        </>
      )}
    </section>
  );
}

export function MiniGamesList({ progress, onStart }: { progress: KidProgress; onStart: (id: MiniGameId) => void }) {
  const ready = canPlayMiniGames(progress);
  return (
    <section className="flex flex-col gap-2.5" data-testid="mini-games-list">
      <h2 className="px-1 text-xs font-extrabold uppercase tracking-wider text-soft">Play with Morli · New adventures</h2>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {MINI_GAMES.map((g) => {
          const stats = progress.arcadeStats?.["mini-" + g.id];
          return (
            <button
              key={g.id}
              type="button"
              data-testid={"play-mini-" + g.id}
              onClick={() => {
                if (ready) playIntro(g.intro);
                onStart(g.id);
              }}
              className="flex min-h-[76px] items-center gap-3 rounded-2xl border-2 border-b-4 bg-white p-3 text-left active:translate-y-0.5 touch-manipulation sm:flex-col sm:text-center"
              style={{ borderColor: g.bg + "66", borderBottomColor: g.shadow + "88" }}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl" style={{ backgroundColor: g.softBg }} aria-hidden>
                {g.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold text-ink">{g.title}</span>
                <span className="block text-xs font-medium leading-snug text-soft">{g.subtitle}</span>
              </span>
              {stats ? (
                <span className="shrink-0 text-xs font-extrabold text-ink" aria-label={stats.bestStars + " of 3 stars"}>
                  ⭐ {stats.bestStars}
                </span>
              ) : (
                <Play className="h-4 w-4 shrink-0 text-soft sm:hidden" aria-hidden />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

type RunnerProps = {
  gameId: MiniGameId;
  progress: KidProgress;
  young: boolean;
  onExit: () => void;
  onStartLesson: () => void;
  onComplete: (stars: number) => void;
  onMiss?: (itemId: string) => void;
};

export function MiniGameRunner(props: RunnerProps) {
  const [nonce, setNonce] = useState(0);
  return <MiniGameSession key={props.gameId + "-" + nonce} {...props} onReplay={() => setNonce((n) => n + 1)} />;
}

function Picture({ item, size = "lg" }: { item: TeachItem; size?: "sm" | "md" | "lg" | "xl" }) {
  return <WordArt emoji={item.emoji} gu={item.gu} size={size} />;
}

function MiniGameSession({ gameId, progress, young, onExit, onStartLesson, onComplete, onMiss, onReplay }: RunnerProps & { onReplay: () => void }) {
  const game = miniGameById(gameId);
  const [rounds] = useState<MiniRound[]>(() => buildMiniRounds(gameId, progress, young));
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"preview" | "guess" | "solved">(gameId === "magic-bridge" ? "guess" : "preview");
  const [wrong, setWrong] = useState<string[]>([]);
  const [roundMistakes, setRoundMistakes] = useState(0);
  const [missedRounds, setMissedRounds] = useState(0);
  const [boarded, setBoarded] = useState(0);
  const [shown, setShown] = useState(0);
  const [presentNonce, setPresentNonce] = useState(0);
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<{ stars: number; bonus: boolean; at: number } | null>(null);
  const finishedRef = useRef(false);
  const round = rounds[idx];

  useEffect(() => {
    return () => stopVoice();
  }, []);

  // Bridge: say the word at the start of each round.
  useEffect(() => {
    if (gameId !== "magic-bridge" || !round) return;
    let cancelled = false;
    let timer: number | undefined;
    void (async () => {
      if (idx === 0) await waitForIntro();
      if (cancelled) return;
      timer = window.setTimeout(() => void say(itemSpoken(round.target)), 150);
    })();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [gameId, idx, round]);

  // Train: each passenger waves and says its word, one at a time.
  useEffect(() => {
    if (gameId !== "little-train" || !round || phase !== "preview") return;
    let cancelled = false;
    let timer: number | undefined;
    const wait = (ms: number) => new Promise<void>((resolve) => { timer = window.setTimeout(resolve, ms); });
    void (async () => {
      if (idx === 0 && presentNonce === 0) await waitForIntro();
      if (cancelled) return;
      await wait(250);
      for (let i = 0; i < round.sequence.length; i++) {
        if (cancelled) return;
        setShown(i);
        const start = Date.now();
        await Promise.race([say(itemSpoken(round.sequence[i])), wait(3500)]);
        if (cancelled) return;
        window.clearTimeout(timer);
        await wait(Math.max(350, 1200 - (Date.now() - start)));
      }
      if (!cancelled) {
        setPhase("guess");
        setWrong([]);
      }
    })();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // Presentation runs only when a round starts or the child asks to hear the passengers again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId, idx, presentNonce]);

  function exit() {
    stopVoice();
    onExit();
  }

  if (!round) {
    return (
      <div data-testid="mini-locked" className="mx-auto mt-8 flex max-w-md flex-col items-center gap-4 rounded-3xl border-2 bg-white p-6 text-center">
        <Mascot mood="cheer" className="h-28 w-32" />
        <h1 className="text-xl font-extrabold text-ink">{game.title}</h1>
        <p className="font-semibold text-soft">Finish your first lesson, then come play with the words you learned!</p>
        <button type="button" data-testid="mini-start-lesson" onClick={onStartLesson} className="min-h-12 w-full rounded-2xl bg-[#46a302] px-4 py-3 font-extrabold text-white">
          Continue Learning
        </button>
        <button type="button" onClick={exit} className="min-h-12 w-full rounded-2xl border-2 px-4 py-3 font-extrabold text-ink">
          More Games
        </button>
      </div>
    );
  }

  function hidePictures() {
    playWhoosh();
    setPhase("guess");
    void say(itemSpoken(round.target));
  }

  function miss(key: string) {
    playGentleBoing();
    setWrong((w) => (w.includes(key) ? w : [...w, key]));
    setRoundMistakes((n) => n + 1);
    if (roundMistakes === 0) setMissedRounds((n) => n + 1);
    onMiss?.(gameId === "little-train" ? (round.sequence[boarded] ?? round.target).id : round.target.id);
    if (roundMistakes + 1 >= 2) setHint(true);
  }

  function solve() {
    playPop();
    playCorrectChime();
    setPhase("solved");
  }

  function pickItem(item: TeachItem) {
    if (phase !== "guess" || wrong.includes(item.id)) return;
    if (gameId === "little-train") {
      if (round.sequence.slice(0, boarded).some((s) => s.id === item.id)) return;
      const expected = round.sequence[boarded];
      if (item.id !== expected.id) {
        miss(item.id);
        return;
      }
      void say(itemSpoken(item));
      setWrong([]);
      const next = boarded + 1;
      setBoarded(next);
      if (next >= round.sequence.length) solve();
      else playPop();
      return;
    }
    if (item.id === round.target.id) {
      void say(itemSpoken(item));
      solve();
    } else {
      miss(item.id);
    }
  }

  function pickPiece(piece: string) {
    if (phase !== "guess" || wrong.includes(piece)) return;
    if (piece === round.pieces[round.missingIndex]) {
      void say(itemSpoken(round.target));
      solve();
    } else {
      miss(piece);
    }
  }

  function next() {
    if (phase !== "solved") return;
    if (idx + 1 < rounds.length) {
      stopVoice();
      setIdx(idx + 1);
      setPhase(gameId === "magic-bridge" ? "guess" : "preview");
      setWrong([]);
      setRoundMistakes(0);
      setBoarded(0);
      setShown(0);
      setHint(false);
      return;
    }
    if (finishedRef.current) return;
    finishedRef.current = true;
    // Count rounds solved on the first try; repeated taps on one round still end kindly.
    const stars = computeStars(Math.max(1, rounds.length - missedRounds), rounds.length);
    const bonus = gameOfTheDay().id === gameId && !spotlightDoneToday(progress);
    setResult({ stars, bonus, at: Date.now() });
    playVictoryFanfare();
    void say(MINI_GAME_FINISH_LINE);
    onComplete(stars);
  }

  if (result) {
    const tomorrow = gameOfTheDay(result.at, 1);
    const practiced = Array.from(new Map(rounds.flatMap((r) => (r.sequence.length ? r.sequence : [r.target])).map((w) => [w.gu, w])).values());
    return (
      <div data-testid="mini-complete" className="relative mx-auto flex max-w-md flex-col items-center overflow-hidden rounded-3xl border-2 border-[#fde047] bg-white px-5 py-6 text-center shadow-lg">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          {Array.from({ length: 20 }, (_, i) => (
            <span
              key={i}
              className="mini-confetti absolute top-0 block h-2.5 w-1.5 rounded-sm"
              style={{ left: ((i * 37) % 100) + "%", backgroundColor: ["#ff4b8b", "#1cb0f6", "#fde047", "#58cc02", "#a855f7"][i % 5], animationDelay: (i % 5) * 0.12 + "s" }}
            />
          ))}
        </div>
        <Mascot mood="celebrate" className="relative h-28 w-36" />
        <h1 className="mt-2 text-2xl font-black text-ink">Wonderful playing!</h1>
        <p className="gu text-base font-bold text-[#16a34a]">{MINI_GAME_FINISH_LINE}</p>
        <div className="my-3 flex gap-2" aria-label={result.stars + " of 3 stars"}>
          {[1, 2, 3].map((n) => (
            <Star key={n} className={cn("h-11 w-11", n <= result.stars ? "fill-[#facc15] text-[#ca8a04]" : "fill-[#e5e7eb] text-[#d1d5db]")} />
          ))}
        </div>
        <p className="mb-3 text-sm font-extrabold text-[#15803d]">+{result.stars === 3 ? 20 : result.stars === 2 ? 15 : 10} XP</p>
        {result.bonus && (
          <div data-testid="mini-spotlight-reward" className="mb-3 w-full rounded-2xl border-2 border-[#fcd34d] bg-[#fffbeb] p-3 text-sm font-extrabold text-[#92400e]">
            <Ticket className="mr-1 inline h-4 w-4" aria-hidden />You got today&apos;s play ticket and +{SPOTLIGHT_GEMS} gems! 💎
            <div className="mt-1 text-xs">{Object.keys(progress.spotlightDays ?? {}).length} play {Object.keys(progress.spotlightDays ?? {}).length === 1 ? "ticket" : "tickets"} collected</div>
          </div>
        )}
        <div className="mb-3 w-full">
          <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-soft">Words you played with</div>
          <div className="flex flex-wrap justify-center gap-2">
            {practiced.map((w) => (
              <button key={w.gu} type="button" onClick={() => void say(itemSpoken(w))} className="flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#e5e7eb] bg-white px-2.5 py-1.5 touch-manipulation">
                <Picture item={w} size="sm" />
                <span className="gu text-base font-bold text-ink">{w.gu}</span>
              </button>
            ))}
          </div>
        </div>
        <p data-testid="mini-tomorrow" className="mb-4 w-full rounded-2xl bg-[#f5f3ff] p-3 text-sm font-bold text-[#5b3bd6]">
          Tomorrow&apos;s game: {tomorrow.icon} {tomorrow.title}
        </p>
        <button type="button" data-testid="mini-done" onClick={exit} className="min-h-12 w-full rounded-2xl bg-[#46a302] px-4 py-3 font-extrabold text-white touch-manipulation">
          All done
        </button>
        <button
          type="button"
          data-testid="mini-replay"
          onClick={() => {
            stopVoice();
            onReplay();
          }}
          className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#e5e7eb] px-4 py-3 font-extrabold text-ink touch-manipulation"
        >
          <RotateCcw className="h-4 w-4" /> Play again
        </button>
        <div className="mt-4 flex w-full flex-col gap-3">
          <QuestStrip progress={progress} />
          <TomorrowTeaser progress={progress} />
        </div>
      </div>
    );
  }

  const solvedCount = idx + (phase === "solved" ? 1 : 0);
  const currentTrain = round.sequence[Math.min(boarded, round.sequence.length - 1)];

  return (
    <div data-testid={"mini-runner-" + gameId} data-phase={phase} className="mx-auto flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center gap-3">
        <button type="button" data-testid="mini-exit" aria-label="Exit game" onClick={exit} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#e5e7eb] bg-white text-soft touch-manipulation">
          <X className="h-5 w-5" />
        </button>
        <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[#e5e7eb]" role="progressbar" aria-label="Game progress" aria-valuemin={0} aria-valuemax={rounds.length} aria-valuenow={solvedCount}>
          <div className="h-full rounded-full transition-all" style={{ width: (solvedCount / rounds.length) * 100 + "%", backgroundColor: game.bg }} />
        </div>
        <span className="text-sm font-extrabold text-soft">{idx + 1}/{rounds.length}</span>
      </div>

      <div className="text-center">
        <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: game.shadow }}>{game.icon} {game.title}</div>
      </div>

      {gameId === "hide-seek" && (
        <>
          <div className="flex items-center gap-2 rounded-3xl border-2 border-[#bcebd9] bg-white p-3">
            <Mascot mood={phase === "solved" ? "celebrate" : phase === "preview" ? "cheer" : "think"} className="h-20 w-20 shrink-0" />
            <div className="min-w-0 flex-1 text-center">
              {phase === "preview" ? (
                <p className="text-base font-extrabold text-ink">Look closely! Remember where each picture is.</p>
              ) : (
                <>
                  <p className="text-sm font-bold text-soft">{phase === "solved" ? "You found it!" : "Listen and find this word"}</p>
                  <button type="button" data-testid="mini-hear" onClick={() => void say(itemSpoken(round.target))} className="mt-1 inline-flex min-h-12 max-w-full items-center gap-2 rounded-2xl bg-[#e6faf5] px-3 py-1.5 touch-manipulation">
                    <Volume2 className="h-5 w-5 shrink-0 text-[#087f6e]" />
                    <span className="gu break-words text-3xl font-extrabold text-ink">{round.target.gu}</span>
                  </button>
                  {hint || phase === "solved" ? (
                    <div className="mt-1 flex items-center justify-center gap-2 text-sm font-bold text-soft">
                      <Picture item={round.target} size="sm" /> {round.target.en}
                    </div>
                  ) : young ? (
                    <p className="text-sm font-bold text-soft">{round.target.latin}</p>
                  ) : null}
                </>
              )}
            </div>
          </div>

          <div className={cn("grid gap-3 rounded-3xl border-2 border-[#a7e3b0] bg-gradient-to-b from-[#e0f7ff] to-[#dcfce7] p-3", round.options.length === 4 ? "grid-cols-2" : "grid-cols-1")}>
            <div className={cn("col-span-full grid gap-3", round.options.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
              {round.options.map((item, i) => {
                const revealed = phase === "preview" || (phase === "solved" && item.id === round.target.id) || wrong.includes(item.id);
                const found = phase === "solved" && item.id === round.target.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={"mini-hide-" + i}
                    data-gu={item.gu}
                    aria-label={revealed ? "Hiding place " + (i + 1) + ": " + item.en : "Look in hiding place " + (i + 1)}
                    disabled={phase !== "guess" || wrong.includes(item.id)}
                    onClick={() => pickItem(item)}
                    className={cn(
                      "relative flex min-h-[150px] min-w-0 flex-col items-center justify-end overflow-hidden rounded-2xl border-2 bg-white/60 pb-2 transition touch-manipulation disabled:cursor-default",
                      found ? "border-[#58a700] bg-[#f1fce8]" : wrong.includes(item.id) ? "border-[#e5e7eb] opacity-60" : "border-white"
                    )}
                  >
                    {revealed && (
                      <span className={cn("flex flex-col items-center gap-1", found && "mini-pop")}>
                        <Picture item={item} size={round.options.length === 3 ? "lg" : "xl"} />
                        {(phase === "preview" || found) && (
                          <span className="max-w-full break-words px-1 text-center text-xs font-bold text-ink">{item.en}</span>
                        )}
                      </span>
                    )}
                    <span className={cn("mt-1 select-none leading-none", revealed ? "text-5xl" : "mb-8 text-7xl")} aria-hidden>
                      {["🌳", "🌿", "🌷", "🪨"][i % 4]}
                    </span>
                    {!revealed && <span className="absolute bottom-2 text-xs font-extrabold text-[#166534]">Tap to look</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {phase === "preview" && (
            <button type="button" data-testid="mini-hide-start" onClick={hidePictures} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[#087f6e] bg-[#087f6e] px-4 py-3 text-lg font-extrabold text-white touch-manipulation">
              <Eye className="h-5 w-5" /> I remember! Hide them!
            </button>
          )}
          {phase === "guess" && !hint && (
            <button type="button" data-testid="mini-peek" onClick={() => setPhase("preview")} className="min-h-11 rounded-2xl border-2 border-[#e5e7eb] bg-white px-3 py-2 text-sm font-bold text-soft touch-manipulation">
              Take another peek
            </button>
          )}
        </>
      )}

      {gameId === "little-train" && (
        <>
          <div className="rounded-3xl border-2 border-[#c7ccff] bg-gradient-to-b from-[#f0f1ff] to-white p-3 text-center">
            {phase === "preview" ? (
              <>
                <p className="text-base font-extrabold text-ink">Listen! Who is getting on the train?</p>
                <div className="mx-auto my-2 flex min-h-[150px] flex-col items-center justify-center gap-1" data-testid="mini-train-preview">
                  <span className="text-xs font-extrabold text-[#424fb8]">Passenger {shown + 1} of {round.sequence.length}</span>
                  <div key={idx + "-" + shown} className="mini-pop flex flex-col items-center">
                    <Picture item={round.sequence[shown]} size="xl" />
                    <span className="gu mt-1 text-3xl font-extrabold text-ink">{round.sequence[shown].gu}</span>
                    <span className="text-sm font-bold text-soft">{round.sequence[shown].latin} · {round.sequence[shown].en}</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 py-2 text-left">
                <Mascot mood={phase === "solved" ? "celebrate" : "idle"} className="h-16 w-20 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-extrabold text-ink">{phase === "solved" ? "All aboard! Choo choo!" : "Tap the passengers in the same order."}</p>
                  {hint && phase === "guess" && currentTrain && (
                    <div className="mt-1 flex items-center gap-2 text-sm font-bold text-soft">
                      Next: <Picture item={currentTrain} size="sm" /> {currentTrain.en}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-3xl bg-[#fff7ed] px-2 pb-2 pt-4" data-testid="mini-train" aria-label={boarded + " passengers on the train"}>
            <div className={cn("flex items-end justify-center gap-1", phase === "solved" && "mini-train-go")}>
              <span className="shrink-0 pb-1 text-4xl leading-none" aria-hidden>🚂</span>
              {round.sequence.map((item, i) => (
                <div key={item.id} data-testid={"mini-train-car-" + i} className={cn("flex h-[88px] min-w-0 flex-1 flex-col items-center justify-center rounded-xl border-2 border-b-[6px]", i < boarded ? "border-[#424fb8] bg-[#eff1ff]" : "border-dashed border-[#d6d3d1] bg-white")}>
                  {i < boarded ? (
                    <span className="mini-pop flex max-w-full flex-col items-center">
                      <Picture item={item} size="sm" />
                      <span className="gu max-w-full break-all px-0.5 text-lg font-extrabold leading-tight text-ink">{item.gu}</span>
                    </span>
                  ) : (
                    <span className="text-lg font-extrabold text-[#a8a29e]">{i + 1}</span>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-[#a8a29e]" />
          </div>

          {phase !== "preview" && (
            <div className="grid grid-cols-2 gap-3">
              {round.options.map((item, i) => {
                const isBoarded = round.sequence.slice(0, boarded).some((s) => s.id === item.id);
                const isWrong = wrong.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={"mini-train-choice-" + i}
                    data-gu={item.gu}
                    disabled={phase !== "guess" || isBoarded || isWrong}
                    onClick={() => pickItem(item)}
                    className={cn(
                      "flex min-h-[88px] min-w-0 flex-col items-center justify-center rounded-2xl border-2 border-b-4 px-2 py-2 touch-manipulation",
                      round.options.length === 3 && i === 2 && "col-span-2",
                      isBoarded ? "border-[#a7e3b0] bg-[#f1fce8]" : isWrong ? "border-[#e5e7eb] bg-[#f5f5f4] opacity-50" : "border-[#c7ccff] bg-white active:translate-y-0.5"
                    )}
                  >
                    <span className="gu max-w-full break-words text-2xl font-extrabold text-ink">{item.gu}</span>
                    {(young || hint) && <span className="text-sm font-semibold text-soft">{item.latin}</span>}
                    {isBoarded && <Check className="h-4 w-4 text-[#46a302]" aria-hidden />}
                  </button>
                );
              })}
            </div>
          )}
          {phase !== "solved" && (
            <button
              type="button"
              data-testid="mini-train-again"
              onClick={() => {
                stopVoice();
                setWrong([]);
                setShown(0);
                setPhase("preview");
                setPresentNonce((n) => n + 1);
              }}
              className="flex min-h-11 items-center justify-center gap-2 rounded-2xl border-2 border-[#e5e7eb] bg-white px-3 py-2 text-sm font-bold text-soft touch-manipulation"
            >
              <Volume2 className="h-4 w-4" /> Hear the passengers again
            </button>
          )}
        </>
      )}

      {gameId === "magic-bridge" && (
        <>
          <div className="overflow-hidden rounded-3xl border-2 border-[#fed7aa] bg-gradient-to-b from-[#fff7ed] via-[#fefce8] to-[#bae6fd] p-4 text-center">
            <div className="flex items-center justify-center gap-3">
              <div className="flex flex-col items-center">
              <Picture item={round.target} size="xl" />
              <p className="mt-1 text-base font-extrabold text-ink">{round.target.en}</p>
              {(young || hint) && <p className="text-sm font-bold text-soft">{round.target.latin}</p>}
              </div>
              <button type="button" data-testid="mini-hear" aria-label="Hear the word again" onClick={() => void say(itemSpoken(round.target))} className="flex h-12 w-12 items-center justify-center rounded-full border-b-4 border-[#1488c4] bg-[#1cb0f6] text-white touch-manipulation">
                <Volume2 className="h-6 w-6" />
              </button>
            </div>

            <div className="relative mt-2">
              <div className="relative h-20">
                <div
                  className="absolute bottom-0 h-20 w-20 transition-all duration-500 motion-reduce:transition-none"
                  style={{ left: "calc(" + (solvedCount / rounds.length) * 100 + "% - " + (solvedCount / rounds.length) * 80 + "px)" }}
                >
                  <Mascot mood={phase === "solved" ? "cheer" : "idle"} className="h-20 w-20" />
                </div>
              </div>
              <div className="flex gap-1" aria-hidden>
                {rounds.map((_, i) => (
                  <div key={i} className={cn("h-4 flex-1 rounded-md border-b-4", i < solvedCount ? "bg-[#d99a55] border-[#a86d32]" : "bg-white/70 border-[#93c5d8]")} />
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2" data-testid="mini-bridge-word">
              {round.pieces.map((piece, i) => (
                <span
                  key={i}
                  className={cn(
                    "gu flex h-16 min-w-[56px] items-center justify-center rounded-2xl border-2 px-2 text-3xl font-extrabold",
                    i === round.missingIndex
                      ? phase === "solved"
                        ? "mini-pop border-[#58a700] bg-[#ecfccb] text-ink"
                        : "border-dashed border-[#e8790c] bg-white/80 text-[#bd5d05]"
                      : "border-[#fed7aa] bg-white text-ink"
                  )}
                >
                  {i === round.missingIndex && phase !== "solved" ? "?" : piece}
                </span>
              ))}
            </div>
          </div>
          <p className="text-center text-base font-extrabold text-ink">{phase === "solved" ? "Great! Morli hops to the next part of the bridge!" : "Which piece is missing?"}</p>
          <div className={cn("grid gap-3", round.bridgeOptions.length > 3 ? "grid-cols-4" : "grid-cols-3")}>
            {round.bridgeOptions.map((piece, i) => {
              const answer = piece === round.pieces[round.missingIndex];
              const isWrong = wrong.includes(piece);
              return (
                <button
                  key={piece}
                  type="button"
                  data-testid={"mini-bridge-choice-" + i}
                  data-piece={piece}
                  disabled={phase !== "guess" || isWrong}
                  onClick={() => pickPiece(piece)}
                  className={cn(
                    "gu flex min-h-[76px] min-w-0 items-center justify-center rounded-2xl border-2 border-b-4 text-3xl font-extrabold text-ink touch-manipulation",
                    (phase === "solved" || (hint && answer)) && answer
                      ? "border-[#58a700] bg-[#f1fce8]"
                      : isWrong
                        ? "border-[#e5e7eb] bg-[#f5f5f4] opacity-40"
                        : "border-[#fed7aa] bg-white active:translate-y-0.5"
                  )}
                >
                  {piece}
                </button>
              );
            })}
          </div>
        </>
      )}

      <div aria-live="polite" className="min-h-0 text-center">
        {phase === "guess" && roundMistakes > 0 && wrong.length > 0 && (
          <p className="rounded-2xl bg-[#fffbeb] px-3 py-2 text-sm font-bold text-[#92400e]">
            {hint ? "Here's a little help. You can do it!" : "Nice try! Listen again and give it another go."}
          </p>
        )}
      </div>

      {phase === "solved" && (
        <button type="button" data-testid="mini-next" onClick={next} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[#358002] bg-[#46a302] px-4 py-3 text-lg font-extrabold text-white touch-manipulation">
          {idx + 1 === rounds.length ? "Finish" : "Next"} <ArrowRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
