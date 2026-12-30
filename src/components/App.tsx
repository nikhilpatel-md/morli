"use client";

import { Download,
  BookHeart,
  BookOpen,
  PenTool,
  Check,
  ChevronRight,
  Cloud,
  Compass,
  Flame,
  Gamepad2,
  Copy,
  Gem,
  KeyRound,
  Lock,
  Play,
  Puzzle,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FESTIVAL_BY_ID, type FestivalId } from "@/content/festivals";
import { getDailyMission } from "@/content/missions";
import { getShopItem } from "@/content/shop";
import {
  ALL_LESSONS,
  greetingById,
  itemSpoken,
  LESSON_BY_ID,
  LETTERS,
  LEVELS,
  STORIES,
  STORY_BY_ID,
  STORY_BY_LEVEL,
  UNIT_GAME_BY_LEVEL,
} from "@/content/morli";
import type { AccountSession, ArcadeGameId, ChildProfile, ChildTrack, GreetingId, LetterInfo } from "@/content/types";
import type { ArcadePoolId } from "@/lib/arcade";
import {
  deleteAccount,
  deleteCloudChild,
  fetchAccountMe,
  rotateRecoveryCode,
  syncAccount,
  withoutDeletedChildren,
} from "@/lib/accounts";
import { cn } from "@/lib/cn";
import {
  addChildProfile,
  buyShopItem,
  completeDailyMission,
  completeFestival,
  equipShopItem,
  getAvailableGems,
  getEquippedShop,
  getStreakStatus,
  isMissionCompletedToday,
  clearAllLocalData,
  completeLesson,
  completeStory,
  completeUnitGame,
  emptyKidProgress,
  emptyState,
  getActiveChild,
  getDueReviewIds,
  getNextRecommendedLetterIndex,
  LETTER_MASTERY_TARGET,
  levelCompletion,
  loadState,
  mergeChildLists,
  removeChildProfile,
  nextRecommendedLesson,
  recordArcadeGame,
  recordMiniGame,
  recordLetterPractice,
  recordTracedPractice,
  recordSpacedReview,
  recordDailyLearning,
  getOwnedStickers,
  getStickerEarnedToday,
  saveState,
  updateChildProfile,
  type StoredState,
} from "@/lib/progress";
import { precacheUnitClips, say, voice } from "@/lib/speech";
import { generateParentChallenge, matchesChildNameForReset, verifyParentAnswer, type ParentMathChallenge } from "@/lib/parent-gate";
import { AccountGate, ChildAccountSheet, GreetingPicker, type SyncStatus } from "./AccountGate";
import { PrivacyNoticeModal } from "./PrivacyNoticeModal";
import { SiteFooter } from "./SiteFooter";
import { WordArt } from "./WordArt";
import { ArcadeGameRunner } from "./ArcadeGameRunner";
import { ParentWeeklyRecap, WeeklyRecapHomeCard } from "./ParentWeeklyRecap";
import { useRecapTimer } from "@/lib/use-recap-timer";
import { logRecapAnswer, logRecapMiss, logRecapTime } from "@/lib/recap-history";
import { GameOfDayCard, MiniGameRunner } from "./MiniGames";
import type { MiniGameId } from "@/content/mini-games";
import { FestivalRunner } from "./FestivalRunner";
import { GamesHub } from "./GamesHub";
import { NameJigsaw } from "./NameJigsaw";
import { WordBankView } from "./WordBankView";
import { TracingPracticeView } from "./TracingPracticeView";
import { GemShopModal } from "./GemShopModal";
import { DailyStickerCard, StickerAlbumModal, StickerCelebration } from "./StickerAlbum";
import { CertificateCelebration, MyCertificatesModal } from "./Certificates";
import { getEarnedCertificates } from "@/lib/certificates";
import { ShareMorliCard } from "./ShareMorli";
import { DailyQuestsCard, FeatherCelebration } from "./DailyQuests";
import { BonusPageViewer, MilestoneCelebration } from "./BonusPages";
import { CompanionGreeting, StoryBeatCelebration, StoryShelf } from "./Companion";
import { getPendingStoryBeat, markStoryBeatSeen } from "@/lib/companion";
import { getPendingMilestones, markMilestoneSeen } from "@/lib/milestones";
import type { BonusPage } from "@/content/milestones";
import { hasUnseenFeather, markFeathersSeen, recordQuest } from "@/lib/quests";
import { awardCertificates, getUnseenCertificates, markCertificatesSeen } from "@/lib/certificates";
import { LessonRunner } from "./LessonRunner";
import { LetterPracticeRunner } from "./LetterPracticeRunner";
import { Mascot } from "./Mascot";
import { ReviewRunner } from "./ReviewRunner";
import { StoryRunner } from "./StoryRunner";
import { UnitGameRunner } from "./UnitGameRunner";
import { Button } from "./ui/button";

type TabId = "learn" | "words" | "games" | "letters" | "stories" | "review";

const UNIT_THEMES = [
  { bg: "#58cc02", shadow: "#46a302", ring: "#b8f28b", softBg: "#f1fce8" },
  { bg: "#1cb0f6", shadow: "#1488c4", ring: "#a8e3ff", softBg: "#eef9ff" },
  { bg: "#ff9600", shadow: "#d97d00", ring: "#ffd699", softBg: "#fff8eb" },
  { bg: "#ce82ff", shadow: "#9b51e0", ring: "#e8c4ff", softBg: "#f9f1ff" },
  { bg: "#ff4b8b", shadow: "#d9306e", ring: "#ffb8d1", softBg: "#fff0f5" },
  { bg: "#00cd9c", shadow: "#00a67e", ring: "#9ef2dc", softBg: "#ebfdf7" },
] as const;

const PATH_OFFSETS = [0, -52, -70, -28, 30, 70, 50, 0, -44, 0] as const;

const LETTER_GROUPS: { id: LetterInfo["group"]; label: string; tip: string }[] = [
  { id: "vowel", label: "Vowels (સ્વર)", tip: "Short vs long mouth shapes" },
  { id: "dental", label: "Soft Teeth Sounds", tip: "Tongue touches behind top teeth" },
  { id: "retroflex", label: "Curled-Back Drum Sounds", tip: "Tongue curls back to roof of mouth" },
  { id: "aspirated", label: "Puff of Air Pairs", tip: "Feel a warm puff of air on your hand" },
  { id: "consonant", label: "Everyday Consonants", tip: "Clean sounds with no extra puff" },
  { id: "special", label: "Special Gujarati Sounds", tip: "Curled ળ and combo letters ક્ષ, જ્ઞ" },
];

function LetterMasteryRing({ count }: { count: number }) {
  const capped = Math.min(count, LETTER_MASTERY_TARGET);
  const ratio = capped / LETTER_MASTERY_TARGET;
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - ratio);
  const ringColor = capped >= LETTER_MASTERY_TARGET ? "#ffc800" : "#58cc02";

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
      viewBox="0 0 56 56"
      aria-hidden="true"
    >
      <circle cx="28" cy="28" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="3.5" />
      {capped > 0 && (
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      )}
    </svg>
  );
}

export function App() {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<StoredState>(() => emptyState());
  const [tab, setTab] = useState<TabId>("learn");
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [activeGameLevelId, setActiveGameLevelId] = useState<number | null>(null);
  const [activeArcadeGameId, setActiveArcadeGameId] = useState<ArcadeGameId | null>(null);
  const [activeMiniGameId, setActiveMiniGameId] = useState<MiniGameId | null>(null);
  const [activeFestivalId, setActiveFestivalId] = useState<FestivalId | null>(null);
  const [showGemShop, setShowGemShop] = useState(false);
  const [showNameJigsaw, setShowNameJigsaw] = useState(false);
  const [showStickerAlbum, setShowStickerAlbum] = useState(false);
  const [celebrateStickerId, setCelebrateStickerId] = useState<string | null>(null);
  const [milestonePage, setMilestonePage] = useState<BonusPage | null>(null);
  const [showCertificates, setShowCertificates] = useState(false);
  const [certificateInitialId, setCertificateInitialId] = useState<string | null>(null);
  const [missionConfirmOpen, setMissionConfirmOpen] = useState(false);
  const [missionOpen, setMissionOpen] = useState(false);
  const [arcadePoolId, setArcadePoolId] = useState<ArcadePoolId>("learned");
  const [letterSessionStartIdx, setLetterSessionStartIdx] = useState<number | null>(null);
  const [showParents, setShowParents] = useState(false);
  const [recapView, setRecapView] = useState<null | { unlocked: boolean }>(null);
  const [parentChallenge, setParentChallenge] = useState<ParentMathChallenge | null>(null);
  const [parentGateInput, setParentGateInput] = useState("");
  const [parentGateError, setParentGateError] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetConfirmInput, setResetConfirmInput] = useState("");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [newRecoveryCode, setNewRecoveryCode] = useState<string | null>(null);
  const [rotatingCode, setRotatingCode] = useState(false);
  const [copiedRecovery, setCopiedRecovery] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  // v6.7: delete one profile (from the cloud when signed in, otherwise from this device)
  const [profileDeleteId, setProfileDeleteId] = useState<string | null>(null);
  const [profileDeleteInput, setProfileDeleteInput] = useState("");
  const [profileDeleteBusy, setProfileDeleteBusy] = useState(false);
  const [profileDeleteError, setProfileDeleteError] = useState<string | null>(null);
  const [profileDeleteDone, setProfileDeleteDone] = useState<string | null>(null);
  const [showAccountSheet, setShowAccountSheet] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const syncTimerRef = useRef<number | null>(null);
  const lastPushedRef = useRef<string>("");

  useEffect(() => {
    const saved = loadState();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(saved);
    setReady(true);
    voice.preload();

    // Refresh cloud state in background if signed in
    if (saved.account?.token) {
      void fetchAccountMe(saved.account.token).then((res) => {
        if (res.ok) {
          setState((prev) => {
            if (!prev.account) return prev;
            const merged = withoutDeletedChildren(
              mergeChildLists(prev.children, res.children),
              res.deletedChildIds
            );
            const activeChildId =
              prev.activeChildId && merged.some((c) => c.id === prev.activeChildId)
                ? prev.activeChildId
                : res.activeChildId ?? merged[0]?.id ?? null;
            return {
              ...prev,
              children: merged,
              activeChildId,
              account: { ...prev.account, lastSyncedAt: res.savedAt },
            };
          });
          setSyncStatus("saved");
        }
      });
    }

    const unlock = () => voice.unlock();
    const opts = { capture: true, passive: true } as AddEventListenerOptions;
    document.addEventListener("touchend", unlock, opts);
    document.addEventListener("click", unlock, opts);
    document.addEventListener("keydown", unlock, opts);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      void navigator.serviceWorker
        .register((process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/sw.js")
        .catch(() => undefined);
    }
    return () => {
      document.removeEventListener("touchend", unlock, opts);
      document.removeEventListener("click", unlock, opts);
      document.removeEventListener("keydown", unlock, opts);
    };
  }, []);

  // Save immediately to localStorage + debounce cloud sync when signed in
  useEffect(() => {
    if (!ready) return;
    saveState(state);

    if (!state.account?.token) return;
    const payloadKey = JSON.stringify({
      children: state.children,
      activeChildId: state.activeChildId,
    });
    if (payloadKey === lastPushedRef.current) return;

    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSyncStatus("syncing");
    const token = state.account.token;
    const children = state.children;
    const activeChildId = state.activeChildId;

    syncTimerRef.current = window.setTimeout(() => {
      void syncAccount({ token, children, activeChildId }).then((res) => {
        if (res.ok) {
          lastPushedRef.current = payloadKey;
          setSyncStatus("saved");
          if (res.deletedChildIds && res.deletedChildIds.length > 0) {
            const gone = new Set(res.deletedChildIds);
            setState((prev) =>
              prev.children.some((c) => gone.has(c.id))
                ? {
                    ...prev,
                    children: prev.children.filter((c) => !gone.has(c.id)),
                    activeChildId:
                      prev.activeChildId && gone.has(prev.activeChildId)
                        ? (prev.children.find((c) => !gone.has(c.id))?.id ?? null)
                        : prev.activeChildId,
                  }
                : prev
            );
          }
        } else {
          setSyncStatus("offline");
        }
      });
    }, 800);

    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [ready, state]);

  const activeChild = getActiveChild(state);
  const kidProgress = activeChild?.progress ?? null;

  // Gently pre-cache the active unit's Gujarati voice clips for offline play (#22)
  const precachedUnitRef = useRef<number | null>(null);
  useEffect(() => {
    if (!ready || !kidProgress) return;
    const rec = nextRecommendedLesson(kidProgress);
    if (precachedUnitRef.current === rec.levelId) return;
    precachedUnitRef.current = rec.levelId;
    const unit = LEVELS.find((l) => l.id === rec.levelId);
    if (!unit) return;
    const texts: string[] = [greetingById(state.greeting).gu];
    for (const les of unit.lessons) {
      for (const it of les.items) {
        texts.push(itemSpoken(it));
        if (it.startWord) texts.push(it.startWord.gu);
      }
      for (const d of les.dialogue) texts.push(d.gu);
    }
    const timer = window.setTimeout(() => {
      void precacheUnitClips(texts);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [ready, kidProgress, state.greeting]);

  const activeGreeting: GreetingId = state.greeting ?? "jsn";

  // v7.5: learning time for the parent weekly recap.
  const recapChildId = ready && activeChild ? activeChild.id : null;
  const recapLearning = Boolean(
    activeLessonId || activeStoryId || activeMiniGameId || activeArcadeGameId || activeFestivalId ||
    activeGameLevelId !== null || letterSessionStartIdx !== null || tab === "review" || tab === "letters"
  );
  useRecapTimer(
    recapChildId,
    recapLearning && !showParents && !parentChallenge && !recapView && !showAccountSheet,
    (childId, seconds) => {
      setState((prev) => {
        const c = prev.children.find((ch) => ch.id === childId);
        if (!c) return prev;
        return updateChildProfile(prev, childId, { progress: logRecapTime(c.progress, seconds) });
      });
    }
  );

  function handleGreetingChange(next: GreetingId) {
    setState((prev) => ({ ...prev, greeting: next }));
  }

  function openParentGate() {
    setParentChallenge(generateParentChallenge());
    setParentGateInput("");
    setParentGateError(false);
    setResetConfirmOpen(false);
    setResetConfirmInput("");
    setDeleteConfirmOpen(false);
    setDeleteConfirmInput("");
    setDeleteError(null);
    setNewRecoveryCode(null);
  }

  async function handleDeleteAllData() {
    setDeleteError(null);
    setDeletingAccount(true);
    try {
      if (state.account?.token) {
        const res = await deleteAccount(state.account.token);
        if (!res.ok) {
          setDeleteError(res.error);
          setDeletingAccount(false);
          return;
        }
      }
      clearAllLocalData();
      handleSignOut();
    } finally {
      setDeletingAccount(false);
    }
  }

  async function handleRotateRecovery() {
    if (!state.account?.token) return;
    setRotatingCode(true);
    setCopiedRecovery(false);
    try {
      const res = await rotateRecoveryCode(state.account.token);
      if (res.ok) {
        setNewRecoveryCode(res.recoveryCode);
      }
    } finally {
      setRotatingCode(false);
    }
  }

  function selectChild(id: string) {
    setState((prev) => ({ ...prev, activeChildId: id }));
    setTab("learn");
    setActiveLessonId(null);
    setActiveStoryId(null);
    setActiveGameLevelId(null);
    setLetterSessionStartIdx(null);
    setShowParents(false);
    void say(greetingById(state.greeting).gu);
  }

  function handleCreateChild(profile: ChildProfile) {
    setState((prev) => addChildProfile(prev, profile, true));
    setTab("learn");
    void say(greetingById(state.greeting).gu);
  }

  function handleEditChild(
    childId: string,
    patch: { name: string; age: number; avatar: string; track: ChildTrack }
  ) {
    setState((prev) => updateChildProfile(prev, childId, patch));
  }

  function handleAuthSuccess(
    session: AccountSession,
    children: ChildProfile[],
    activeChildId: string | null
  ) {
    setState((prev) => ({
      ...prev,
      account: session,
      children,
      activeChildId: activeChildId ?? (children.length === 1 ? children[0].id : null),
    }));
    setSyncStatus("saved");
  }

  // v6.7: parent downloads a copy of the family's saved profiles and progress (no password or sign-in token).
  function handleDownloadData() {
    const copy = {
      app: "Morli",
      exportedAt: new Date().toISOString(),
      accountEmail: state.account?.email ?? null,
      activeChildId: state.activeChildId,
      greeting: state.greeting ?? null,
      children: state.children,
    };
    const blob = new Blob([JSON.stringify(copy, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "morli-family-data.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // v6.7: delete one learner profile. Signed in: remove it from the cloud first (server keeps a marker so
  // another device cannot sync it back), then from this device. Not signed in: remove it from this device.
  async function handleDeleteProfile(childId: string) {
    const child = state.children.find((c) => c.id === childId);
    if (!child) return;
    setProfileDeleteError(null);
    setProfileDeleteBusy(true);
    try {
      if (state.account?.token) {
        const res = await deleteCloudChild(state.account.token, childId);
        if (!res.ok) {
          setProfileDeleteError(res.error);
          return;
        }
      }
      setState((prev) => removeChildProfile(prev, childId));
      setProfileDeleteDone(
        state.account
          ? `${child.name}'s profile was deleted from the cloud and this device.`
          : `${child.name}'s profile was deleted from this device.`
      );
      setProfileDeleteId(null);
      setProfileDeleteInput("");
    } finally {
      setProfileDeleteBusy(false);
    }
  }

  function handleSignOut() {
    setState(emptyState());
    setSyncStatus("idle");
    setActiveLessonId(null);
    setActiveStoryId(null);
    setActiveGameLevelId(null);
    setLetterSessionStartIdx(null);
    setShowParents(false);
    setShowAccountSheet(false);
  }

  function updateActiveProgress(updater: (prev: ChildProfile["progress"]) => ChildProfile["progress"]) {
    if (!activeChild) return;
    let earnedNow: string | null = null;
    setState((prev) => {
      const before = prev.children.find((c) => c.id === activeChild.id)?.progress ?? emptyKidProgress();
      const after = awardCertificates(updater(before), { seen: false });
      if (getOwnedStickers(after).length > getOwnedStickers(before).length) {
        earnedNow = getStickerEarnedToday(after)?.id ?? null;
      }
      return updateChildProfile(prev, activeChild.id, { progress: after });
    });
    if (earnedNow) setCelebrateStickerId(earnedNow);
  }

  function handleSpacedHit(itemId: string, correct: boolean) {
    updateActiveProgress((p) => {
      // Review answers happen mid-lesson too, so the daily sticker is only awarded when an activity finishes.
      return { ...logRecapAnswer(p, itemId, correct), spaced: recordSpacedReview(p.spaced, itemId, correct) };
    });
  }

  function handleCompleteLesson(lessonId: string, stars: number) {
    const lesson = LESSON_BY_ID[lessonId];
    if (!lesson) return;
    updateActiveProgress((p) => recordQuest(recordDailyLearning(completeLesson(p, lesson, stars)), "learn"));
  }

  function handleRecapMiss(itemId: string) {
    updateActiveProgress((p) => logRecapMiss(p, itemId));
  }

  function handleCompleteStory(storyId: string) {
    updateActiveProgress((p) => recordQuest(recordDailyLearning(completeStory(p, storyId)), "learn"));
  }

  function handleBuyShopItem(itemId: string) {
    updateActiveProgress((p) => buyShopItem(p, itemId));
  }

  function handleEquipShopItem(itemId: string) {
    updateActiveProgress((p) => equipShopItem(p, itemId));
  }

  function handleConfirmDailyMission(missionId: string, rewardGems: number) {
    updateActiveProgress((p) => completeDailyMission(p, missionId, rewardGems));
    setMissionConfirmOpen(false);
  }

  function handleCompleteFestival(festivalId: FestivalId, rewardGems: number) {
    updateActiveProgress((p) => recordQuest(recordDailyLearning(completeFestival(p, festivalId, rewardGems)), "play"));
  }

  function handleCompleteUnitGame(levelId: number) {
    updateActiveProgress((p) => recordQuest(recordDailyLearning(completeUnitGame(p, levelId)), "play"));
  }

  function handlePracticeLetter(letterGu: string) {
    updateActiveProgress((p) => recordQuest(recordDailyLearning(recordLetterPractice(p, letterGu)), "trace"));
  }

  function handleCompleteTracePractice(itemId: string) {
    updateActiveProgress((p) => recordQuest(recordDailyLearning(recordTracedPractice(p, itemId)), "trace"));
  }

  function handleCompleteArcadeGame(gameId: ArcadeGameId, score: number, stars: number) {
    updateActiveProgress((p) => recordQuest(recordDailyLearning(recordArcadeGame(p, gameId, score, stars)), "play"));
  }

  // v6.9: a newly opened bonus page or week star. Waits for the sticker celebration to close.
  const pendingMilestone = kidProgress ? getPendingMilestones(kidProgress)[0] ?? null : null;
  const milestoneCelebration =
    kidProgress && pendingMilestone && !celebrateStickerId && !milestonePage ? (
      <MilestoneCelebration
        event={pendingMilestone}
        progress={kidProgress}
        onClose={() => updateActiveProgress((p) => markMilestoneSeen(p, pendingMilestone))}
        onSeePage={(page) => {
          updateActiveProgress((p) => markMilestoneSeen(p, pendingMilestone));
          setMilestonePage(page);
        }}
      />
    ) : null;
  const milestoneViewer =
    milestonePage && kidProgress ? (
      <BonusPageViewer page={milestonePage} progress={kidProgress} onClose={() => setMilestonePage(null)} />
    ) : null;

  // v6.8: the third quest of the day wins a feather. Waits for the sticker celebration to close.
  const featherCelebration =
    kidProgress && !celebrateStickerId && !milestoneCelebration && !milestonePage && hasUnseenFeather(kidProgress) ? (
      <FeatherCelebration progress={kidProgress} onClose={() => updateActiveProgress(markFeathersSeen)} />
    ) : null;

  // v6.6: gently celebrate a newly earned certificate once the sticker celebration (if any) is closed.
  const unseenCertificates = kidProgress ? getUnseenCertificates(kidProgress) : [];
  const nextCertificate = unseenCertificates[0] ?? null;
  const certificateCelebration =
    nextCertificate && !celebrateStickerId && !milestoneCelebration && !milestonePage && !featherCelebration && !showCertificates ? (
      <CertificateCelebration
        def={nextCertificate}
        onClose={() => {
          updateActiveProgress((p) => markCertificatesSeen(p, unseenCertificates.map((c) => c.id)));
        }}
        onSee={() => {
          updateActiveProgress((p) => markCertificatesSeen(p, unseenCertificates.map((c) => c.id)));
          setCertificateInitialId(nextCertificate.id);
          setShowCertificates(true);
        }}
      />
    ) : null;

  const certificatesModal =
    showCertificates && activeChild && kidProgress ? (
      <MyCertificatesModal
        progress={kidProgress}
        childName={activeChild.name}
        initialId={certificateInitialId}
        onClose={() => {
          setShowCertificates(false);
          setCertificateInitialId(null);
        }}
      />
    ) : null;

  // v7.3: a tiny Morli story moment when every lesson in a unit is finished. Waits for other celebrations.
  const pendingStoryBeat = kidProgress ? getPendingStoryBeat(kidProgress) : null;
  const storyBeatCelebration =
    kidProgress &&
    pendingStoryBeat &&
    !celebrateStickerId &&
    !milestoneCelebration &&
    !milestonePage &&
    !featherCelebration &&
    !certificateCelebration &&
    !showCertificates &&
    !showStickerAlbum ? (
      <StoryBeatCelebration
        beat={pendingStoryBeat}
        progress={kidProgress}
        onClose={() => updateActiveProgress((p) => markStoryBeatSeen(p, pendingStoryBeat.levelId))}
      />
    ) : null;

  const stickerCelebration =
    celebrateStickerId && kidProgress ? (
      <StickerCelebration
        stickerId={celebrateStickerId}
        progress={kidProgress}
        featherStyle={getEquippedShop(kidProgress).feather}
        onClose={() => setCelebrateStickerId(null)}
        onOpenAlbum={() => {
          setCelebrateStickerId(null);
          setShowStickerAlbum(true);
        }}
      />
    ) : null;

  // WELCOME / ACCOUNT GATE / CHILD PICKER
  if (!activeChild || !kidProgress) {
    return (
      <AccountGate
        childrenProfiles={state.children}
        account={state.account}
        syncStatus={syncStatus}
        greeting={activeGreeting}
        onGreetingChange={handleGreetingChange}
        onSelectChild={selectChild}
        onCreateChild={handleCreateChild}
        onAuthSuccess={handleAuthSuccess}
        onSignOut={handleSignOut}
      />
    );
  }

  // v7.4: short mini-games with taught words only
  if (activeMiniGameId) {
    return (
      <main className="min-h-dvh bg-[#f9fafb] px-4 pt-4 pb-24">
        <MiniGameRunner
          key={activeChild.id + "-" + activeMiniGameId}
          gameId={activeMiniGameId}
          progress={kidProgress}
          young={activeChild.track === "young"}
          onExit={() => setActiveMiniGameId(null)}
          onStartLesson={() => {
            setActiveMiniGameId(null);
            setActiveLessonId(nextRecommendedLesson(kidProgress).id);
          }}
          onComplete={(stars) =>
            updateActiveProgress((p) => recordQuest(recordDailyLearning(recordMiniGame(p, activeMiniGameId, stars)), "play"))
          }
          onMiss={handleRecapMiss}
        />
        {stickerCelebration}
        {milestoneCelebration}
        {milestoneViewer}
        {featherCelebration}
        {certificateCelebration}
        {storyBeatCelebration}
        {certificatesModal}
      </main>
    );
  }

  // ACTIVE ARCADE GAME RUNNER
  if (activeArcadeGameId) {
    return (
      <main className="min-h-dvh bg-[#f9fafb] px-4 pt-4 pb-10">
        <ArcadeGameRunner
          key={activeArcadeGameId}
          gameId={activeArcadeGameId}
          kidId={activeChild.track}
          progress={kidProgress}
          poolId={arcadePoolId}
          onExit={() => setActiveArcadeGameId(null)}
          onStartLesson={() => {
            setActiveArcadeGameId(null);
            setActiveLessonId(nextRecommendedLesson(kidProgress).id);
          }}
          onComplete={(score, stars) => handleCompleteArcadeGame(activeArcadeGameId, score, stars)}
        />
      {stickerCelebration}
      {milestoneCelebration}
      {milestoneViewer}
      {featherCelebration}
      {certificateCelebration}
      {storyBeatCelebration}
      {certificatesModal}
      </main>
    );
  }

  // ACTIVE FESTIVAL RUNNER (#17)
  if (activeFestivalId && FESTIVAL_BY_ID[activeFestivalId]) {
    const festival = FESTIVAL_BY_ID[activeFestivalId];
    const equipped = getEquippedShop(kidProgress);
    return (
      <main className="min-h-dvh bg-[#f9fafb]">
        <FestivalRunner
          key={festival.id}
          festival={festival}
          featherStyle={equipped.feather}
          onExit={() => setActiveFestivalId(null)}
          onComplete={() => handleCompleteFestival(festival.id, festival.rewardGems)}
        />
      {stickerCelebration}
      {milestoneCelebration}
      {milestoneViewer}
      {featherCelebration}
      {certificateCelebration}
      {storyBeatCelebration}
      {certificatesModal}
      </main>
    );
  }

  // ACTIVE STORY RUNNER
  if (showNameJigsaw && activeChild) {
    return (
      <NameJigsaw
        child={activeChild}
        onSaveGujaratiName={(guName) => {
          setState((prev) => updateChildProfile(prev, activeChild.id, { gujaratiName: guName }));
        }}
        onClose={() => setShowNameJigsaw(false)}
      />
    );
  }

  if (activeStoryId && STORY_BY_ID[activeStoryId]) {
    const story = STORY_BY_ID[activeStoryId];
    return (
      <main className="min-h-dvh bg-[#f9fafb] px-4 pt-4 pb-10">
        <StoryRunner
          key={story.id}
          story={story}
          kidId={activeChild.track}
          featherStyle={getEquippedShop(kidProgress).feather}
          progress={kidProgress}
          onExit={() => setActiveStoryId(null)}
          onComplete={() => handleCompleteStory(story.id)}
        />
      {stickerCelebration}
      {milestoneCelebration}
      {milestoneViewer}
      {featherCelebration}
      {certificateCelebration}
      {storyBeatCelebration}
      {certificatesModal}
      </main>
    );
  }

  // ACTIVE UNIT GAME RUNNER
  if (activeGameLevelId !== null && UNIT_GAME_BY_LEVEL[activeGameLevelId]) {
    const game = UNIT_GAME_BY_LEVEL[activeGameLevelId];
    return (
      <main className="min-h-dvh bg-[#f9fafb] px-4 pt-4 pb-10">
        <UnitGameRunner
          key={game.id}
          game={game}
          kidId={activeChild.track}
          progress={kidProgress}
          onExit={() => setActiveGameLevelId(null)}
          onComplete={() => handleCompleteUnitGame(game.levelId)}
        />
      {stickerCelebration}
      {milestoneCelebration}
      {milestoneViewer}
      {featherCelebration}
      {certificateCelebration}
      {storyBeatCelebration}
      {certificatesModal}
      </main>
    );
  }

  // ACTIVE LESSON RUNNER
  if (activeLessonId && LESSON_BY_ID[activeLessonId]) {
    const lesson = LESSON_BY_ID[activeLessonId];
    return (
      <main className="min-h-dvh bg-[#f9fafb] px-4 pt-4 pb-10">
        <LessonRunner
          key={lesson.id}
          lesson={lesson}
          kidId={activeChild.track}
          progress={kidProgress}
          onExit={() => setActiveLessonId(null)}
          onComplete={(stars) => handleCompleteLesson(lesson.id, stars)}
          onNextLesson={(nextId) => setActiveLessonId(nextId)}
          onSpacedHit={handleSpacedHit}
          onRecapMiss={handleRecapMiss}
        />
      {stickerCelebration}
      {milestoneCelebration}
      {milestoneViewer}
      {featherCelebration}
      {certificateCelebration}
      {storyBeatCelebration}
      {certificatesModal}
      </main>
    );
  }

  // ACTIVE CONTINUOUS LETTER PRACTICE SESSION
  if (letterSessionStartIdx !== null) {
    return (
      <main className="min-h-dvh bg-[#f9fafb] px-4 pt-4 pb-10">
        <LetterPracticeRunner
          startIndex={letterSessionStartIdx}
          practicedLetters={kidProgress.practicedLetters ?? {}}
          onPracticeLetter={handlePracticeLetter}
          onExit={() => setLetterSessionStartIdx(null)}
        />
      {stickerCelebration}
      {milestoneCelebration}
      {milestoneViewer}
      {featherCelebration}
      {certificateCelebration}
      {storyBeatCelebration}
      {certificatesModal}
      </main>
    );
  }

  const dueCount = getDueReviewIds(kidProgress).length;
  const recommended = nextRecommendedLesson(kidProgress);
  const nextLetterIdx = getNextRecommendedLetterIndex(kidProgress);
  const nextLetter = LETTERS[nextLetterIdx];
  const practicedLettersCount = Object.values(kidProgress.practicedLetters ?? {}).filter((c) => c > 0).length;
  const storiesDoneCount = Object.keys(kidProgress.completedStories ?? {}).length;
  const availableGems = getAvailableGems(kidProgress);
  const equippedShop = getEquippedShop(kidProgress);
  const equippedFlower = getShopItem(equippedShop.flower, "flower");
  const streakStatus = getStreakStatus(kidProgress);
  const dailyMission = getDailyMission();
  const missionDoneToday = isMissionCompletedToday(kidProgress);

  return (
    <div className="min-h-dvh bg-[#f9fafb] pb-28">
      {/* Duolingo Sticky Top Status Bar */}
      <header className="sticky top-0 z-20 border-b-2 border-[#e5e7eb] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-2 px-4 py-2.5">
          <button
            type="button"
            data-testid="child-switcher-pill"
            onClick={() => setShowAccountSheet(true)}
            aria-label="Switch child or account sync"
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#e5e7eb] border-b-4 bg-white px-3 py-1.5 text-sm font-bold text-ink active:translate-y-0.5 active:border-b-2 touch-manipulation"
          >
            <span>{activeChild.avatar}</span>
            <span className="max-w-[96px] truncate">{activeChild.name}</span>
            <span title={`Garden flower: ${equippedFlower.name}`} aria-label={equippedFlower.name}>{equippedFlower.emoji}</span>
            {state.account && <Cloud className="h-3.5 w-3.5 text-[#58cc02]" />}
            <Users className="h-3.5 w-3.5 text-soft" />
          </button>

          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1 rounded-xl bg-[#fff4e5] px-2.5 py-1 text-xs font-bold text-[#ff9600]"
              title={streakStatus.label}
              data-testid="topbar-streak"
            >
              <Flame className="h-4 w-4 fill-current" />
              {kidProgress.streakDays}
            </span>
            <button
              type="button"
              onClick={() => setShowGemShop(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#bae6fd] bg-[#eef9ff] px-2.5 py-1 text-xs font-extrabold text-[#1488c4] active:scale-95 touch-manipulation"
              title="Open Morli Gem Shop"
              data-testid="topbar-xp"
            >
              <Gem className="h-4 w-4 fill-current text-[#1cb0f6]" />
              {availableGems}
            </button>
            <button
              type="button"
              data-testid="open-parents-btn"
              onClick={openParentGate}
              aria-label="Parents info and settings"
              className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#e5e7eb] bg-white text-soft hover:text-ink active:scale-95 touch-manipulation"
            >
              <Settings2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 pt-4">
        {/* LEARN TAB: WINDING DUOLINGO PATH WITH STORIES & UNIT GAMES */}
        {tab === "learn" && (
          <div className="flex flex-col gap-5 pb-6" data-testid="duolingo-path">
              {/* v7.1: One big obvious Continue button to the next lesson */}
              <button
                type="button"
                data-testid="home-continue-btn"
                onClick={() => setActiveLessonId(recommended.id)}
                className="flex min-h-[64px] w-full items-center justify-between gap-3 rounded-3xl border-2 border-b-[5px] border-[#46a302] bg-[#58cc02] px-5 py-3.5 text-left text-white shadow-sm transition active:translate-y-0.5 active:border-b-2 touch-manipulation"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl">
                    {recommended.icon}
                  </span>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">
                      Continue Learning
                    </div>
                    <div className="text-base font-extrabold leading-tight">
                      {recommended.code} · {recommended.title}
                    </div>
                  </div>
                </div>
                <Play className="h-6 w-6 shrink-0 fill-white" />
              </button>

              {/* v7.3: Morli greets the child by time of day and reacts kindly to the streak */}
              <CompanionGreeting progress={kidProgress} childName={activeChild.name} />

              <GameOfDayCard progress={kidProgress} onStart={setActiveMiniGameId} compact />

              {/* v7.2: Direct Home card to Free Tracing Practice */}
              <button
                type="button"
                data-testid="home-trace-btn"
                onClick={() => {
                  setTab("letters");
                  setLetterSessionStartIdx(null);
                }}
                className="flex min-h-[58px] w-full items-center justify-between gap-3 rounded-3xl border-2 border-b-[4px] border-[#84d8ff] bg-[#eef9ff] px-5 py-3 text-left text-[#0c6998] shadow-sm transition active:translate-y-0.5 active:border-b-2 touch-manipulation"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-[#1488c4] shadow-xs">
                    <PenTool className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1488c4]">
                      Free Practice
                    </div>
                    <div className="text-sm font-extrabold leading-tight text-ink">
                      Tracing Practice · Letters, Marks, Numbers &amp; Words
                    </div>
                  </div>
                </div>
                <span className="gu shrink-0 rounded-xl bg-white px-2.5 py-1 text-base font-bold text-[#1488c4]">
                  ક ૧
                </span>
              </button>


            {/* Forgiving Streak Reassurance Pill (#18) + Gem Shop Shortcut (#15) */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#ffe2c2] bg-[#fffaf2] px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#9a4d00]" data-testid="forgiving-streak-badge">
                <span>🛡️</span>
                <span>{streakStatus.label}</span>
              </div>
              <button
                type="button"
                data-testid="learn-open-shop-btn"
                onClick={() => setShowGemShop(true)}
                className="inline-flex items-center gap-1 rounded-full bg-[#eef9ff] px-3 py-1 text-xs font-extrabold text-[#1488c4] touch-manipulation"
              >
                <Gem className="h-3.5 w-3.5 fill-current text-[#1cb0f6]" />
                Gem Shop
              </button>
            </div>

            {/* v6.5 Daily sticker goal + album */}
            <DailyStickerCard
              progress={kidProgress}
              streakDays={kidProgress.streakDays}
              onOpenAlbum={() => setShowStickerAlbum(true)}
              onStart={() => {
                if (recommended) setActiveLessonId(recommended.id);
              }}
            />

            {/* v6.8 Three small quests a day fill Morli's feather fan */}
            <DailyQuestsCard
              progress={kidProgress}
              onGo={(kind) => {
                if (kind === "learn") setActiveLessonId(recommended.id);
                else if (kind === "trace") setLetterSessionStartIdx(nextLetterIdx);
                else setTab("games");
                window.scrollTo(0, 0);
              }}
            />

            {/* v6.9 compact row: certificates and family mission, so the lesson path starts higher */}
            <div className="grid grid-cols-2 gap-2" data-testid="home-compact-row">
              <button
                type="button"
                data-testid="open-my-certificates"
                onClick={() => {
                  setCertificateInitialId(null);
                  setShowCertificates(true);
                }}
                className="flex items-center gap-2 rounded-2xl border-2 border-[#f1e2bd] bg-white px-3 py-2 text-left shadow-[0_3px_0_#f1e2bd] active:translate-y-0.5 touch-manipulation"
              >
                <span className="text-xl" aria-hidden>🏅</span>
                <span className="min-w-0">
                  <span className="block text-xs font-extrabold leading-tight text-ink">My Certificates</span>
                  <span className="block text-[11px] font-bold text-soft">
                    {getEarnedCertificates(kidProgress).length} earned · પ્રમાણપત્ર
                  </span>
                </span>
              </button>
              <button
                type="button"
                data-testid="family-mission-toggle"
                aria-expanded={missionOpen}
                onClick={() => setMissionOpen((v) => !v)}
                className="flex items-center gap-2 rounded-2xl border-2 border-[#b8f28b] bg-white px-3 py-2 text-left shadow-[0_3px_0_#d9f5c3] active:translate-y-0.5 touch-manipulation"
              >
                <span className="text-xl" aria-hidden>{dailyMission.mission.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-extrabold leading-tight text-ink">Family Mission</span>
                  <span className="block truncate text-[11px] font-bold text-soft">
                    {missionDoneToday ? "Done today! ✓" : `${dailyMission.mission.title} · +${dailyMission.mission.rewardGems} 💎`}
                  </span>
                </span>
                <span className="text-soft" aria-hidden>{missionOpen ? "▴" : "▾"}</span>
              </button>
            </div>

            {/* v7.5: parent weekly recap */}
            <WeeklyRecapHomeCard onOpen={() => setRecapView({ unlocked: false })} />

            {/* Today's Family Mission Card (#16) */}
            {missionOpen && (
            <div
              data-testid="daily-family-mission"
              className="rounded-3xl border-2 border-[#b8f28b] bg-gradient-to-br from-[#f6ffed] to-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#e8f8dc] text-2xl">
                    {dailyMission.mission.emoji}
                  </span>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#46a302]">
                      Today&apos;s Family Mission
                    </div>
                    <div className="text-sm font-extrabold text-ink">{dailyMission.mission.title}</div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#eef9ff] px-2.5 py-1 text-xs font-extrabold text-[#1488c4]">
                  +{dailyMission.mission.rewardGems} 💎
                </span>
              </div>

              <p className="mt-2.5 text-xs font-medium leading-relaxed text-ink">
                {dailyMission.mission.prompt}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => void say(dailyMission.mission.gu)}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-[#bae6fd] bg-[#eef9ff] px-3 py-1.5 text-xs font-extrabold text-[#1488c4] active:scale-95 touch-manipulation"
                >
                  <span className="gu text-base">{dailyMission.mission.gu}</span>
                  <span className="font-semibold text-soft">({dailyMission.mission.latin})</span>
                </button>

                {missionDoneToday ? (
                  <span
                    data-testid="mission-done-badge"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#e8f8dc] px-3 py-1.5 text-xs font-extrabold text-[#46a302]"
                  >
                    <Check className="h-4 w-4" />
                    Mission Complete!
                  </span>
                ) : !missionConfirmOpen ? (
                  <button
                    type="button"
                    data-testid="mission-confirm-open-btn"
                    onClick={() => setMissionConfirmOpen(true)}
                    className="rounded-xl border-2 border-[#46a302] border-b-4 bg-[#58cc02] px-3.5 py-1.5 text-xs font-extrabold text-white active:translate-y-0.5 active:border-b-2 touch-manipulation"
                  >
                    Grown-Up Confirm (+{dailyMission.mission.rewardGems} Gems)
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="mission-confirm-yes-btn"
                      onClick={() => handleConfirmDailyMission(dailyMission.mission.id, dailyMission.mission.rewardGems)}
                      className="rounded-xl bg-[#58cc02] px-3 py-1.5 text-xs font-extrabold text-white touch-manipulation"
                    >
                      Yes, We Did It!
                    </button>
                    <button
                      type="button"
                      onClick={() => setMissionConfirmOpen(false)}
                      className="rounded-xl border border-[#e5e7eb] bg-white px-2.5 py-1.5 text-xs font-bold text-soft touch-manipulation"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
            )}



            {/* Featured Upcoming Festival Banner (#17 — Uttarayan Jan 14) */}
            <button
              type="button"
              data-testid="learn-festival-banner"
              onClick={() => setActiveFestivalId("uttarayan")}
              className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#7dd3fc] border-b-4 bg-gradient-to-r from-[#e0f2fe] via-[#f0f9ff] to-[#fffbeb] px-4 py-3 text-left transition active:translate-y-0.5 active:border-b-2 touch-manipulation"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                  🪁
                </span>
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284c7]">
                    Featured Festival · January 14
                  </div>
                  <div className="text-sm font-extrabold text-ink">
                    Uttarayan (<span className="gu">ઉત્તરાયણ</span>) Kite Event
                  </div>
                  <div className="text-xs font-medium text-soft">
                    Learn kite words &amp; play for +20 Gems!
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#0284c7]" />
            </button>
            {dueCount > 0 && (
              <button
                type="button"
                onClick={() => setTab("review")}
                className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#ffd699] bg-[#fff8eb] px-4 py-3 text-left transition active:scale-[0.99] touch-manipulation"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-5 w-5 text-[#ff9600]" />
                  <div>
                    <div className="text-sm font-extrabold text-ink">Daily Review Ready</div>
                    <div className="text-xs font-medium text-soft">
                      {dueCount} learned Gujarati {dueCount === 1 ? "item" : "items"} due for quick review
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#d97d00]" />
              </button>
            )}
              {/* v7.0: My Name Jigsaw quick-launch card */}
              <button
                type="button"
                data-testid="open-name-jigsaw-btn"
                onClick={() => setShowNameJigsaw(true)}
                className="flex w-full items-center justify-between gap-3 rounded-3xl border-2 border-[#ffd699] bg-gradient-to-r from-[#fff8eb] to-[#fff0f5] px-4 py-3.5 text-left shadow-[0_4px_0_#ffd699] transition active:translate-y-0.5 touch-manipulation"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ff9600] text-white shadow-[0_3px_0_#d97d00]">
                    <Puzzle className="h-6 w-6" />
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-ink">Spell {activeChild.name}&apos;s Name Jigsaw</div>
                    <div className="text-xs font-bold text-soft">Snap Gujarati pieces together &amp; hear each sound!</div>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#d97d00]" />
              </button>

            {LEVELS.map((level, unitIdx) => {
              const theme = UNIT_THEMES[unitIdx % UNIT_THEMES.length];
              const { done, total } = levelCompletion(kidProgress, level.id);
              const mastered = Boolean(kidProgress.masteredLevels[level.id]);
              const unitStory = STORY_BY_LEVEL[level.id];
              const unitGame = UNIT_GAME_BY_LEVEL[level.id];
              const storyDone = unitStory ? Boolean(kidProgress.completedStories?.[unitStory.id]) : false;
              const gameDone = Boolean(kidProgress.completedUnitGames?.[level.id]);

              // Insert Story node right before the final Level Check lesson
              const regularLessons = level.lessons.slice(0, -1);
              const checkLesson = level.lessons[level.lessons.length - 1];

              return (
                <section key={level.id} className="flex flex-col gap-5">
                  {/* Full-width Vibrant Unit Banner */}
                  <div
                    className="flex items-center justify-between gap-3 rounded-2xl border-b-4 px-4 py-4 text-white shadow-sm"
                    style={{
                      backgroundColor: theme.bg,
                      borderBottomColor: theme.shadow,
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                        Unit {unitIdx + 1} · {done}/{total} done
                      </div>
                      <h2 className="text-lg font-bold leading-snug">{level.title}</h2>
                      <p className="text-xs font-medium text-white/90">{level.subtitle}</p>
                    </div>
                    <div className="shrink-0 whitespace-nowrap rounded-xl bg-white/20 px-3 py-1.5 text-xs font-bold">
                      {gameDone || mastered ? "🏆 Done" : level.badge}
                    </div>
                  </div>

                  {/* Winding Vertical Circular 3D Nodes */}
                  <div className="relative flex flex-col items-center gap-7 pt-9 pb-2">
                    {regularLessons.map((lesson, lIdx) => {
                      const completed = Boolean(kidProgress.completedLessons[lesson.id]);
                      const isNext = recommended.id === lesson.id;
                      const offsetX = PATH_OFFSETS[lIdx % PATH_OFFSETS.length];

                      const nodeBg = completed
                        ? "#ffc800"
                        : isNext
                          ? theme.bg
                          : theme.softBg;
                      const nodeBorder = completed
                        ? "#d99b00"
                        : theme.shadow;

                      return (
                        <div
                          key={lesson.id}
                          className="relative flex flex-col items-center"
                          style={{ transform: "translateX(" + offsetX + "px)" }}
                        >
                          {isNext && (
                            <div
                              className="start-bubble pointer-events-none absolute -top-11 z-10 whitespace-nowrap rounded-xl border-2 border-[#e5e7eb] bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-sm"
                              style={{ color: theme.shadow }}
                            >
                              START
                              <span
                                className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#e5e7eb] bg-white"
                                aria-hidden="true"
                              />
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => setActiveLessonId(lesson.id)}
                            data-testid={isNext ? "path-start-node" : "path-node-" + lesson.id}
                            aria-label={"Lesson " + lesson.code + ": " + lesson.title}
                            className={cn(
                              "relative flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 border-b-[6px] text-2xl transition active:translate-y-1 active:border-b-2 touch-manipulation",
                              isNext && "ring-4 ring-offset-2"
                            )}
                            style={{
                              backgroundColor: nodeBg,
                              borderColor: completed ? "#e5a800" : theme.bg,
                              borderBottomColor: nodeBorder,
                              ...(isNext ? { ["--tw-ring-color" as string]: theme.ring } : {}),
                            }}
                          >
                            {completed ? (
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/30 text-white">
                                <Check className="h-6 w-6 stroke-[3]" />
                              </span>
                            ) : (
                              <span>{lesson.icon}</span>
                            )}
                          </button>

                          <div className="mt-1.5 max-w-[136px] text-center">
                            <div className="truncate text-xs font-bold text-ink">
                              {lesson.code} {lesson.title}
                            </div>
                          </div>

                          {lIdx === 2 && unitIdx === 0 && (
                            <div
                              className="pointer-events-none absolute top-0 -right-28 hidden sm:block"
                              aria-hidden="true"
                            >
                              <Mascot mood="cheer" className="h-24 w-24" />
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {/* DEDICATED STORY NODE (Book Icon) */}
                    {unitStory && (
                      <div
                        className="relative flex flex-col items-center"
                        style={{ transform: "translateX(" + PATH_OFFSETS[regularLessons.length % PATH_OFFSETS.length] + "px)" }}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveStoryId(unitStory.id)}
                          data-testid={"path-story-u" + (unitIdx + 1)}
                          aria-label={"Story: " + unitStory.title}
                          className="relative flex h-[76px] w-[76px] items-center justify-center rounded-full border-b-[6px] text-white transition active:translate-y-1 active:border-b-2 touch-manipulation"
                          style={{
                            backgroundColor: storyDone ? "#ffc800" : "#ce82ff",
                            borderBottomColor: storyDone ? "#d99b00" : "#9b51e0",
                          }}
                        >
                          {storyDone ? (
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/30 text-white">
                              <Check className="h-6 w-6 stroke-[3]" />
                            </span>
                          ) : (
                            <BookHeart className="h-8 w-8" />
                          )}
                        </button>
                        <div className="mt-1.5 max-w-[152px] text-center">
                          <div className="truncate text-xs font-bold text-[#9b51e0]">
                            📖 Story: {unitStory.title}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* LEVEL CHECK NODE */}
                    {checkLesson && (
                      <div
                        className="relative flex flex-col items-center"
                        style={{ transform: "translateX(" + PATH_OFFSETS[(regularLessons.length + 1) % PATH_OFFSETS.length] + "px)" }}
                      >
                        {recommended.id === checkLesson.id && (
                          <div
                            className="start-bubble pointer-events-none absolute -top-11 z-10 whitespace-nowrap rounded-xl border-2 border-[#e5e7eb] bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-sm"
                            style={{ color: theme.shadow }}
                          >
                            START
                            <span
                              className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#e5e7eb] bg-white"
                              aria-hidden="true"
                            />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveLessonId(checkLesson.id)}
                          data-testid={
                            recommended.id === checkLesson.id
                              ? "path-start-node"
                              : "path-node-" + checkLesson.id
                          }
                          aria-label={"Lesson " + checkLesson.code + ": " + checkLesson.title}
                          className="relative flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 border-b-[6px] text-2xl transition active:translate-y-1 active:border-b-2 touch-manipulation"
                          style={{
                            backgroundColor: kidProgress.completedLessons[checkLesson.id]
                              ? "#ffc800"
                              : recommended.id === checkLesson.id
                                ? theme.bg
                                : theme.softBg,
                            borderColor: kidProgress.completedLessons[checkLesson.id] ? "#e5a800" : theme.bg,
                            borderBottomColor: kidProgress.completedLessons[checkLesson.id]
                              ? "#d99b00"
                              : theme.shadow,
                          }}
                        >
                          {kidProgress.completedLessons[checkLesson.id] ? (
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/30 text-white">
                              <Check className="h-6 w-6 stroke-[3]" />
                            </span>
                          ) : (
                            <Trophy
                              className="h-7 w-7"
                              style={{
                                color: recommended.id === checkLesson.id ? "#ffffff" : theme.shadow,
                              }}
                            />
                          )}
                        </button>
                        <div className="mt-1.5 max-w-[160px] text-center">
                          <div className="truncate text-xs font-bold text-ink">
                            {checkLesson.code} {checkLesson.title}
                          </div>
                          <button
                            type="button"
                            data-testid={"practice-again-" + level.id}
                            onClick={() => setActiveLessonId(regularLessons[0]?.id ?? checkLesson.id)}
                            className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#e5e7eb] bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-soft hover:text-ink"
                          >
                            <RefreshCw className="h-2.5 w-2.5" /> Practice again
                          </button>
                        </div>
                      </div>
                    )}

                    {/* SHINY END-OF-UNIT GAME NODE (Gamepad / Trophy) */}
                    {unitGame && (
                      <div className="relative flex flex-col items-center">
                        <button
                          type="button"
                          onClick={() => setActiveGameLevelId(unitGame.levelId)}
                          data-testid={"path-game-u" + (unitIdx + 1)}
                          aria-label={"Unit Game: " + unitGame.title}
                          className="relative flex h-[80px] w-[80px] items-center justify-center rounded-3xl border-b-[6px] text-white shadow-md transition active:translate-y-1 active:border-b-2 touch-manipulation"
                          style={{
                            backgroundColor: gameDone ? "#ffc800" : "#ff9600",
                            borderBottomColor: gameDone ? "#d99b00" : "#d97d00",
                          }}
                        >
                          {gameDone ? (
                            <Trophy className="h-9 w-9 text-white" />
                          ) : (
                            <Gamepad2 className="h-9 w-9 text-white" />
                          )}
                          <span className="absolute -top-2 -right-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#d97d00] shadow-sm">
                            {gameDone ? "★ WON" : "GAME"}
                          </span>
                        </button>
                        <div className="mt-1.5 max-w-[168px] text-center">
                          <div className="truncate text-xs font-bold text-[#d97d00]">
                            {unitGame.icon} {unitGame.title}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* STORIES TAB: ALL 6 INTERACTIVE TAP-THE-WORD GUJARATI STORIES */}
        {tab === "stories" && (
          <div className="flex flex-col gap-4" data-testid="stories-tab-view">
            <StoryShelf progress={kidProgress} />
            <div className="card flex items-center gap-3.5 p-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f3e8ff] text-3xl">
                📖
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#9b51e0]">
                  Interactive Read-Along · {storiesDoneCount}/{STORIES.length} read
                </div>
                <h2 className="text-lg font-bold text-ink">Gujarati Stories</h2>
                <p className="text-xs font-medium text-soft">
                  Tap a word to hear it and see its meaning!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5">
              {STORIES.map((story, idx) => {
                const doneCount = kidProgress.completedStories?.[story.id] ?? 0;
                const theme = UNIT_THEMES[idx % UNIT_THEMES.length];
                return (
                  <button
                    key={story.id}
                    type="button"
                    data-testid={"story-card-" + story.id}
                    onClick={() => setActiveStoryId(story.id)}
                    className="duo-choice flex items-center gap-4 p-4 text-left touch-manipulation"
                  >
                    <div
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl"
                      style={{ backgroundColor: theme.softBg }}
                    >
                      {story.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                          style={{ backgroundColor: theme.bg }}
                        >
                          {story.badge}
                        </span>
                        {doneCount > 0 && (
                          <span className="rounded-full bg-[#e8f8dc] px-2 py-0.5 text-[11px] font-bold text-[#46a302]">
                            ✓ Read {doneCount}x
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-base font-bold text-ink">{story.title}</div>
                      <div className="gu text-sm font-bold text-[#9b51e0]">{story.titleGu}</div>
                      <div className="text-xs text-soft">{story.subtitle}</div>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-soft" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TRACE TAB (v7.2 Free Tracing Practice: Vowels, Consonants, Vowel Marks, Numbers, Words) */}
        {tab === "letters" && (
          <div data-testid="letters-tab-view">
            <TracingPracticeView
              highestTaughtLevel={Math.max(
                0,
                ...LEVELS.filter((lv) => levelCompletion(kidProgress, lv.id).done > 0).map((lv) => lv.id)
              )}
              tracedPractice={kidProgress.tracedPractice ?? {}}
              onCompleteTrace={handleCompleteTracePractice}
              onOpenLetterSounds={() => setLetterSessionStartIdx(nextLetterIdx)}
            />
          </div>
        )}

        {/* WORDS TAB (v7.0 Word Bank + Tap to Hear + Hint Fade Drill) */}
        {tab === "words" && (
          <WordBankView
            maxUnlockedLevel={Math.max(
              1,
              ...LEVELS.filter((lv) => levelCompletion(kidProgress, lv.id).done > 0).map((lv) => lv.id)
            )}
          />
        )}

        {/* GAMES TAB */}
        {tab === "games" && (
          <GamesHub
            childName={activeChild.name}
            childAvatar={activeChild.avatar}
            progress={kidProgress}
            poolId={arcadePoolId}
            onSelectPool={setArcadePoolId}
            onStartGame={(id) => setActiveArcadeGameId(id)}
            onStartFestival={(id) => setActiveFestivalId(id)}
            onStartMiniGame={setActiveMiniGameId}
            onOpenShop={() => setShowGemShop(true)}
          />
        )}

        {tab === "review" && (
          <ReviewRunner
            kidId={activeChild.track}
            progress={kidProgress}
            onSpacedHit={handleSpacedHit}
          />
        )}
        {/* v6.7: links to For parents, Privacy, and Terms */}
        <div style={{ paddingBottom: "calc(110px + var(--host-badge-h, 0px))" }}>
          <SiteFooter compact />
        </div>
      </main>

      {/* Switch Child & Cloud Sync Sheet */}
      {showAccountSheet && (
        <ChildAccountSheet
          childrenProfiles={state.children}
          activeChildId={activeChild.id}
          account={state.account}
          syncStatus={syncStatus}
          greeting={activeGreeting}
          onGreetingChange={handleGreetingChange}
          onClose={() => setShowAccountSheet(false)}
          onSelectChild={selectChild}
          onAddChild={handleCreateChild}
          onEditChild={handleEditChild}
          onAuthSuccess={handleAuthSuccess}
          onSignOut={handleSignOut}
        />
      )}

      {/* Grown-Up Math Gate (#5) */}
      {parentChallenge && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
          onClick={() => setParentChallenge(null)}
          data-testid="parent-gate-modal"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (verifyParentAnswer(parentChallenge, parentGateInput)) {
                setParentChallenge(null);
                setShowParents(true);
              } else {
                setParentGateError(true);
              }
            }}
            className="card story-in flex w-full max-w-sm flex-col gap-4 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef9ff] text-[#1488c4]">
                  <Lock className="h-4 w-4" />
                </span>
                <h2 className="text-lg font-extrabold text-ink">Grown-Up Check</h2>
              </div>
              <button
                type="button"
                onClick={() => setParentChallenge(null)}
                aria-label="Close grown-up check"
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs font-medium text-soft">
              Quick math check so kids don&apos;t accidentally change settings or erase progress:
            </p>
            <div
              data-testid="parent-gate-question"
              className="rounded-2xl border-2 border-[#d8f1ff] bg-[#f5fbff] py-3 text-center text-2xl font-extrabold text-ink"
            >
              {parentChallenge.prompt}
            </div>
            <input
              type="number"
              inputMode="numeric"
              data-testid="parent-gate-input"
              value={parentGateInput}
              onChange={(e) => {
                setParentGateInput(e.target.value);
                setParentGateError(false);
              }}
              placeholder="Enter answer"
              autoFocus
              className="w-full rounded-2xl border-2 border-[#e5e7eb] bg-white px-4 py-3 text-center text-lg font-extrabold text-ink outline-none focus:border-[#1cb0f6]"
            />
            {parentGateError && (
              <div className="rounded-xl border-2 border-[#ffc1c1] bg-[#ffdfe0] px-3 py-2 text-center text-xs font-bold text-[#c92a2a]">
                Not quite. Try again!
              </div>
            )}
            <Button type="submit" size="lg" data-testid="parent-gate-submit" className="w-full">
              Open Parent Guide
            </Button>
          </form>
        </div>
      )}

      {recapView && (
        <ParentWeeklyRecap
          childrenProfiles={state.children}
          initialChildId={activeChild.id}
          unlocked={recapView.unlocked}
          onClose={() => setRecapView(null)}
        />
      )}

      {/* Parents Info Modal (v6.0, Protected) */}
      {showParents && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
          onClick={() => setShowParents(false)}
          data-testid="parent-panel-modal"
        >
          <div
            className="card story-in flex max-h-[88dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-ink">Morli v6.7 · Parent Guide</h2>
              <button
                type="button"
                onClick={() => setShowParents(false)}
                aria-label="Close parents panel"
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-soft">
              6-unit letters-first Gujarati course ({ALL_LESSONS.length} lessons, authentic stroke-order tracing, 6 tap-the-word stories, and 6 unit games) with natural Gujarati voices.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {state.children.map((c) => {
                const p = c.progress;
                const completed = Object.keys(p.completedLessons).length;
                const lettersDone = Object.values(p.practicedLetters ?? {}).filter((n) => n > 0).length;
                const sDone = Object.keys(p.completedStories ?? {}).length;
                const gDone = Object.keys(p.completedUnitGames ?? {}).length;
                return (
                  <div key={c.id} className="rounded-2xl border-2 border-[#e5e7eb] bg-[#f9fafb] p-3">
                    <div className="truncate text-base font-bold text-ink">
                      {c.avatar} {c.name}
                    </div>
                    <div className="mt-1 text-xs text-soft">
                      {completed}/{ALL_LESSONS.length} lessons · {lettersDone}/{LETTERS.length} letters
                    </div>
                    <div className="text-xs text-soft">
                      {sDone}/{STORIES.length} stories · {gDone}/6 games
                    </div>
                    <div className="text-xs font-bold text-[#1488c4]">💎 {p.xp} XP · 🔥 {p.streakDays}d</div>
                  </div>
                );
              })}
            </div>

            {/* v7.5 Parent weekly recap */}
            <button
              type="button"
              data-testid="parent-open-weekly-recap"
              onClick={() => {
                setShowParents(false);
                setRecapView({ unlocked: true });
              }}
              className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#b9e4da] bg-[#f1fbf7] p-3.5 text-left touch-manipulation"
            >
              <span className="min-w-0">
                <span className="block text-base font-extrabold text-ink">Weekly recap</span>
                <span className="block text-xs text-soft">Lessons, letters, words, practice days, stickers, and words to practice</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#0f766e]" aria-hidden />
            </button>

            {/* v6.6 Share with a friend (grown-ups) */}
            <ShareMorliCard />

            {/* Family Greeting Preference (#24) */}
            <GreetingPicker value={activeGreeting} onChange={handleGreetingChange} />

            <div className="rounded-2xl bg-[#eef9ff] p-3.5 text-xs leading-relaxed text-[#1488c4]">
              <strong>Adaptive Tracks:</strong> Ages 4-7 (Picture &amp; Trace) always see phonetic hints. Ages 8+ (Reader &amp; Builder) gradually fade hints as units are mastered.
            </div>

            {/* Parent Recovery Code (#4) */}
            {state.account && (
              <div className="rounded-2xl border-2 border-[#ffe2c2] bg-[#fff8eb] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#c86d00]">
                    <KeyRound className="h-4 w-4 shrink-0" />
                    <span>Parent Recovery Code</span>
                  </div>
                  <button
                    type="button"
                    data-testid="rotate-recovery-btn"
                    disabled={rotatingCode}
                    onClick={() => void handleRotateRecovery()}
                    className="rounded-xl border border-[#ffd699] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#c86d00]"
                  >
                    {rotatingCode ? "Generating..." : "Generate New Code"}
                  </button>
                </div>
                {newRecoveryCode ? (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2">
                    <code className="text-sm font-extrabold text-ink">{newRecoveryCode}</code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(newRecoveryCode).catch(() => undefined);
                        setCopiedRecovery(true);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1488c4]"
                    >
                      {copiedRecovery ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedRecovery ? "Copied" : "Copy"}
                    </button>
                  </div>
                ) : (
                  <p className="mt-1 text-[11px] text-[#8a4f00]">
                    Generate a fresh recovery code anytime if you misplaced the one shown at sign-up.
                  </p>
                )}
              </div>
            )}

            {/* Safe Reset Progress (#5: requires typing child's exact name) */}
            {!resetConfirmOpen ? (
              <Button
                variant="paper"
                data-testid="open-reset-confirm-btn"
                onClick={() => {
                  setResetConfirmOpen(true);
                  setResetConfirmInput("");
                }}
              >
                <RefreshCw className="h-4 w-4" /> Reset {activeChild.name}&apos;s Progress
              </Button>
            ) : (
              <div
                data-testid="reset-confirm-box"
                className="flex flex-col gap-2.5 rounded-2xl border-2 border-[#ffc1c1] bg-[#fff5f5] p-3.5"
              >
                <div className="text-xs font-extrabold text-[#c92a2a]">
                  Type <span className="underline">{activeChild.name}</span> to reset all progress for {activeChild.name}:
                </div>
                <input
                  type="text"
                  data-testid="reset-confirm-input"
                  value={resetConfirmInput}
                  onChange={(e) => setResetConfirmInput(e.target.value)}
                  placeholder={activeChild.name}
                  className="w-full rounded-xl border-2 border-[#ffc1c1] bg-white px-3 py-2 text-sm font-bold text-ink outline-none focus:border-[#ff4b4b]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="paper"
                    size="md"
                    onClick={() => {
                      setResetConfirmOpen(false);
                      setResetConfirmInput("");
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="md"
                    data-testid="confirm-reset-btn"
                    disabled={!matchesChildNameForReset(activeChild.name, resetConfirmInput)}
                    onClick={() => {
                      updateActiveProgress(() => emptyKidProgress());
                      setResetConfirmOpen(false);
                      setResetConfirmInput("");
                      setShowParents(false);
                    }}
                    className="bg-[#ff4b4b] shadow-[0_3px_0_#d92d2d] hover:bg-[#ea3838]"
                  >
                    Confirm Reset
                  </Button>
                </div>
              </div>
            )}

            {/* Delete Account & All Data (#4) */}
            {!deleteConfirmOpen ? (
              <button
                type="button"
                data-testid="open-delete-account-btn"
                onClick={() => {
                  setDeleteConfirmOpen(true);
                  setDeleteConfirmInput("");
                  setDeleteError(null);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#ffd4d4] bg-[#fff5f5] py-2.5 text-xs font-extrabold text-[#c92a2a] transition hover:bg-[#ffebeb]"
              >
                <Trash2 className="h-4 w-4" />
                {state.account ? "Delete Account & All Data" : "Delete All Local Data"}
              </button>
            ) : (
              <div
                data-testid="delete-account-confirm-box"
                className="flex flex-col gap-2.5 rounded-2xl border-2 border-[#ff8787] bg-[#fff0f0] p-3.5"
              >
                <div className="text-xs font-extrabold text-[#c92a2a]">
                  {state.account
                    ? "This permanently deletes your cloud account and all child profiles from Morli. Type DELETE to confirm:"
                    : "This permanently clears all child profiles and progress saved on this device. Type DELETE to confirm:"}
                </div>
                <input
                  type="text"
                  data-testid="delete-account-input"
                  value={deleteConfirmInput}
                  onChange={(e) => setDeleteConfirmInput(e.target.value)}
                  placeholder="DELETE"
                  className="w-full rounded-xl border-2 border-[#ffc1c1] bg-white px-3 py-2 text-sm font-bold uppercase text-ink outline-none focus:border-[#ff4b4b]"
                />
                {deleteError && (
                  <div className="text-xs font-bold text-[#c92a2a]">{deleteError}</div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="paper"
                    size="md"
                    onClick={() => {
                      setDeleteConfirmOpen(false);
                      setDeleteConfirmInput("");
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="md"
                    data-testid="confirm-delete-account-btn"
                    disabled={deletingAccount || deleteConfirmInput.trim().toUpperCase() !== "DELETE"}
                    onClick={() => void handleDeleteAllData()}
                    className="bg-[#c92a2a] shadow-[0_3px_0_#9b1c1c] hover:bg-[#b02020]"
                  >
                    {deletingAccount ? "Deleting..." : "Permanently Delete"}
                  </Button>
                </div>
              </div>
            )}

            {/* v6.7: Privacy & data (download a copy, delete one profile) */}
            <div
              data-testid="parent-privacy-data"
              className="flex flex-col gap-2.5 rounded-2xl border-2 border-[#d9f7be] bg-[#f6ffed] p-3.5"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#2f6f02]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Privacy &amp; data</span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#2f6f02]">
                {state.account
                  ? `Signed in as ${state.account.email}. Profiles and progress are saved on this device and synced to your free cloud account.`
                  : "No account. Profiles and progress are saved only on this device."}{" "}
                Morli has no ads and never sells data.
              </p>
              {profileDeleteDone && (
                <div data-testid="profile-delete-done" className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#2f6f02]">
                  {profileDeleteDone}
                </div>
              )}
              <button
                type="button"
                data-testid="download-data-btn"
                onClick={handleDownloadData}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#b7e58f] bg-white py-2 text-xs font-extrabold text-[#2f6f02]"
              >
                <Download className="h-4 w-4" /> Download a copy of saved data
              </button>
              {state.children.map((c) =>
                profileDeleteId === c.id ? (
                  <div
                    key={c.id}
                    data-testid="profile-delete-confirm-box"
                    className="flex flex-col gap-2 rounded-2xl border-2 border-[#ff8787] bg-[#fff0f0] p-3"
                  >
                    <div className="text-xs font-extrabold text-[#c92a2a]">
                      {state.account
                        ? `This permanently deletes ${c.name}'s profile and progress from your cloud account and this device. Type ${c.name} to confirm:`
                        : `This permanently deletes ${c.name}'s profile and progress from this device. Type ${c.name} to confirm:`}
                    </div>
                    <input
                      type="text"
                      data-testid="profile-delete-input"
                      value={profileDeleteInput}
                      onChange={(e) => setProfileDeleteInput(e.target.value)}
                      placeholder={c.name}
                      className="w-full rounded-xl border-2 border-[#ffc1c1] bg-white px-3 py-2 text-sm font-bold text-ink outline-none focus:border-[#ff4b4b]"
                    />
                    {profileDeleteError && <div className="text-xs font-bold text-[#c92a2a]">{profileDeleteError}</div>}
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="paper"
                        size="md"
                        onClick={() => {
                          setProfileDeleteId(null);
                          setProfileDeleteInput("");
                          setProfileDeleteError(null);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="md"
                        data-testid="confirm-profile-delete-btn"
                        disabled={profileDeleteBusy || !matchesChildNameForReset(c.name, profileDeleteInput)}
                        onClick={() => void handleDeleteProfile(c.id)}
                        className="bg-[#c92a2a] shadow-[0_3px_0_#9b1c1c] hover:bg-[#b02020]"
                      >
                        {profileDeleteBusy ? "Deleting..." : "Delete profile"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    key={c.id}
                    type="button"
                    data-testid={`delete-profile-${c.id}`}
                    onClick={() => {
                      setProfileDeleteId(c.id);
                      setProfileDeleteInput("");
                      setProfileDeleteError(null);
                      setProfileDeleteDone(null);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#ffd4d4] bg-white py-2 text-xs font-extrabold text-[#c92a2a]"
                  >
                    <Trash2 className="h-4 w-4" />
                    {state.account ? `Delete ${c.name}'s profile from the cloud` : `Delete ${c.name}'s profile from this device`}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="mx-auto inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1488c4] hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Read Privacy Notice
            </button>
            <SiteFooter compact />
          </div>
        </div>
      )}

      {showPrivacyModal && <PrivacyNoticeModal onClose={() => setShowPrivacyModal(false)} />}

      {showStickerAlbum && (
        <StickerAlbumModal progress={kidProgress} onClose={() => setShowStickerAlbum(false)} />
      )}
      {certificatesModal}
      {!showStickerAlbum && stickerCelebration}
      {!showStickerAlbum && milestoneCelebration}
      {milestoneViewer}
      {!showStickerAlbum && !showCertificates && featherCelebration}
      {certificateCelebration}
      {storyBeatCelebration}

      {showGemShop && (
        <GemShopModal
          progress={kidProgress}
          onBuy={handleBuyShopItem}
          onEquip={handleEquipShopItem}
          onClose={() => setShowGemShop(false)}
        />
      )}

      {/* Duolingo Mobile Bottom Navigation Bar (Learn, Stories, Letters, Review) */}
      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#e5e7eb] bg-white/95 backdrop-blur"
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + var(--host-badge-h, 0px))",
        }}
      >
        <div className="mx-auto grid max-w-xl grid-cols-5 gap-1 px-2 py-2">
          {(
            [
              { id: "learn", label: "Learn", icon: Compass },
              { id: "words", label: "Words", icon: Sparkles },
              { id: "stories", label: "Stories", icon: BookHeart },
              { id: "games", label: "Games", icon: Gamepad2 },
              { id: "letters", label: "Trace", icon: PenTool },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={"nav-" + item.id}
                onClick={() => {
                  setTab(item.id);
                  setLetterSessionStartIdx(null);
                }}
                className={cn(
                  "relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-2xl border-2 py-2 text-[11px] font-bold transition touch-manipulation",
                  active
                    ? "border-[#84d8ff] bg-[#ddf4ff] text-[#1488c4]"
                    : "border-transparent text-soft hover:bg-[#f3f4f6]"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
