import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { ChildProfile } from "@/content/types";

export interface BlobStoreLike {
  get(key: string, options: { type: "json" }): Promise<unknown | null>;
  setJSON(
    key: string,
    value: unknown,
    options?: { onlyIfNew?: boolean }
  ): Promise<{ modified?: boolean } | void>;
  delete?(key: string): Promise<void>;
}

export interface StoredAccountRecord {
  email: string;
  passwordHash: string;
  passwordSalt: string;
  tokenVersion?: number;
  recoveryCodeHash?: string;
  recoveryCodeSalt?: string;
  resetCodeHash?: string;
  resetCodeSalt?: string;
  resetCodeExpiresAt?: number;
  children: ChildProfile[];
  /** v6.7: ids of child profiles a parent deleted from the cloud, so another device cannot sync them back. */
  deletedChildIds?: string[];
  activeChildId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface AccountsHandlerOptions {
  resendApiKey?: string;
  fromEmail?: string;
}

const TOKEN_TTL_MS = 180 * 24 * 60 * 60 * 1000; // 180 days
const RESET_CODE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length < 5 || email.length > 120) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

export function accountBlobKey(email: string): string {
  const digest = createHash("sha256").update(email).digest("hex");
  return `acct/${digest}`;
}

export function hashPassword(password: string, saltHex?: string): { hashHex: string; saltHex: string } {
  const salt = saltHex ?? randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return { hashHex: derived, saltHex: salt };
}

export function verifyPassword(password: string, expectedHashHex: string, saltHex: string): boolean {
  try {
    const { hashHex } = hashPassword(password, saltHex);
    const a = Buffer.from(hashHex, "hex");
    const b = Buffer.from(expectedHashHex, "hex");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function generateRecoveryCode(): string {
  const bytes = randomBytes(8);
  let raw = "";
  for (let i = 0; i < 8; i++) {
    raw += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `MORLI-${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

export function normalizeCode(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function generateNumericResetCode(): string {
  const num = randomBytes(4).readUInt32BE(0) % 1_000_000;
  return String(num).padStart(6, "0");
}

export function signSessionToken(
  email: string,
  secret: string,
  now = Date.now(),
  ver = 1
): string {
  const payload = Buffer.from(
    JSON.stringify({ email, ver, iat: now, exp: now + TOKEN_TTL_MS }),
    "utf8"
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: unknown,
  secret: string,
  now = Date.now()
): { email: string; ver: number } | null {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expectedSig = createHmac("sha256", secret).update(payload).digest("base64url");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      email?: unknown;
      ver?: unknown;
      exp?: unknown;
    };
    if (typeof parsed.email !== "string" || typeof parsed.exp !== "number") return null;
    if (parsed.exp < now) return null;
    const ver = typeof parsed.ver === "number" ? parsed.ver : 1;
    return { email: parsed.email, ver };
  } catch {
    return null;
  }
}

export function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  if (origin === "https://nikhilpatel-md.github.io") return true;
  if (origin === "https://morli.netlify.app") return true;
  // v6.7: morliapp.com is served by Netlify but calls this function on morli.netlify.app (cross-origin).
  if (origin === "https://morliapp.com" || origin === "https://www.morliapp.com") return true;
  if (/^https:\/\/[a-z0-9-]+--morli\.netlify\.app$/.test(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  // Capacitor iOS/Android shells load bundled assets from these local origins.
  if (origin === "https://localhost" || origin === "capacitor://localhost" || origin === "ionic://localhost") {
    return true;
  }
  return false;
}

export function corsHeaders(origin: string | null): Record<string, string> {
  const allowOrigin = isAllowedOrigin(origin) ? origin! : "https://morli.netlify.app";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
    "Cache-Control": "no-store",
  };
}

function sanitizeChildren(raw: unknown, deletedChildIds: string[] = []): ChildProfile[] {
  if (!Array.isArray(raw)) return [];
  const deleted = new Set(deletedChildIds);
  return raw
    .slice(0, 12)
    .filter((item) => !(item && typeof item === "object" && deleted.has((item as ChildProfile).id)))
    .filter(
      (item): item is ChildProfile =>
        Boolean(
          item &&
            typeof item === "object" &&
            typeof (item as ChildProfile).id === "string" &&
            typeof (item as ChildProfile).name === "string"
        )
    );
}

function visibleChildren(record: StoredAccountRecord): ChildProfile[] {
  const deleted = new Set(record.deletedChildIds ?? []);
  return (record.children ?? []).filter((c) => !deleted.has(c.id));
}

function visibleActive(record: StoredAccountRecord): string | null {
  const children = visibleChildren(record);
  if (record.activeChildId && children.some((c) => c.id === record.activeChildId)) return record.activeChildId;
  return children[0]?.id ?? null;
}

async function sendResetEmail(
  apiKey: string,
  fromEmail: string,
  toEmail: string,
  code: string
): Promise<boolean> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: "Morli Password Reset Code",
        text: `Your Morli password reset code is: ${code}\n\nThis code expires in 15 minutes. If you did not request a reset, you can safely ignore this email.`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function handleAccountsRequest(
  req: Request,
  store: BlobStoreLike,
  secret: string,
  now = Date.now(),
  options?: AccountsHandlerOptions
): Promise<Response> {
  const origin = req.headers.get("origin");
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    ...corsHeaders(origin),
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  if (req.method !== "POST" && req.method !== "DELETE") {
    return Response.json({ ok: false, error: "Method not allowed" }, { status: 405, headers });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400, headers });
  }

  const action = req.method === "DELETE" ? "delete_account" : body.action;

  if (action === "register") {
    if (body.parentConsent === false) {
      return Response.json(
        { ok: false, error: "Parent or guardian consent is required to create an account." },
        { status: 400, headers }
      );
    }
    const email = normalizeEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    if (!email) {
      return Response.json({ ok: false, error: "Please enter a valid email address." }, { status: 400, headers });
    }
    if (password.length < 6 || password.length > 100) {
      return Response.json(
        { ok: false, error: "Password must be at least 6 characters." },
        { status: 400, headers }
      );
    }

    const key = accountBlobKey(email);
    const existing = (await store.get(key, { type: "json" })) as StoredAccountRecord | null;
    if (existing) {
      return Response.json(
        { ok: false, error: "An account with this email already exists. Try signing in!" },
        { status: 409, headers }
      );
    }

    const { hashHex, saltHex } = hashPassword(password);
    const recoveryCode = generateRecoveryCode();
    const recHash = hashPassword(normalizeCode(recoveryCode));
    const children = sanitizeChildren(body.children);
    const activeChildId =
      typeof body.activeChildId === "string"
        ? body.activeChildId
        : (children[0]?.id ?? null);

    const record: StoredAccountRecord = {
      email,
      passwordHash: hashHex,
      passwordSalt: saltHex,
      tokenVersion: 1,
      recoveryCodeHash: recHash.hashHex,
      recoveryCodeSalt: recHash.saltHex,
      children,
      activeChildId,
      createdAt: now,
      updatedAt: now,
    };

    const writeRes = await store.setJSON(key, record, { onlyIfNew: true });
    if (writeRes && writeRes.modified === false) {
      return Response.json(
        { ok: false, error: "An account with this email already exists. Try signing in!" },
        { status: 409, headers }
      );
    }

    const token = signSessionToken(email, secret, now, 1);
    return Response.json(
      {
        ok: true,
        email,
        token,
        recoveryCode,
        children: record.children,
        activeChildId: record.activeChildId,
        savedAt: now,
      },
      { status: 201, headers }
    );
  }

  if (action === "login") {
    const email = normalizeEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password) {
      return Response.json({ ok: false, error: "Enter your email and password." }, { status: 400, headers });
    }

    const key = accountBlobKey(email);
    const record = (await store.get(key, { type: "json" })) as StoredAccountRecord | null;
    if (!record || !verifyPassword(password, record.passwordHash, record.passwordSalt)) {
      return Response.json({ ok: false, error: "Email or password didn't match." }, { status: 401, headers });
    }

    const token = signSessionToken(email, secret, now, record.tokenVersion ?? 1);
    return Response.json(
      {
        ok: true,
        email: record.email,
        token,
        children: visibleChildren(record),
        activeChildId: visibleActive(record),
        deletedChildIds: record.deletedChildIds ?? [],
        savedAt: record.updatedAt,
      },
      { status: 200, headers }
    );
  }

  if (action === "me") {
    const session = verifySessionToken(body.token, secret, now);
    if (!session) {
      return Response.json({ ok: false, error: "Session expired. Please sign in again." }, { status: 401, headers });
    }
    const key = accountBlobKey(session.email);
    const record = (await store.get(key, { type: "json" })) as StoredAccountRecord | null;
    if (!record || (record.tokenVersion ?? 1) !== session.ver) {
      return Response.json({ ok: false, error: "Session expired. Please sign in again." }, { status: 401, headers });
    }
    return Response.json(
      {
        ok: true,
        email: record.email,
        children: visibleChildren(record),
        activeChildId: visibleActive(record),
        deletedChildIds: record.deletedChildIds ?? [],
        savedAt: record.updatedAt,
      },
      { status: 200, headers }
    );
  }

  if (action === "sync") {
    const session = verifySessionToken(body.token, secret, now);
    if (!session) {
      return Response.json({ ok: false, error: "Session expired. Please sign in again." }, { status: 401, headers });
    }
    const key = accountBlobKey(session.email);
    const record = (await store.get(key, { type: "json" })) as StoredAccountRecord | null;
    if (!record || (record.tokenVersion ?? 1) !== session.ver) {
      return Response.json({ ok: false, error: "Session expired. Please sign in again." }, { status: 401, headers });
    }
    const children = sanitizeChildren(body.children, record.deletedChildIds ?? []);
    const activeChildId =
      typeof body.activeChildId === "string" && children.some((c) => c.id === body.activeChildId)
        ? body.activeChildId
        : (children[0]?.id ?? null);

    const updated: StoredAccountRecord = {
      ...record,
      children,
      activeChildId,
      updatedAt: now,
    };
    await store.setJSON(key, updated);
    return Response.json(
      {
        ok: true,
        savedAt: now,
        children: updated.children,
        activeChildId: updated.activeChildId,
        deletedChildIds: updated.deletedChildIds ?? [],
      },
      { status: 200, headers }
    );
  }

  if (action === "request_reset") {
    const email = normalizeEmail(body.email);
    if (!email) {
      return Response.json({ ok: false, error: "Please enter a valid email address." }, { status: 400, headers });
    }

    const key = accountBlobKey(email);
    const record = (await store.get(key, { type: "json" })) as StoredAccountRecord | null;
    let emailSent = false;

    if (record && options?.resendApiKey) {
      const resetCode = generateNumericResetCode();
      const resetHash = hashPassword(resetCode);
      const updated: StoredAccountRecord = {
        ...record,
        resetCodeHash: resetHash.hashHex,
        resetCodeSalt: resetHash.saltHex,
        resetCodeExpiresAt: now + RESET_CODE_TTL_MS,
        updatedAt: now,
      };
      await store.setJSON(key, updated);
      emailSent = await sendResetEmail(
        options.resendApiKey,
        options.fromEmail || "Morli <onboarding@resend.dev>",
        email,
        resetCode
      );
    }

    return Response.json(
      {
        ok: true,
        emailSent,
        canUseRecoveryCode: true,
        message: emailSent
          ? "Reset code sent! Check your email or enter your saved Parent Recovery Code below."
          : "Enter your saved Parent Recovery Code (e.g. MORLI-XXXX-XXXX) and a new password below.",
      },
      { status: 200, headers }
    );
  }

  if (action === "reset_password") {
    const email = normalizeEmail(body.email);
    const code = normalizeCode(body.code ?? body.recoveryCode);
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!email) {
      return Response.json({ ok: false, error: "Please enter a valid email address." }, { status: 400, headers });
    }
    if (!code || code.length < 6) {
      return Response.json({ ok: false, error: "Enter your Parent Recovery Code or 6-digit reset code." }, { status: 400, headers });
    }
    if (newPassword.length < 6 || newPassword.length > 100) {
      return Response.json(
        { ok: false, error: "New password must be at least 6 characters." },
        { status: 400, headers }
      );
    }

    const key = accountBlobKey(email);
    const record = (await store.get(key, { type: "json" })) as StoredAccountRecord | null;
    if (!record) {
      return Response.json({ ok: false, error: "Email or recovery code didn't match." }, { status: 401, headers });
    }

    const matchesRecovery =
      Boolean(record.recoveryCodeHash && record.recoveryCodeSalt) &&
      verifyPassword(code, record.recoveryCodeHash!, record.recoveryCodeSalt!);

    const matchesReset =
      Boolean(record.resetCodeHash && record.resetCodeSalt && record.resetCodeExpiresAt && record.resetCodeExpiresAt >= now) &&
      verifyPassword(code, record.resetCodeHash!, record.resetCodeSalt!);

    if (!matchesRecovery && !matchesReset) {
      return Response.json({ ok: false, error: "Email or recovery code didn't match." }, { status: 401, headers });
    }

    const { hashHex, saltHex } = hashPassword(newPassword);
    const nextVer = (record.tokenVersion ?? 1) + 1;
    const nextRecoveryCode = generateRecoveryCode();
    const nextRecHash = hashPassword(normalizeCode(nextRecoveryCode));

    const updated: StoredAccountRecord = {
      ...record,
      passwordHash: hashHex,
      passwordSalt: saltHex,
      tokenVersion: nextVer,
      recoveryCodeHash: nextRecHash.hashHex,
      recoveryCodeSalt: nextRecHash.saltHex,
      resetCodeHash: undefined,
      resetCodeSalt: undefined,
      resetCodeExpiresAt: undefined,
      updatedAt: now,
    };
    await store.setJSON(key, updated);

    const token = signSessionToken(email, secret, now, nextVer);
    return Response.json(
      {
        ok: true,
        email: updated.email,
        token,
        recoveryCode: nextRecoveryCode,
        children: updated.children ?? [],
        activeChildId: updated.activeChildId ?? updated.children?.[0]?.id ?? null,
        savedAt: now,
      },
      { status: 200, headers }
    );
  }

  if (action === "rotate_recovery_code") {
    const session = verifySessionToken(body.token, secret, now);
    if (!session) {
      return Response.json({ ok: false, error: "Session expired. Please sign in again." }, { status: 401, headers });
    }
    const key = accountBlobKey(session.email);
    const record = (await store.get(key, { type: "json" })) as StoredAccountRecord | null;
    if (!record || (record.tokenVersion ?? 1) !== session.ver) {
      return Response.json({ ok: false, error: "Session expired. Please sign in again." }, { status: 401, headers });
    }
    const nextRecoveryCode = generateRecoveryCode();
    const recHash = hashPassword(normalizeCode(nextRecoveryCode));
    await store.setJSON(key, {
      ...record,
      recoveryCodeHash: recHash.hashHex,
      recoveryCodeSalt: recHash.saltHex,
      updatedAt: now,
    });
    return Response.json({ ok: true, recoveryCode: nextRecoveryCode }, { status: 200, headers });
  }

  // v6.7: parent deletes one child profile from the cloud. Needs the signed-in parent's session token.
  if (action === "delete_child") {
    const session = verifySessionToken(body.token, secret, now);
    if (!session) {
      return Response.json({ ok: false, error: "Session expired. Please sign in again." }, { status: 401, headers });
    }
    const childId = typeof body.childId === "string" ? body.childId : "";
    if (!childId) {
      return Response.json({ ok: false, error: "Missing profile." }, { status: 400, headers });
    }
    const key = accountBlobKey(session.email);
    const record = (await store.get(key, { type: "json" })) as StoredAccountRecord | null;
    if (!record || (record.tokenVersion ?? 1) !== session.ver) {
      return Response.json({ ok: false, error: "Session expired. Please sign in again." }, { status: 401, headers });
    }
    const deletedChildIds = Array.from(new Set([...(record.deletedChildIds ?? []), childId])).slice(-200);
    const children = (record.children ?? []).filter((c) => c.id !== childId);
    const activeChildId =
      record.activeChildId && record.activeChildId !== childId && children.some((c) => c.id === record.activeChildId)
        ? record.activeChildId
        : (children[0]?.id ?? null);
    await store.setJSON(key, { ...record, children, activeChildId, deletedChildIds, updatedAt: now });
    return Response.json({ ok: true, deleted: true, childId, children, activeChildId, deletedChildIds }, { status: 200, headers });
  }

  if (action === "delete_account") {
    const session = verifySessionToken(body.token, secret, now);
    if (!session) {
      return Response.json({ ok: false, error: "Session expired. Please sign in again." }, { status: 401, headers });
    }
    const key = accountBlobKey(session.email);
    const record = (await store.get(key, { type: "json" })) as StoredAccountRecord | null;
    if (!record || (record.tokenVersion ?? 1) !== session.ver) {
      return Response.json({ ok: false, error: "Session expired. Please sign in again." }, { status: 401, headers });
    }
    if (typeof store.delete === "function") {
      await store.delete(key);
    } else {
      await store.setJSON(key, null);
    }
    return Response.json({ ok: true, deleted: true }, { status: 200, headers });
  }

  return Response.json({ ok: false, error: "Unknown action" }, { status: 400, headers });
}
