import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { userClient } from "@/lib/server/supabase";

/** Only same-site relative paths are honoured. */
const safe = (n: string | null) => (n && n.startsWith("/") && !n.startsWith("//") ? n : "/");

/**
 * Landing point for every Supabase email link (sign-up confirmation, magic link, password reset).
 * Handles both the PKCE `code` flow and `token_hash` email templates, sets the session cookie,
 * then redirects to `next`.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const next = safe(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const fail = (reason: string) => NextResponse.redirect(new URL(`/auth?error=${reason}`, url.origin));

  const sb = await userClient();
  if (!sb) return fail("unconfigured");
  if (url.searchParams.get("error_description")) return fail("link");

  if (code) {
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (error) return fail("link");
  } else if (tokenHash && type) {
    const { error } = await sb.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error) return fail("link");
  } else return fail("link");

  const dest = type === "recovery" ? "/auth/reset" : next;
  return NextResponse.redirect(new URL(dest, url.origin));
}
