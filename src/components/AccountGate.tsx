"use client";

import {
  Check,
  Cloud,
  CloudOff,
  Copy,
  KeyRound,
  Loader2,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserPlus,
  Volume2,
  X,
} from "lucide-react";
import { useState } from "react";
import { ALL_LESSONS, GREETING_OPTIONS, letterSay } from "@/content/morli";
import type { AccountSession, ChildProfile, ChildTrack, GreetingId } from "@/content/types";
import {
  loginAccount,
  registerAccount,
  requestPasswordReset,
  resetPasswordWithCode,
} from "@/lib/accounts";
import { cn } from "@/lib/cn";
import {
  CHILD_AVATARS,
  createChildProfile,
  mergeChildLists,
  trackForAge,
  trackLabel,
} from "@/lib/progress";
import { isNativeMorliApp } from "@/lib/native-app";
import { say } from "@/lib/speech";
import { Mascot } from "./Mascot";
import { NativeParentGate } from "./NativeParentGate";
import { PrivacyNoticeModal } from "./PrivacyNoticeModal";
import { SiteFooter } from "./SiteFooter";
import { Button } from "./ui/button";
import { ShareMorliCard } from "./ShareMorli";
import { WordArt } from "./WordArt";

export type SyncStatus = "idle" | "syncing" | "saved" | "offline";

const AGES = [4, 5, 6, 7, 8, 9, 10, 11, 12];

export function GreetingPicker({
  value,
  onChange,
}: {
  value: GreetingId;
  onChange: (next: GreetingId) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5" data-testid="greeting-picker">
      <span className="text-xs font-extrabold uppercase tracking-wider text-soft">
        Family Greeting
      </span>
      <div className="grid grid-cols-3 gap-2">
        {GREETING_OPTIONS.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              data-testid={`greeting-opt-${opt.id}`}
              onClick={() => {
                onChange(opt.id);
                void say(opt.gu);
              }}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-2xl border-2 px-2 py-2.5 text-center transition touch-manipulation",
                active
                  ? "border-[#58cc02] bg-[#f1fce8] text-[#3f8f00]"
                  : "border-[#e5e7eb] bg-white text-ink hover:bg-[#f9fafb]"
              )}
            >
              <span className="text-lg">{opt.emoji}</span>
              <span className="gu text-xs font-bold leading-tight">{opt.gu.replace(/!$/, "")}</span>
              <span className="text-[10px] font-bold text-soft">{opt.latin}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ChildEditorForm({
  initial,
  title,
  submitLabel,
  greeting,
  onGreetingChange,
  onSave,
  onCancel,
}: {
  initial?: ChildProfile | null;
  title: string;
  submitLabel: string;
  greeting?: GreetingId;
  onGreetingChange?: (next: GreetingId) => void;
  onSave: (data: { name: string; age: number; avatar: string; track: ChildTrack }) => void;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [age, setAge] = useState(initial?.age ?? 6);
  const [avatar, setAvatar] = useState(initial?.avatar ?? CHILD_AVATARS[0].emoji);
  const [track, setTrack] = useState<ChildTrack>(initial?.track ?? trackForAge(initial?.age ?? 6));
  const [manualTrack, setManualTrack] = useState(Boolean(initial));
  const [error, setError] = useState<string | null>(null);

  function handleAgePick(nextAge: number) {
    setAge(nextAge);
    if (!manualTrack) {
      setTrack(trackForAge(nextAge));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Enter your child's first name.");
      return;
    }
    onSave({ name: trimmed, age, avatar, track });
  }

  const tInfo = trackLabel(track);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" data-testid="child-editor-form">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-ink">{title}</h2>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Child Name */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="child-name-input" className="text-xs font-extrabold uppercase tracking-wider text-soft">
          Child&apos;s Name
        </label>
        <input
          id="child-name-input"
          data-testid="child-name-input"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          placeholder="e.g. Maya, Dev, Diya"
          maxLength={32}
          autoFocus
          className="w-full rounded-2xl border-2 border-[#e5e7eb] bg-white px-4 py-3 text-base font-bold text-ink outline-none focus:border-[#1cb0f6]"
        />
      </div>

      {/* Age Pills */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-extrabold uppercase tracking-wider text-soft">Age</span>
        <div className="flex flex-wrap gap-1.5">
          {AGES.map((a) => (
            <button
              key={a}
              type="button"
              data-testid={`child-age-${a}`}
              onClick={() => handleAgePick(a)}
              className={cn(
                "h-10 min-w-10 rounded-xl border-2 px-2.5 text-sm font-extrabold transition touch-manipulation",
                age === a
                  ? "border-[#58cc02] bg-[#e8f8dc] text-[#46a302]"
                  : "border-[#e5e7eb] bg-white text-soft hover:border-[#cbd5e1]"
              )}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* Avatar Picker */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-extrabold uppercase tracking-wider text-soft">Choose Avatar</span>
        <div className="grid grid-cols-4 gap-2">
          {CHILD_AVATARS.map((item) => (
            <button
              key={item.emoji}
              type="button"
              onClick={() => setAvatar(item.emoji)}
              aria-label={item.label}
              className={cn(
                "flex h-12 items-center justify-center rounded-2xl border-2 text-2xl transition touch-manipulation",
                avatar === item.emoji
                  ? "border-[#1cb0f6] bg-[#ddf4ff] scale-105"
                  : "border-[#e5e7eb] bg-white hover:bg-[#f9fafb]"
              )}
            >
              {item.emoji}
            </button>
          ))}
        </div>
      </div>

      {/* Learning Track */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-extrabold uppercase tracking-wider text-soft">Learning Track</span>
        <div className="grid grid-cols-2 gap-2">
          {(["young", "reader"] as const).map((t) => (
            <button
              key={t}
              type="button"
              data-testid={`child-track-${t}`}
              onClick={() => {
                setTrack(t);
                setManualTrack(true);
              }}
              className={cn(
                "rounded-2xl border-2 p-3 text-left transition touch-manipulation",
                track === t
                  ? "border-[#58cc02] bg-[#f1fce8]"
                  : "border-[#e5e7eb] bg-white hover:bg-[#f9fafb]"
              )}
            >
              <div className="text-xs font-extrabold text-ink">
                {t === "young" ? "🎨 Picture & Trace" : "📖 Reader & Builder"}
              </div>
              <div className="mt-0.5 text-[11px] text-soft">
                {t === "young" ? "Ages 4-7 · Hints always on" : "Ages 8+ · Fading hints"}
              </div>
            </button>
          ))}
        </div>
        <p className="text-[11px] text-soft">{tInfo.desc}</p>
      </div>

      {/* Family Greeting Picker (#24) */}
      {greeting && onGreetingChange && (
        <GreetingPicker value={greeting} onChange={onGreetingChange} />
      )}

      {error && (
        <div className="rounded-xl border-2 border-[#ffc1c1] bg-[#ffdfe0] px-3 py-2 text-xs font-bold text-[#c92a2a]">
          {error}
        </div>
      )}

      <Button type="submit" size="lg" data-testid="child-save-btn" className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
}

export function ParentAuthForm({
  mode,
  localChildren,
  onAuthSuccess,
  onSwitchMode,
  onCancel,
  onOpenPrivacy,
}: {
  mode: "register" | "login" | "reset";
  localChildren: ChildProfile[];
  onAuthSuccess: (
    session: AccountSession,
    children: ChildProfile[],
    activeChildId: string | null,
    recoveryCode?: string
  ) => void;
  onSwitchMode: (next: "register" | "login" | "reset") => void;
  onCancel: () => void;
  onOpenPrivacy: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [parentConsent, setParentConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRequestResetEmail() {
    setError(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setError("Enter your parent email first.");
      return;
    }
    setSendingEmail(true);
    try {
      const res = await requestPasswordReset(email.trim());
      if (!res.ok) {
        setError(res.error);
      } else {
        setInfoMsg(res.message);
      }
    } finally {
      setSendingEmail(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "register" && !parentConsent) {
      setError("Please confirm you are a parent or guardian and agree to the Privacy Notice.");
      return;
    }

    setLoading(true);
    try {
      const res =
        mode === "register"
          ? await registerAccount({
              email: email.trim(),
              password,
              parentConsent: true,
              children: localChildren,
              activeChildId: localChildren[0]?.id ?? null,
            })
          : mode === "login"
            ? await loginAccount({ email: email.trim(), password })
            : await resetPasswordWithCode({
                email: email.trim(),
                code: resetCode.trim(),
                newPassword: password,
              });

      if (!res.ok) {
        setError(res.error);
        setLoading(false);
        return;
      }

      const merged =
        mode !== "register" && localChildren.length > 0
          ? mergeChildLists(localChildren, res.children)
          : res.children;

      onAuthSuccess(
        { email: res.email, token: res.token, lastSyncedAt: res.savedAt },
        merged,
        res.activeChildId ?? merged[0]?.id ?? null,
        res.recoveryCode
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" data-testid="parent-auth-form">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-ink">
            {mode === "register"
              ? "Create Parent Account"
              : mode === "login"
                ? "Welcome Back!"
                : "Reset Password"}
          </h2>
          <p className="text-xs text-soft">
            {mode === "register"
              ? "Save your child's progress across any phone, tablet, or computer."
              : mode === "login"
                ? "Sign in to load your saved child profiles and XP."
                : "Use your saved Parent Recovery Code or email reset code to set a new password."}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Back"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="auth-email" className="text-xs font-extrabold uppercase tracking-wider text-soft">
          Parent Email
        </label>
        <input
          id="auth-email"
          data-testid="auth-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="parent@example.com"
          className="w-full rounded-2xl border-2 border-[#e5e7eb] bg-white px-4 py-3 text-base font-bold text-ink outline-none focus:border-[#1cb0f6]"
        />
      </div>

      {mode === "reset" && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="auth-reset-code" className="text-xs font-extrabold uppercase tracking-wider text-soft">
              Recovery or Reset Code
            </label>
            <button
              type="button"
              onClick={handleRequestResetEmail}
              disabled={sendingEmail}
              className="text-[11px] font-extrabold text-[#1488c4] hover:underline"
            >
              {sendingEmail ? "Checking..." : "Email me a code"}
            </button>
          </div>
          <input
            id="auth-reset-code"
            data-testid="auth-reset-code"
            type="text"
            required
            value={resetCode}
            onChange={(e) => setResetCode(e.target.value)}
            placeholder="MORLI-XXXX-XXXX or 6-digit code"
            className="w-full rounded-2xl border-2 border-[#e5e7eb] bg-white px-4 py-3 text-base font-bold uppercase text-ink outline-none focus:border-[#1cb0f6]"
          />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="auth-password" className="text-xs font-extrabold uppercase tracking-wider text-soft">
          {mode === "reset" ? "New Password" : "Password"}
        </label>
        <input
          id="auth-password"
          data-testid="auth-password"
          type="password"
          required
          minLength={6}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          className="w-full rounded-2xl border-2 border-[#e5e7eb] bg-white px-4 py-3 text-base font-bold text-ink outline-none focus:border-[#1cb0f6]"
        />
      </div>

      {/* Item #3: Required parent consent checkbox on Sign Up */}
      {mode === "register" && (
        <label
          className="flex cursor-pointer items-start gap-2.5 rounded-2xl border-2 border-[#e5e7eb] bg-[#f9fafb] p-3 text-xs font-semibold text-ink"
          data-testid="parent-consent-label"
        >
          <input
            type="checkbox"
            data-testid="parent-consent-checkbox"
            checked={parentConsent}
            onChange={(e) => {
              setParentConsent(e.target.checked);
              setError(null);
            }}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#58cc02]"
          />
          <span>
            I am a parent or guardian and agree to the{" "}
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="font-extrabold text-[#1488c4] underline"
            >
              Privacy Notice
            </button>
            .
          </span>
        </label>
      )}

      {infoMsg && (
        <div className="rounded-xl border-2 border-[#bae6fd] bg-[#eef9ff] px-3 py-2 text-xs font-bold text-[#1488c4]">
          {infoMsg}
        </div>
      )}

      {error && (
        <div
          data-testid="auth-error"
          className="rounded-xl border-2 border-[#ffc1c1] bg-[#ffdfe0] px-3 py-2 text-xs font-bold text-[#c92a2a]"
        >
          {error}
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={loading || (mode === "register" && !parentConsent)}
        data-testid="auth-submit"
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {mode === "register"
              ? "Creating Account..."
              : mode === "login"
                ? "Signing In..."
                : "Updating Password..."}
          </>
        ) : mode === "register" ? (
          "Create Free Account"
        ) : mode === "login" ? (
          "Sign In & Load Progress"
        ) : (
          "Save New Password & Sign In"
        )}
      </Button>

      {mode === "login" && (
        <button
          type="button"
          data-testid="forgot-password-link"
          onClick={() => {
            setError(null);
            setInfoMsg(null);
            onSwitchMode("reset");
          }}
          className="text-center text-xs font-extrabold text-soft hover:text-ink hover:underline"
        >
          Forgot password?
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          setError(null);
          setInfoMsg(null);
          onSwitchMode(mode === "register" ? "login" : mode === "reset" ? "login" : "register");
        }}
        className="text-center text-xs font-extrabold text-[#1488c4] hover:underline"
      >
        {mode === "register"
          ? "Already have a parent account? Sign In"
          : mode === "reset"
            ? "Back to Sign In"
            : "New to Morli? Create a free parent account"}
      </button>
    </form>
  );
}

/** Full-screen Welcome & Account Gate shown on fresh devices or when no child is selected yet. */
export function AccountGate({
  childrenProfiles,
  account,
  syncStatus,
  greeting,
  onGreetingChange,
  onSelectChild,
  onCreateChild,
  onAuthSuccess,
  onSignOut,
}: {
  childrenProfiles: ChildProfile[];
  account: AccountSession | null;
  syncStatus: SyncStatus;
  greeting: GreetingId;
  onGreetingChange: (next: GreetingId) => void;
  onSelectChild: (childId: string) => void;
  onCreateChild: (profile: ChildProfile) => void;
  onAuthSuccess: (session: AccountSession, children: ChildProfile[], activeChildId: string | null) => void;
  onSignOut: () => void;
}) {
  const [step, setStep] = useState<"welcome" | "register" | "login" | "reset" | "add-child" | "recovery">("welcome");
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [nativeGateNext, setNativeGateNext] = useState<"register" | "login" | null>(null);
  const [savedRecoveryCode, setSavedRecoveryCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [pendingNextStep, setPendingNextStep] = useState<"add-child" | "welcome">("welcome");
  const [tappedDemo, setTappedDemo] = useState(false);

  function openAccountStep(next: "register" | "login") {
    if (isNativeMorliApp()) {
      setNativeGateNext(next);
      return;
    }
    setStep(next);
  }

  function handleAuth(
    session: AccountSession,
    children: ChildProfile[],
    activeChildId: string | null,
    recoveryCode?: string
  ) {
    onAuthSuccess(session, children, activeChildId);
    const nextAfter = children.length === 0 ? "add-child" : "welcome";
    if (recoveryCode) {
      setSavedRecoveryCode(recoveryCode);
      setCopiedCode(false);
      setPendingNextStep(nextAfter);
      setStep("recovery");
    } else {
      setStep(nextAfter);
    }
  }

  return (
    <main
      className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center gap-4 px-4 py-6"
      data-testid="account-gate"
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="relative flex items-center gap-2">
          <Mascot mood="cheer" className="h-24 w-28" />
          <button
            type="button"
            data-testid="welcome-greeting-bubble"
            onClick={() => void say("કેમ છો!")}
            className="rounded-2xl border-2 border-[#a5ed6e] bg-[#f1fce8] px-3.5 py-2 text-left shadow-sm transition active:scale-95 touch-manipulation"
          >
            <div className="flex items-center gap-1.5">
              <span className="gu text-xl font-bold text-[#3f8f00]">કેમ છો!</span>
              <Volume2 className="h-4 w-4 text-[#58cc02]" />
            </div>
            <div className="text-[11px] font-bold text-[#46a302]">Kem chho! · Tap to hear</div>
          </button>
        </div>
        <h1 className="text-3xl font-extrabold text-ink">Welcome to Morli</h1>
        <p className="text-sm font-medium text-soft">
          Fun Gujarati letters, tracing, stories &amp; games for every kid
        </p>
      </div>

      {step === "recovery" && savedRecoveryCode ? (
        <div className="card story-in flex w-full flex-col gap-4 p-5" data-testid="recovery-code-card">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#fff8eb] text-[#d97d00]">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-ink">Save Your Parent Recovery Code</h2>
              <p className="text-xs text-soft">Use this anytime if you ever forget your password.</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#ffd699] bg-[#fff8eb] px-4 py-3">
            <code data-testid="recovery-code-value" className="text-lg font-extrabold tracking-wider text-ink">
              {savedRecoveryCode}
            </code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(savedRecoveryCode).catch(() => undefined);
                setCopiedCode(true);
              }}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#ffd699] bg-white px-3 py-1.5 text-xs font-extrabold text-[#c86d00]"
            >
              {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedCode ? "Copied" : "Copy"}
            </button>
          </div>
          <Button
            size="lg"
            data-testid="recovery-code-continue"
            onClick={() => {
              setSavedRecoveryCode(null);
              setStep(pendingNextStep);
            }}
            className="w-full"
          >
            I Saved My Code · Continue
          </Button>
        </div>
      ) : step === "register" || step === "login" || step === "reset" ? (
        <div className="card story-in w-full p-5">
          <ParentAuthForm
            mode={step}
            localChildren={childrenProfiles}
            onAuthSuccess={handleAuth}
            onSwitchMode={(next) => setStep(next)}
            onCancel={() => setStep("welcome")}
            onOpenPrivacy={() => setShowPrivacy(true)}
          />
        </div>
      ) : step === "add-child" ? (
        <div className="card story-in w-full p-5">
          <ChildEditorForm
            title={childrenProfiles.length === 0 ? "Add Your First Child" : "Add Another Child"}
            submitLabel="Start Learning Gujarati"
            greeting={greeting}
            onGreetingChange={onGreetingChange}
            onSave={(data) => {
              const profile = createChildProfile(data);
              onCreateChild(profile);
              setStep("welcome");
            }}
            onCancel={() => setStep("welcome")}
          />
        </div>
      ) : childrenProfiles.length === 0 ? (
        /* Fresh device Welcome screen with #19 interactive taste + #20 prominent Try it now + #3 Privacy Notice */
        <div className="flex w-full flex-col gap-3.5" data-testid="welcome-options">
          {/* Item #19: Interactive tappable Gujarati letter card right on Welcome */}
          <button
            type="button"
            data-testid="welcome-try-letter"
            onClick={() => {
              setTappedDemo(true);
              void say(letterSay("અ"));
            }}
            className="card story-in flex w-full items-center justify-between gap-3 border-2 border-[#bce8ff] bg-gradient-to-r from-[#f0faff] to-[#fff9ec] px-4 py-3.5 text-left transition active:scale-[0.99] touch-manipulation"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#84d8ff] bg-white shadow-[0_3px_0_#bce8ff]">
                <span className="gu text-4xl font-bold text-[#1488c4]">અ</span>
              </div>
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1488c4]">
                  {tappedDemo ? "Nice! Tap again to hear" : "Tap to hear your first letter"}
                </div>
                <div className="mt-0.5 flex items-center gap-2">
                  <WordArt emoji="🔴" gu="અનાર" size="md" />
                  <div>
                    <div className="gu text-lg font-bold leading-tight text-ink">અનાર</div>
                    <div className="text-xs font-bold text-soft">&ldquo;a&rdquo; · anaar · pomegranate</div>
                  </div>
                </div>
              </div>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1cb0f6] text-white shadow-[0_3px_0_#1488c4]">
              <Volume2 className="h-5 w-5" />
            </span>
          </button>

          <div className="card story-in flex w-full flex-col gap-3 p-5">
            {/* Item #20: Prominent "Try it now, no account" CTA */}
            <Button
              size="lg"
              data-testid="welcome-try-local"
              onClick={() => setStep("add-child")}
              className="w-full"
            >
              <Smartphone className="h-5 w-5" /> Try it now, no account
            </Button>

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="paper"
                size="lg"
                data-testid="welcome-create-account"
                onClick={() => openAccountStep("register")}
                className="w-full border-[#a5ed6e] bg-[#f6ffed] text-[#3f8f00]"
              >
                <UserPlus className="h-4 w-4" /> Free Account
              </Button>
              <Button
                variant="paper"
                size="lg"
                data-testid="welcome-sign-in"
                onClick={() => openAccountStep("login")}
                className="w-full border-[#84d8ff] bg-[#eef9ff] text-[#1488c4]"
              >
                <LogIn className="h-4 w-4" /> Sign In
              </Button>
            </div>

            <p className="text-center text-[11px] text-soft">
              Jump right in on this device, or create a free parent account to sync progress across phones and iPads.
            </p>

            {/* Item #3: Direct Privacy Notice link on Welcome screen */}
            <button
              type="button"
              data-testid="welcome-privacy-link"
              onClick={() => setShowPrivacy(true)}
              className="mx-auto inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1488c4] hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Privacy Notice
            </button>
          </div>
        </div>
      ) : (
        /* Existing profiles picker */
        <div className="flex w-full flex-col gap-3.5">
          {/* Cloud Sync Banner */}
          <div className="flex items-center justify-between rounded-2xl border-2 border-[#e5e7eb] bg-white px-4 py-2.5">
            {account ? (
              <>
                <div className="flex min-w-0 items-center gap-2 text-xs font-bold text-[#46a302]">
                  <Cloud className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {syncStatus === "syncing"
                      ? "Syncing..."
                      : syncStatus === "offline"
                        ? "Offline · Saved locally"
                        : `Synced · ${account.email}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-soft hover:text-ink"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-xs font-bold text-soft">
                  <CloudOff className="h-4 w-4 shrink-0" />
                  <span>Saved on this device only</span>
                </div>
                <button
                  type="button"
                  onClick={() => openAccountStep("register")}
                  className="shrink-0 text-xs font-extrabold text-[#1488c4] hover:underline"
                >
                  Sync Free
                </button>
              </>
            )}
          </div>

          {/* Child Cards */}
          <div className="grid grid-cols-1 gap-2.5">
            {childrenProfiles.map((c) => {
              const doneCount = Object.keys(c.progress.completedLessons).length;
              return (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`pick-child-${c.id}`}
                  onClick={() => onSelectChild(c.id)}
                  className="duo-choice flex items-center gap-3.5 p-4 text-left touch-manipulation"
                >
                  <span
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl"
                    style={{ backgroundColor: c.color + "22" }}
                  >
                    {c.avatar}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-lg font-extrabold text-ink">{c.name}</div>
                    <div className="text-xs font-bold text-soft">
                      Age {c.age} · {doneCount}/{ALL_LESSONS.length} lessons · 💎 {c.progress.xp} XP
                    </div>
                  </div>
                  <span className="rounded-xl bg-[#58cc02] px-3 py-1.5 text-xs font-extrabold text-white">
                    Play
                  </span>
                </button>
              );
            })}
          </div>

          <Button
            variant="paper"
            size="lg"
            data-testid="welcome-add-child"
            onClick={() => setStep("add-child")}
            className="w-full"
          >
            <Plus className="h-4 w-4" /> Add Another Child
          </Button>

          <button
            type="button"
            data-testid="welcome-privacy-link"
            onClick={() => setShowPrivacy(true)}
            className="mx-auto inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1488c4] hover:underline"
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Privacy Notice
          </button>
        </div>
      )}

      <SiteFooter />

      {showPrivacy && <PrivacyNoticeModal onClose={() => setShowPrivacy(false)} />}
      {nativeGateNext && (
        <NativeParentGate
          confirmLabel={nativeGateNext === "register" ? "Create Account" : "Sign In"}
          onCancel={() => setNativeGateNext(null)}
          onPassed={() => {
            setStep(nativeGateNext);
            setNativeGateNext(null);
          }}
        />
      )}
    </main>
  );
}

/** Modal sheet opened from the top-bar child pill for switching children, adding/editing kids, or syncing cloud account. */
export function ChildAccountSheet({
  childrenProfiles,
  activeChildId,
  account,
  syncStatus,
  greeting,
  onGreetingChange,
  onClose,
  onSelectChild,
  onAddChild,
  onEditChild,
  onAuthSuccess,
  onSignOut,
}: {
  childrenProfiles: ChildProfile[];
  activeChildId: string | null;
  account: AccountSession | null;
  syncStatus: SyncStatus;
  greeting: GreetingId;
  onGreetingChange: (next: GreetingId) => void;
  onClose: () => void;
  onSelectChild: (childId: string) => void;
  onAddChild: (profile: ChildProfile) => void;
  onEditChild: (childId: string, patch: { name: string; age: number; avatar: string; track: ChildTrack }) => void;
  onAuthSuccess: (session: AccountSession, children: ChildProfile[], activeChildId: string | null) => void;
  onSignOut: () => void;
}) {
  const [view, setView] = useState<"list" | "add" | "edit" | "register" | "login" | "reset" | "recovery">("list");
  const [editingChild, setEditingChild] = useState<ChildProfile | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [nativeGateNext, setNativeGateNext] = useState<"register" | "login" | null>(null);
  const [savedRecoveryCode, setSavedRecoveryCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  function openAccountView(next: "register" | "login") {
    if (isNativeMorliApp()) {
      setNativeGateNext(next);
      return;
    }
    setView(next);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
      onClick={onClose}
      data-testid="child-account-sheet"
    >
      <div
        className="card story-in flex max-h-[88dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {view === "recovery" && savedRecoveryCode ? (
          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-extrabold text-ink">Save Your Parent Recovery Code</h2>
            <p className="text-xs text-soft">Keep this code somewhere safe so you can reset your password anytime.</p>
            <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#ffd699] bg-[#fff8eb] px-4 py-3">
              <code className="text-base font-extrabold tracking-wider text-ink">{savedRecoveryCode}</code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(savedRecoveryCode).catch(() => undefined);
                  setCopiedCode(true);
                }}
                className="inline-flex items-center gap-1 rounded-xl border-2 border-[#ffd699] bg-white px-3 py-1.5 text-xs font-extrabold text-[#c86d00]"
              >
                {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCode ? "Copied" : "Copy"}
              </button>
            </div>
            <Button
              size="lg"
              onClick={() => {
                setSavedRecoveryCode(null);
                setView("list");
              }}
              className="w-full"
            >
              Done
            </Button>
          </div>
        ) : view === "add" ? (
          <ChildEditorForm
            title="Add Child Profile"
            submitLabel="Add Child"
            greeting={greeting}
            onGreetingChange={onGreetingChange}
            onSave={(data) => {
              const profile = createChildProfile(data);
              onAddChild(profile);
              onClose();
            }}
            onCancel={() => setView("list")}
          />
        ) : view === "edit" && editingChild ? (
          <ChildEditorForm
            initial={editingChild}
            title={`Edit ${editingChild.name}`}
            submitLabel="Save Changes"
            onSave={(data) => {
              onEditChild(editingChild.id, data);
              setEditingChild(null);
              setView("list");
            }}
            onCancel={() => {
              setEditingChild(null);
              setView("list");
            }}
          />
        ) : view === "register" || view === "login" || view === "reset" ? (
          <ParentAuthForm
            mode={view}
            localChildren={childrenProfiles}
            onAuthSuccess={(session, children, activeId, recoveryCode) => {
              onAuthSuccess(session, children, activeId);
              if (recoveryCode) {
                setSavedRecoveryCode(recoveryCode);
                setCopiedCode(false);
                setView("recovery");
              } else {
                setView("list");
              }
            }}
            onSwitchMode={(next) => setView(next)}
            onCancel={() => setView("list")}
            onOpenPrivacy={() => setShowPrivacy(true)}
          />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-ink">Family Profiles &amp; Sync</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#e5e7eb] text-soft"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Cloud Account Status */}
            <div className="rounded-2xl border-2 border-[#e5e7eb] bg-[#f9fafb] p-3.5">
              {account ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#46a302]">
                      <Cloud className="h-4 w-4 shrink-0" />
                      <span>
                        {syncStatus === "syncing"
                          ? "Syncing to cloud..."
                          : syncStatus === "offline"
                            ? "Offline · Saved on device"
                            : "Cloud Sync Active"}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-soft">{account.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border-2 border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-extrabold text-soft hover:text-ink"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-ink">
                    <CloudOff className="h-4 w-4 text-soft" />
                    <span>Progress is saved on this device only.</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="md" onClick={() => openAccountView("register")} className="w-full">
                      <UserPlus className="h-3.5 w-3.5" /> Create Free Account
                    </Button>
                    <Button variant="paper" size="md" onClick={() => openAccountView("login")} className="w-full">
                      <LogIn className="h-3.5 w-3.5" /> Sign In
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Children List */}
            <div className="flex flex-col gap-2">
              {childrenProfiles.map((c) => {
                const isActive = c.id === activeChildId;
                return (
                  <div
                    key={c.id}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border-2 p-3 transition",
                      isActive ? "border-[#58cc02] bg-[#f1fce8]" : "border-[#e5e7eb] bg-white"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChild(c.id);
                        onClose();
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl"
                        style={{ backgroundColor: c.color + "22" }}
                      >
                        {c.avatar}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-base font-extrabold text-ink">{c.name}</span>
                          {isActive && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#58cc02] px-2 py-0.5 text-[10px] font-extrabold text-white">
                              <Check className="h-3 w-3" /> Active
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-soft">
                          Age {c.age} · 💎 {c.progress.xp} XP · 🔥 {c.progress.streakDays}d
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${c.name}`}
                      onClick={() => {
                        setEditingChild(c);
                        setView("edit");
                      }}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#e5e7eb] bg-white text-soft hover:text-ink"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            <Button
              variant="paper"
              size="lg"
              data-testid="sheet-add-child"
              onClick={() => setView("add")}
              className="w-full"
            >
              <Sparkles className="h-4 w-4 text-[#ff9600]" /> Add Another Child
            </Button>
            <ShareMorliCard compact />
          </>
        )}
      </div>

      {showPrivacy && <PrivacyNoticeModal onClose={() => setShowPrivacy(false)} />}
      {nativeGateNext && (
        <NativeParentGate
          confirmLabel={nativeGateNext === "register" ? "Create Account" : "Sign In"}
          onCancel={() => setNativeGateNext(null)}
          onPassed={() => {
            setView(nativeGateNext);
            setNativeGateNext(null);
          }}
        />
      )}
    </div>
  );
}
