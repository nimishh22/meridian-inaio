import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

const URL = () => process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Supabase client bound to the request's auth cookies (acts as the user, RLS applies). */
export async function userClient(): Promise<SupabaseClient | null> {
  if (!URL() || !ANON()) return null;
  const store = await cookies();
  return createServerClient(URL()!, ANON()!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* called from a Server Component: refresh happens on the next route handler */
        }
      },
    },
  });
}

/**
 * Returns the verified user for this request or null. `getUser()` validates the JWT with the
 * Supabase Auth server, so a forged or expired cookie never passes.
 */
export async function currentUser(): Promise<User | null> {
  const sb = await userClient();
  if (!sb) return null;
  const { data, error } = await sb.auth.getUser();
  if (error || !data.user) return null;
  return data.user;
}

/** Service-role client. Bypasses RLS: server-only, never expose to the browser. */
export function serviceClient(): SupabaseClient | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!URL() || !key) return null;
  return createClient(URL()!, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function isAdmin(user: User | null) {
  const admin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return !!admin && !!user?.email && user.email.toLowerCase() === admin;
}
