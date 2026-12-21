import type { ChildProfile } from "@/content/types";

const NETLIFY_ORIGIN = "https://morli.netlify.app";

export function getAccountsEndpoint(): string {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (
      host === "morli.netlify.app" ||
      host.endsWith("--morli.netlify.app") ||
      (host === "localhost" && window.location.port === "8888")
    ) {
      return "/.netlify/functions/accounts";
    }
  }
  return `${NETLIFY_ORIGIN}/.netlify/functions/accounts`;
}

export type AuthSuccessResponse = {
  ok: true;
  email: string;
  token: string;
  recoveryCode?: string;
  children: ChildProfile[];
  activeChildId: string | null;
  savedAt: number;
};

export type SyncSuccessResponse = {
  ok: true;
  savedAt: number;
  children: ChildProfile[];
  activeChildId: string | null;
};

export type RequestResetResponse = {
  ok: true;
  emailSent: boolean;
  canUseRecoveryCode: boolean;
  message: string;
};

export type RotateRecoveryResponse = {
  ok: true;
  recoveryCode: string;
};

export type DeleteAccountResponse = {
  ok: true;
  deleted: true;
};

export type AccountErrorResponse = {
  ok: false;
  error: string;
};

async function postAccounts<T>(payload: Record<string, unknown>): Promise<T | AccountErrorResponse> {
  try {
    const res = await fetch(getAccountsEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as T | AccountErrorResponse;
    return data;
  } catch {
    return {
      ok: false,
      error: "Could not reach cloud sync right now. Your progress is still saved on this device.",
    };
  }
}

export async function registerAccount(input: {
  email: string;
  password: string;
  parentConsent?: boolean;
  children: ChildProfile[];
  activeChildId: string | null;
}): Promise<AuthSuccessResponse | AccountErrorResponse> {
  return postAccounts<AuthSuccessResponse>({
    action: "register",
    ...input,
  });
}

export async function loginAccount(input: {
  email: string;
  password: string;
}): Promise<AuthSuccessResponse | AccountErrorResponse> {
  return postAccounts<AuthSuccessResponse>({
    action: "login",
    ...input,
  });
}

export async function fetchAccountMe(
  token: string
): Promise<Omit<AuthSuccessResponse, "token"> | AccountErrorResponse> {
  return postAccounts<Omit<AuthSuccessResponse, "token">>({
    action: "me",
    token,
  });
}

export async function syncAccount(input: {
  token: string;
  children: ChildProfile[];
  activeChildId: string | null;
}): Promise<SyncSuccessResponse | AccountErrorResponse> {
  return postAccounts<SyncSuccessResponse>({
    action: "sync",
    ...input,
  });
}

export async function requestPasswordReset(
  email: string
): Promise<RequestResetResponse | AccountErrorResponse> {
  return postAccounts<RequestResetResponse>({
    action: "request_reset",
    email,
  });
}

export async function resetPasswordWithCode(input: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<AuthSuccessResponse | AccountErrorResponse> {
  return postAccounts<AuthSuccessResponse>({
    action: "reset_password",
    ...input,
  });
}

export async function rotateRecoveryCode(
  token: string
): Promise<RotateRecoveryResponse | AccountErrorResponse> {
  return postAccounts<RotateRecoveryResponse>({
    action: "rotate_recovery_code",
    token,
  });
}

export async function deleteAccount(
  token: string
): Promise<DeleteAccountResponse | AccountErrorResponse> {
  return postAccounts<DeleteAccountResponse>({
    action: "delete_account",
    token,
  });
}
