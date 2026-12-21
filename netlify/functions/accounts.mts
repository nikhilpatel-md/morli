import { getStore } from "@netlify/blobs";
import type { Context } from "@netlify/functions";
import { handleAccountsRequest } from "../../src/lib/account-server";

export default async (req: Request, context: Context): Promise<Response> => {
  const store = getStore({ name: "morli-accounts", consistency: "strong" });
  const secret =
    Netlify.env.get("MORLI_AUTH_SECRET") ||
    `morli-v60-secret-${context.site?.id || "4a7ec71b-1a4a-424a-ac44-38b8bce21856"}`;
  return handleAccountsRequest(req, store, secret, Date.now(), {
    resendApiKey: Netlify.env.get("RESEND_API_KEY"),
    fromEmail: Netlify.env.get("MORLI_FROM_EMAIL"),
  });
};
