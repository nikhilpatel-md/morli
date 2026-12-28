import { describe, expect, it } from "vitest";
import {
  corsHeaders,
  handleAccountsRequest,
  hashPassword,
  isAllowedOrigin,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type BlobStoreLike,
} from "./account-server";
import {
  addChildProfile,
  createChildProfile,
  emptyKidProgress,
  emptyState,
  getActiveChild,
  getLatinMode,
  mergeChildLists,
  STORE_KEY,
  trackForAge,
  updateChildProfile,
} from "./progress";
import { ALL_LESSONS } from "@/content/morli";

function makeMemoryStore(): BlobStoreLike {
  const map = new Map<string, unknown>();
  return {
    async get(key) {
      return map.has(key) ? structuredClone(map.get(key)) : null;
    },
    async setJSON(key, value, options) {
      if (options?.onlyIfNew && map.has(key)) {
        return { modified: false };
      }
      map.set(key, structuredClone(value));
      return { modified: true };
    },
    async delete(key) {
      map.delete(key);
    },
  };
}

describe("Dynamic multi-child profiles & v5 migration", () => {
  it("picks young track for ages 4-7 and reader track for ages 8+", () => {
    expect(trackForAge(4)).toBe("young");
    expect(trackForAge(6)).toBe("young");
    expect(trackForAge(7)).toBe("young");
    expect(trackForAge(8)).toBe("reader");
    expect(trackForAge(10)).toBe("reader");
  });

  it("creates, switches, and edits dynamic child profiles", () => {
    let st = emptyState();
    const maya = createChildProfile({ name: "Maya", age: 5, avatar: "🪷" });
    const dev = createChildProfile({ name: "Dev", age: 9, avatar: "🚀" });

    st = addChildProfile(st, maya, true);
    st = addChildProfile(st, dev, false);

    expect(st.children).toHaveLength(2);
    expect(getActiveChild(st)?.name).toBe("Maya");
    expect(getActiveChild(st)?.track).toBe("young");

    st = updateChildProfile(st, maya.id, { name: "Maya P", age: 8, track: "reader" });
    expect(getActiveChild(st)?.name).toBe("Maya P");
    expect(getActiveChild(st)?.track).toBe("reader");

    const lesson = ALL_LESSONS[0];
    expect(getLatinMode("young", emptyKidProgress(), lesson, true)).toBe("visible");
    expect(getLatinMode("reader", emptyKidProgress(), lesson, true)).toBe("peek");
  });

  it("uses the universal v5.7 storage key and never auto-creates built-in children", () => {
    expect(STORE_KEY).toBe("morli-v5.7");
    expect(emptyState().children).toEqual([]);
    expect(emptyState().activeChildId).toBeNull();
  });

  it("merges local and remote child lists keeping the highest XP", () => {
    const local = [
      createChildProfile({
        id: "child-1",
        name: "Maya",
        age: 6,
        progress: { ...emptyKidProgress(), xp: 60, practicedLetters: { "અ": 2 } },
      }),
    ];
    const remote = [
      createChildProfile({
        id: "child-1",
        name: "Maya",
        age: 6,
        progress: { ...emptyKidProgress(), xp: 40, practicedLetters: { "ક": 1 } },
      }),
      createChildProfile({ id: "child-2", name: "Dev", age: 9 }),
    ];
    const merged = mergeChildLists(local, remote);
    expect(merged).toHaveLength(2);
    const maya = merged.find((c) => c.id === "child-1")!;
    expect(maya.progress.xp).toBe(60);
    expect(maya.progress.practicedLetters["અ"]).toBe(2);
    expect(maya.progress.practicedLetters["ક"]).toBe(1);
  });
});

describe("Cloud account backend (scrypt, HMAC tokens, CORS, register/login/sync/me)", () => {
  const SECRET = "test-secret-key-morli-v51";

  it("hashes and verifies passwords with scrypt + random salt", () => {
    const { hashHex, saltHex } = hashPassword("gujarati123");
    expect(verifyPassword("gujarati123", hashHex, saltHex)).toBe(true);
    expect(verifyPassword("wrong-pass", hashHex, saltHex)).toBe(false);
  });

  it("signs and verifies HMAC-SHA256 session tokens", () => {
    const token = signSessionToken("parent@example.com", SECRET, 1000);
    expect(verifySessionToken(token, SECRET, 2000)).toEqual({ email: "parent@example.com", ver: 1 });
    expect(verifySessionToken(token + "x", SECRET, 2000)).toBeNull();
  });

  it("allows CORS for GitHub Pages, Netlify, and localhost", () => {
    expect(isAllowedOrigin("https://nikhilpatel-md.github.io")).toBe(true);
    expect(isAllowedOrigin("https://morli.netlify.app")).toBe(true);
    expect(isAllowedOrigin("http://localhost:3000")).toBe(true);
    expect(isAllowedOrigin("https://localhost")).toBe(true);
    expect(isAllowedOrigin("capacitor://localhost")).toBe(true);
    expect(isAllowedOrigin("ionic://localhost")).toBe(true);
    expect(isAllowedOrigin("https://evil.example.com")).toBe(false);
    expect(corsHeaders("https://nikhilpatel-md.github.io")["Access-Control-Allow-Origin"]).toBe(
      "https://nikhilpatel-md.github.io"
    );
  });

  it("runs full register -> duplicate 409 -> sync -> login -> me flow", async () => {
    const store = makeMemoryStore();
    const kid = createChildProfile({ name: "Riya", age: 6, avatar: "🦚" });

    // Register
    const regReq = new Request("https://morli.netlify.app/.netlify/functions/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://nikhilpatel-md.github.io" },
      body: JSON.stringify({
        action: "register",
        email: "Parent@Example.com",
        password: "password123",
        children: [kid],
        activeChildId: kid.id,
      }),
    });
    const regRes = await handleAccountsRequest(regReq, store, SECRET);
    expect(regRes.status).toBe(201);
    expect(regRes.headers.get("Access-Control-Allow-Origin")).toBe("https://nikhilpatel-md.github.io");
    const regData = (await regRes.json()) as { ok: boolean; token: string; email: string; children: unknown[] };
    expect(regData.ok).toBe(true);
    expect(regData.email).toBe("parent@example.com");
    expect(regData.children).toHaveLength(1);

    // Duplicate email -> 409
    const dupRes = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register", email: "parent@example.com", password: "password123", children: [] }),
      }),
      store,
      SECRET
    );
    expect(dupRes.status).toBe(409);

    // Sync updated XP
    const updatedKid = { ...kid, progress: { ...kid.progress, xp: 45 } };
    const syncRes = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "sync",
          token: regData.token,
          children: [updatedKid],
          activeChildId: updatedKid.id,
        }),
      }),
      store,
      SECRET
    );
    expect(syncRes.status).toBe(200);

    // Wrong password -> 401
    const badLogin = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email: "parent@example.com", password: "wrong" }),
      }),
      store,
      SECRET
    );
    expect(badLogin.status).toBe(401);

    // Correct login -> returns synced 45 XP
    const loginRes = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email: "parent@example.com", password: "password123" }),
      }),
      store,
      SECRET
    );
    expect(loginRes.status).toBe(200);
    const loginData = (await loginRes.json()) as { ok: boolean; children: { progress: { xp: number } }[] };
    expect(loginData.children[0].progress.xp).toBe(45);
  });

  it("enforces parent consent, supports recovery-code password reset, and permanently deletes accounts", async () => {
    const store = makeMemoryStore();

    // Reject explicit parentConsent: false
    const noConsentRes = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          email: "family@example.com",
          password: "password123",
          parentConsent: false,
          children: [],
        }),
      }),
      store,
      SECRET,
      1000
    );
    expect(noConsentRes.status).toBe(400);

    // Register with consent -> gets recoveryCode
    const regRes = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          email: "family@example.com",
          password: "password123",
          parentConsent: true,
          children: [createChildProfile({ name: "Maya", age: 5, avatar: "🪁", track: "young" })],
        }),
      }),
      store,
      SECRET,
      1000
    );
    expect(regRes.status).toBe(201);
    const regBody = (await regRes.json()) as { ok: boolean; token: string; recoveryCode: string };
    expect(regBody.ok).toBe(true);
    expect(regBody.recoveryCode).toMatch(/^MORLI-[A-Z0-9]{4}-[A-Z0-9]{4}$/);

    // Request reset works cleanly even without email API key
    const reqResetRes = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_reset", email: "family@example.com" }),
      }),
      store,
      SECRET,
      2000
    );
    expect(reqResetRes.status).toBe(200);
    const reqResetBody = (await reqResetRes.json()) as { ok: boolean; canUseRecoveryCode: boolean };
    expect(reqResetBody.ok).toBe(true);
    expect(reqResetBody.canUseRecoveryCode).toBe(true);

    // Reset password using recovery code -> rotates token & invalidates old token
    const resetRes = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_password",
          email: "family@example.com",
          code: regBody.recoveryCode,
          newPassword: "newpassword456",
        }),
      }),
      store,
      SECRET,
      3000
    );
    expect(resetRes.status).toBe(200);
    const resetBody = (await resetRes.json()) as { ok: boolean; token: string; recoveryCode: string };
    expect(resetBody.ok).toBe(true);
    expect(resetBody.recoveryCode).not.toBe(regBody.recoveryCode);

    // Old token must now be rejected
    const oldMeRes = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "me", token: regBody.token }),
      }),
      store,
      SECRET,
      4000
    );
    expect(oldMeRes.status).toBe(401);

    // Delete account permanently using new token
    const delRes = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_account", token: resetBody.token }),
      }),
      store,
      SECRET,
      5000
    );
    expect(delRes.status).toBe(200);
    const delBody = (await delRes.json()) as { ok: boolean; deleted: boolean };
    expect(delBody.deleted).toBe(true);

    // Login after deletion must fail
    const loginAfterDel = await handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email: "family@example.com", password: "newpassword456" }),
      }),
      store,
      SECRET,
      6000
    );
    expect(loginAfterDel.status).toBe(401);
  });
});

describe("v6.7 privacy: delete one profile from the cloud, and morliapp.com CORS", () => {
  const SECRET67 = "test-secret-v67";
  const call = (store: BlobStoreLike, body: Record<string, unknown>) =>
    handleAccountsRequest(
      new Request("https://morli.netlify.app/.netlify/functions/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
      store,
      SECRET67,
      1000
    );

  it("allows the morliapp.com origin", () => {
    expect(isAllowedOrigin("https://morliapp.com")).toBe(true);
    expect(isAllowedOrigin("https://www.morliapp.com")).toBe(true);
    expect(corsHeaders("https://morliapp.com")["Access-Control-Allow-Origin"]).toBe("https://morliapp.com");
    expect(isAllowedOrigin("https://morliapp.com.evil.example")).toBe(false);
  });

  it("deletes one child profile with the parent session, and keeps it deleted after another device syncs", async () => {
    const store = makeMemoryStore();
    const a = createChildProfile({ name: "Maya", age: 5, avatar: "🦚" });
    const b = createChildProfile({ name: "Dev", age: 9, avatar: "🪁" });
    const reg = (await (
      await call(store, { action: "register", email: "p@example.com", password: "password123", parentConsent: true, children: [a, b], activeChildId: a.id })
    ).json()) as { token: string };

    const noAuth = await call(store, { action: "delete_child", token: "bad", childId: a.id });
    expect(noAuth.status).toBe(401);

    const del = await call(store, { action: "delete_child", token: reg.token, childId: a.id });
    expect(del.status).toBe(200);
    const delBody = (await del.json()) as { children: { id: string }[]; deletedChildIds: string[] };
    expect(delBody.children.map((c) => c.id)).toEqual([b.id]);
    expect(delBody.deletedChildIds).toContain(a.id);

    // Another device still has Maya locally and syncs its old list.
    const sync = (await (await call(store, { action: "sync", token: reg.token, children: [a, b], activeChildId: a.id })).json()) as {
      children: { id: string }[];
      activeChildId: string | null;
      deletedChildIds: string[];
    };
    expect(sync.children.map((c) => c.id)).toEqual([b.id]);
    expect(sync.activeChildId).toBe(b.id);
    expect(sync.deletedChildIds).toContain(a.id);

    const me = (await (await call(store, { action: "me", token: reg.token })).json()) as { children: { id: string }[] };
    expect(me.children.map((c) => c.id)).toEqual([b.id]);
  });
});
