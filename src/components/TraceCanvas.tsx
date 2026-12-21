"use client";

import { Play } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  buildSmoothSvgPath,
  getLetterStrokes,
  isNearStrokeStart,
  mapStrokeToPixels,
  measureGlyphBounds,
  samplePolyline,
  type GlyphBounds,
  type StrokePoint,
} from "@/lib/gujarati-strokes";
import { downsample, scoreFullLetter, type TraceScore } from "@/lib/tracing";

function playCelebrateChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.07;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  } catch {
    // Silent fallback when AudioContext is blocked.
  }
}

/**
 * Natural, continuous freehand Gujarati letter tracing:
 * - Silky-smooth quadratic-Bezier ink flows directly under the child's finger with zero rail-clamping
 * - Big Noto Sans Gujarati glyph (~70% of canvas) with a single pulsing green Start Dot (1)
 *   placed at the true Gujarati handwriting starting point
 * - Non-blocking start-point coaching + optional Watch Demo animation
 * - Tolerant ink-mask completion scoring (like v5.0)
 */
export function TraceCanvas({
  letter,
  onScore,
  clearSignal,
  guideOpacity = 1,
  showIdleBead = true,
}: {
  letter: string;
  onScore: (score: TraceScore | null) => void;
  clearSignal: number;
  guideOpacity?: number;
  showIdleBead?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<HTMLCanvasElement>(null);
  const inkRef = useRef<HTMLCanvasElement>(null);

  const guideMaskRef = useRef<boolean[][]>([]);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<StrokePoint | null>(null);
  const lastMidRef = useRef<StrokePoint | null>(null);
  const hasDrawnRef = useRef(false);
  const passedRef = useRef(false);
  const lastLiveCheckRef = useRef(0);

  const [size, setSize] = useState({ width: 320, height: 280 });
  const [bounds, setBounds] = useState<GlyphBounds | null>(null);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [coveragePct, setCoveragePct] = useState(0);
  const [passed, setPassed] = useState(false);
  const [coachTip, setCoachTip] = useState<{ tone: "good" | "tip"; text: string } | null>(null);
  const [pulseStartDot, setPulseStartDot] = useState(false);
  const [beadIdx, setBeadIdx] = useState(0);
  const [demoState, setDemoState] = useState<{ strokeIdx: number; step: number } | null>(null);

  const spec = getLetterStrokes(letter);
  const pixelStrokes: StrokePoint[][] = bounds
    ? spec.strokes.map((s) => mapStrokeToPixels(s, bounds))
    : [];

  // Continuous path for the gentle idle guide dot (fades away once child starts tracing)
  const continuousDemoPath: StrokePoint[] = pixelStrokes.flatMap((pts) => samplePolyline(pts, 18));
  const startDotPt = pixelStrokes[0]?.[0] ?? null;
  const brushWidth = Math.max(16, Math.min(24, Math.round((bounds?.height ?? 190) * 0.105)));

  // Draw large Noto Sans Gujarati glyph (~70% height), measure ink mask & exact glyph ink bounds
  useEffect(() => {
    let frame = 0;
    let stop = false;
    const drawGuide = async () => {
      const wrap = wrapRef.current;
      const guide = guideRef.current;
      const ink = inkRef.current;
      if (!wrap || !guide || !ink) return;

      const width = Math.max(250, wrap.clientWidth);
      const height = Math.min(360, Math.max(270, Math.round(width * 0.84)));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      for (const canvas of [guide, ink]) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
      }

      const font = "700 " + Math.floor(height * 0.7) + 'px "Noto Sans Gujarati"';
      try {
        await document.fonts.load(font);
      } catch {
        // Fallback font still draws.
      }
      if (stop) return;

      const ctx = guide.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(30, 42, 74, 0.18)"; // alpha > 40 threshold for downsample()
      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(letter, width / 2, height / 2 + height * 0.03);

      const pixels = ctx.getImageData(0, 0, guide.width, guide.height);
      const alphaAt = (x: number, y: number) => pixels.data[(y * guide.width + x) * 4 + 3] ?? 0;

      guideMaskRef.current = downsample(alphaAt, guide.width, guide.height);
      const rawBounds = measureGlyphBounds(alphaAt, guide.width, guide.height, 20);
      const cssBounds: GlyphBounds = {
        minX: rawBounds.minX / dpr,
        minY: rawBounds.minY / dpr,
        maxX: rawBounds.maxX / dpr,
        maxY: rawBounds.maxY / dpr,
        width: rawBounds.width / dpr,
        height: rawBounds.height / dpr,
      };

      const inkCtx = ink.getContext("2d", { willReadFrequently: true });
      inkCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      inkCtx?.clearRect(0, 0, width, height);

      hasDrawnRef.current = false;
      passedRef.current = false;
      setSize({ width, height });
      setBounds(cssBounds);
      setHasDrawn(false);
      setCoveragePct(0);
      setPassed(false);
      setCoachTip(null);
      setDemoState(null);
      setBeadIdx(0);
      onScore(null);
    };

    void drawGuide();
    const onResize = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => void drawGuide());
    };
    window.addEventListener("resize", onResize);
    return () => {
      stop = true;
      window.removeEventListener("resize", onResize);
      window.cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letter]);

  // Cancel any pending celebration when the letter changes or the canvas unmounts
  useEffect(() => {
    return () => cancelSettle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letter]);

  // Clear signal resets ink and state
  useEffect(() => {
    cancelSettle();
    const canvas = inkRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    hasDrawnRef.current = false;
    passedRef.current = false;
    setHasDrawn(false);
    setCoveragePct(0);
    setPassed(false);
    setCoachTip(null);
    setDemoState(null);
    onScore(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearSignal]);

  // Gentle idle guide dot gliding continuously along the letter before the child starts drawing
  useEffect(() => {
    if (!showIdleBead || hasDrawn || demoState || continuousDemoPath.length < 2) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = window.setInterval(() => {
      setBeadIdx((v) => (v + 1) % continuousDemoPath.length);
    }, 60);
    return () => window.clearInterval(id);
  }, [showIdleBead, hasDrawn, demoState, continuousDemoPath.length]);

  // Watch Demo smooth playback across all strokes in order
  useEffect(() => {
    if (!demoState) return;
    const strokePts = pixelStrokes[demoState.strokeIdx];
    if (!strokePts) {
      setDemoState(null);
      return;
    }
    const samples = samplePolyline(strokePts, 26);
    const id = window.setTimeout(() => {
      if (demoState.step + 1 < samples.length) {
        setDemoState({ strokeIdx: demoState.strokeIdx, step: demoState.step + 1 });
      } else if (demoState.strokeIdx + 1 < pixelStrokes.length) {
        setDemoState({ strokeIdx: demoState.strokeIdx + 1, step: 0 });
      } else {
        setDemoState(null);
      }
    }, 28);
    return () => window.clearTimeout(id);
  }, [demoState, pixelStrokes]);

  function pointerPoint(event: ReactPointerEvent<HTMLCanvasElement>): StrokePoint {
    const rect = inkRef.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  const settleTimerRef = useRef<number | null>(null);

  function cancelSettle() {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }

  function readFullLetterScore() {
    const ink = inkRef.current;
    const ctx = ink?.getContext("2d", { willReadFrequently: true });
    if (!ink || !ctx || guideMaskRef.current.length === 0 || !hasDrawnRef.current) return null;
    const pixels = ctx.getImageData(0, 0, ink.width, ink.height);
    const inkMask = downsample(
      (x, y) => pixels.data[(y * ink.width + x) * 4 + 3] ?? 0,
      ink.width,
      ink.height
    );
    return scoreFullLetter(guideMaskRef.current, inkMask, 2);
  }

  /** Live progress bar only. Never celebrates while the finger is still down. */
  function updateLiveProgress() {
    if (passedRef.current) return;
    const score = readFullLetterScore();
    if (!score) return;
    setCoveragePct(score.progressPct);
  }

  /** Checked only after the child lifts their finger. */
  function evaluateAfterLift() {
    if (passedRef.current) return;
    const score = readFullLetterScore();
    if (!score) return;
    setCoveragePct(score.progressPct);

    if (score.pass) {
      cancelSettle();
      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null;
        if (drawingRef.current || passedRef.current) return;
        passedRef.current = true;
        setPassed(true);
        setCoveragePct(100);
        setCoachTip(null);
        playCelebrateChime();
        onScore(score);
      }, 450);
      return;
    }

    if (!score.regionsComplete || score.coverage < 0.78) {
      if (score.coverage > 0.25) {
        setCoachTip({ tone: "tip", text: "Finish the rest of the letter!" });
      }
    }
    onScore({ ...score, pass: false });
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    cancelSettle();
    setDemoState(null);
    const pt = pointerPoint(event);
    event.currentTarget.setPointerCapture?.(event.pointerId);

    // Non-blocking start-point coaching on the child's very first touch
    if (!hasDrawnRef.current && startDotPt) {
      const startRad = Math.max(52, (bounds?.height ?? 190) * 0.28);
      if (isNearStrokeStart(pt, [startDotPt], startRad)) {
        setCoachTip({ tone: "good", text: "Great start! Trace smoothly across the letter." });
      } else {
        setCoachTip({ tone: "tip", text: "Tip: Next time try starting at the green dot!" });
        setPulseStartDot(true);
        window.setTimeout(() => setPulseStartDot(false), 700);
      }
      hasDrawnRef.current = true;
      setHasDrawn(true);
    }

    drawingRef.current = true;
    lastPtRef.current = pt;
    lastMidRef.current = pt;

    // Immediate dot under fingertip so taps feel responsive
    const ctx = inkRef.current?.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ff9600";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !lastPtRef.current || !lastMidRef.current) return;
    const ctx = inkRef.current?.getContext("2d");
    if (!ctx) return;

    const next = pointerPoint(event);
    const mid: StrokePoint = {
      x: (lastPtRef.current.x + next.x) / 2,
      y: (lastPtRef.current.y + next.y) / 2,
    };

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#ff9600";
    ctx.lineWidth = brushWidth;
    ctx.beginPath();
    ctx.moveTo(lastMidRef.current.x, lastMidRef.current.y);
    ctx.quadraticCurveTo(lastPtRef.current.x, lastPtRef.current.y, mid.x, mid.y);
    ctx.stroke();

    lastPtRef.current = next;
    lastMidRef.current = mid;

    // Smooth throttled live progress bar update while tracing (never completes mid-stroke)
    const now = performance.now();
    if (now - lastLiveCheckRef.current > 180) {
      lastLiveCheckRef.current = now;
      updateLiveProgress();
    }
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    handlePointerMove(event);
    drawingRef.current = false;
    lastPtRef.current = null;
    lastMidRef.current = null;
    evaluateAfterLift();
  }

  const idleBead = showIdleBead && !hasDrawn && !demoState ? continuousDemoPath[beadIdx] ?? null : null;
  const demoSamples = demoState
    ? samplePolyline(pixelStrokes[demoState.strokeIdx] ?? [], 26).slice(0, demoState.step + 1)
    : [];

  return (
    <div className="flex flex-col gap-2">
      {/* Clean Top Bar: Live Progress + Watch Demo (no choppy 1-2-3-4 stub bar) */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div
            className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e5e7eb]"
            aria-label="Tracing progress"
          >
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${Math.max(hasDrawn ? 8 : 0, coveragePct)}%`,
                backgroundColor: passed ? "#58cc02" : "#ff9600",
              }}
            />
          </div>
          <span className="shrink-0 text-xs font-extrabold text-soft">
            {passed ? "✓ Done!" : hasDrawn ? `${coveragePct}%` : "Start at 1"}
          </span>
        </div>

        <button
          type="button"
          data-testid="trace-demo-btn"
          onClick={() => setDemoState({ strokeIdx: 0, step: 0 })}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-[#84d8ff] bg-[#ddf4ff] px-3 py-1 text-xs font-extrabold text-[#1488c4] active:scale-95 touch-manipulation"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          Watch Demo
        </button>
      </div>

      {/* Natural Freehand Tracing Box */}
      <div
        ref={wrapRef}
        className="relative select-none rounded-[1.6rem] border-4 border-dashed border-[#f3dcb8] bg-white"
        data-trace-coverage={coveragePct}
        data-guide-opacity={guideOpacity}
      >
        <canvas
          ref={guideRef}
          className="block w-full rounded-[1.45rem] transition-opacity duration-300"
          style={{ opacity: guideOpacity }}
        />

        {/* Natural Smooth Quadratic-Bezier Ink Canvas */}
        <canvas
          ref={inkRef}
          data-testid="trace-ink"
          className="absolute inset-0 h-full w-full touch-none rounded-[1.6rem]"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            drawingRef.current = false;
            lastPtRef.current = null;
            lastMidRef.current = null;
            cancelSettle();
          }}
        />

        {/* Optional Watch Demo Overlay */}
        {demoState && (
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox={`0 0 ${size.width} ${size.height}`}
            aria-hidden="true"
          >
            {pixelStrokes.slice(0, demoState.strokeIdx).map((pts, i) => (
              <path
                key={`demo-prev-${i}`}
                d={buildSmoothSvgPath(pts)}
                fill="none"
                stroke="#58cc02"
                strokeWidth={brushWidth * 0.85}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.7"
              />
            ))}
            {demoSamples.length > 1 && (
              <path
                d={buildSmoothSvgPath(demoSamples)}
                fill="none"
                stroke="#1cb0f6"
                strokeWidth={brushWidth * 0.9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {demoSamples.length > 0 && (
              <circle
                cx={demoSamples[demoSamples.length - 1].x}
                cy={demoSamples[demoSamples.length - 1].y}
                r="10"
                fill="#58cc02"
                stroke="#ffffff"
                strokeWidth="3"
              />
            )}
          </svg>
        )}

        {/* Gentle Idle Guide Bead (fades away once child starts tracing) */}
        {idleBead && (
          <span
            className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1cb0f6] opacity-80 shadow-[0_0_12px_#1cb0f6]"
            style={{ left: idleBead.x + "px", top: idleBead.y + "px" }}
          />
        )}

        {/* Single Pulsing Bright Green Start Dot (1) at True Gujarati Starting Point */}
        {!passed && !demoState && startDotPt && (!hasDrawn || pulseStartDot) && (
          <span
            data-testid="trace-start-dot"
            className={
              "pointer-events-none absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-white bg-[#58cc02] text-sm font-extrabold text-white shadow-[0_0_0_6px_rgba(88,204,2,0.28)] transition-transform " +
              (pulseStartDot ? "scale-125" : "animate-pulse")
            }
            style={{ left: startDotPt.x + "px", top: startDotPt.y + "px" }}
          >
            1
          </span>
        )}
      </div>

      {/* Gentle Non-Blocking Coaching Pill */}
      {coachTip && !passed && (
        <div
          data-testid="trace-hint"
          className={
            coachTip.tone === "good"
              ? "rounded-xl border-2 border-[#b8f28b] bg-[#f1fce8] px-3 py-1.5 text-center text-xs font-extrabold text-[#46a302]"
              : "rounded-xl border-2 border-[#ffd699] bg-[#fff8eb] px-3 py-1.5 text-center text-xs font-extrabold text-[#d97d00]"
          }
        >
          {coachTip.tone === "good" ? "✨ " : "👉 "}
          {coachTip.text}
        </div>
      )}
    </div>
  );
}
