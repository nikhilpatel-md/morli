"use client";

import { Mic, RotateCcw, Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { say } from "@/lib/speech";

const MAX_RECORD_MS = 5000;

/**
 * Kid-friendly on-device "Say It!" Speak & Compare recorder (#14).
 * Recordings stay strictly in temporary browser memory (object URL),
 * are NEVER saved to localStorage, NEVER uploaded to any server,
 * and are immediately revoked when leaving the card or switching words.
 */
export function SpeakCompare({
  targetGu,
  targetLatin,
  compact = false,
  className,
}: {
  targetGu: string;
  targetLatin?: string;
  compact?: boolean;
  className?: string;
}) {
  const [status, setStatus] = useState<"idle" | "recording" | "ready" | "unavailable">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [playingMine, setPlayingMine] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stopTimerRef = useRef<number | null>(null);
  const tickTimerRef = useRef<number | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  function cleanupAudioUrl(url: string | null) {
    if (url) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
  }

  function stopStreams() {
    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    if (tickTimerRef.current !== null) {
      window.clearInterval(tickTimerRef.current);
      tickTimerRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
  }

  // Clear in-memory recording whenever the card's target phrase changes or unmounts
  useEffect(() => {
    stopStreams();
    setStatus("idle");
    setErrorMsg(null);
    setElapsedSec(0);
    setPlayingMine(false);
    setAudioUrl((prev) => {
      cleanupAudioUrl(prev);
      return null;
    });
    return () => {
      stopStreams();
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
    };
  }, [targetGu]);

  useEffect(() => {
    return () => {
      cleanupAudioUrl(audioUrl);
    };
  }, [audioUrl]);

  async function startRecording() {
    setErrorMsg(null);
    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setStatus("unavailable");
      setErrorMsg("Microphone recording isn't available in this browser. Tap Listen and say it out loud!");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stopStreams();
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob);
          setAudioUrl((prev) => {
            cleanupAudioUrl(prev);
            return url;
          });
          setStatus("ready");
        } else {
          setStatus("idle");
        }
      };

      recorder.start();
      setStatus("recording");
      setElapsedSec(1);

      const startedAt = Date.now();
      tickTimerRef.current = window.setInterval(() => {
        const secs = Math.min(5, Math.ceil((Date.now() - startedAt) / 1000));
        setElapsedSec(secs);
      }, 250);

      stopTimerRef.current = window.setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
          mediaRecorderRef.current.stop();
        }
      }, MAX_RECORD_MS);
    } catch {
      stopStreams();
      setStatus("unavailable");
      setErrorMsg("Microphone permission is off. You can still tap Morli's Voice and practice out loud!");
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    } else {
      stopStreams();
      setStatus("idle");
    }
  }

  function playMyVoice() {
    if (!audioUrl) return;
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    const el = new Audio(audioUrl);
    audioElRef.current = el;
    setPlayingMine(true);
    el.onended = () => setPlayingMine(false);
    el.onerror = () => setPlayingMine(false);
    void el.play().catch(() => setPlayingMine(false));
  }

  function resetRecording() {
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    setPlayingMine(false);
    setAudioUrl((prev) => {
      cleanupAudioUrl(prev);
      return null;
    });
    setStatus("idle");
    setElapsedSec(0);
  }

  return (
    <div
      data-testid="speak-compare"
      className={cn(
        "rounded-2xl border-2 border-[#e5e7eb] bg-[#f8fbff]",
        compact ? "p-2.5" : "p-3.5",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-sm" aria-hidden="true">🎤</span>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#1488c4]">
            Say It! &amp; Compare
          </span>
          {targetLatin && !compact && (
            <span className="text-xs font-semibold text-soft">({targetLatin})</span>
          )}
        </div>
        <span className="rounded-full bg-[#eef9ff] px-2 py-0.5 text-[10px] font-bold text-[#1488c4]">
          On-device only
        </span>
      </div>

      {status === "idle" && (
        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            data-testid="speak-record-btn"
            onClick={() => void startRecording()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#1488c4] border-b-4 bg-[#1cb0f6] px-3.5 py-2 text-xs font-extrabold text-white transition active:translate-y-0.5 active:border-b-2 touch-manipulation"
          >
            <Mic className="h-4 w-4" />
            Tap to Say It!
          </button>
          <button
            type="button"
            onClick={() => void say(targetGu)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#e5e7eb] border-b-4 bg-white px-3 py-2 text-xs font-extrabold text-ink transition active:translate-y-0.5 active:border-b-2 touch-manipulation"
          >
            <Volume2 className="h-4 w-4 text-[#1cb0f6]" />
            Morli&apos;s Voice
          </button>
        </div>
      )}

      {status === "recording" && (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border-2 border-[#ff4b4b] bg-[#fff0f0] px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#ff4b4b]" />
            <span className="text-xs font-extrabold text-[#d92626]">
              Listening... ({elapsedSec}s / 5s)
            </span>
          </div>
          <button
            type="button"
            data-testid="speak-stop-btn"
            onClick={stopRecording}
            className="inline-flex items-center gap-1 rounded-lg bg-[#ff4b4b] px-3 py-1.5 text-xs font-extrabold text-white touch-manipulation"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop
          </button>
        </div>
      )}

      {status === "ready" && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="speak-play-mine-btn"
            onClick={playMyVoice}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 px-3 py-2 text-xs font-extrabold transition active:translate-y-0.5 active:border-b-2 touch-manipulation",
              playingMine
                ? "border-[#46a302] bg-[#58cc02] text-white"
                : "border-[#58cc02] bg-[#e8f8dc] text-[#2f6f02]"
            )}
          >
            <Volume2 className="h-4 w-4" />
            My Voice
          </button>
          <button
            type="button"
            data-testid="speak-play-morli-btn"
            onClick={() => void say(targetGu)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#1cb0f6] border-b-4 bg-[#eef9ff] px-3 py-2 text-xs font-extrabold text-[#1488c4] transition active:translate-y-0.5 active:border-b-2 touch-manipulation"
          >
            <Volume2 className="h-4 w-4" />
            Morli&apos;s Voice
          </button>
          <button
            type="button"
            onClick={resetRecording}
            aria-label="Record again"
            className="inline-flex items-center justify-center rounded-xl border-2 border-[#e5e7eb] bg-white p-2 text-soft hover:text-ink touch-manipulation"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      )}

      {status === "unavailable" && errorMsg && (
        <p className="mt-2 text-xs font-semibold text-soft" data-testid="speak-unavailable-msg">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
