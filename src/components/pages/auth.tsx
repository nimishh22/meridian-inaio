"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { AuthFormSchema } from "@/lib/schema";
import { cloudEnabled, supabase } from "@/lib/supabase";
import { useStore } from "@/lib/store";
import { useTierStore } from "@/lib/entitlements";

/** Only same-site relative paths are honoured as post-login destinations. */
/** Where Supabase email links land: the callback sets the session, then continues to `next`. */
function callbackUrl() {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext())}`;
}

function safeNext() {
  const n = new URLSearchParams(window.location.search).get("next") ?? "/";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/";
}
import { Empty, Label, PageHead, Panel } from "../ui";

export function AuthView() {
  const router = useRouter();
  const update = useStore((s) => s.updateProfile);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("error") === "link") setMsg({ tone: "err", text: "That email link has expired or was already used. Sign in, or request a new link below." });
    if (q.get("mode") === "forgot") setMsg({ tone: "ok", text: "Enter your account email and press Forgot password to get a new reset link." });
  }, []);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof AuthFormSchema>>({ resolver: zodResolver(AuthFormSchema) });

  if (!cloudEnabled())
    return (
      <div className="mx-auto max-w-xl pt-16">
        <Empty title="Accounts are not configured." action={<Link href="/" className="btn btn-sm">Continue as guest</Link>}>
          This deployment runs in guest mode only. Set the Supabase environment variables described in the README to enable accounts and sync.
        </Empty>
      </div>
    );

  const sb = supabase()!;
  const onSubmit = async (v: z.infer<typeof AuthFormSchema>) => {
    setMsg(null);
    if (mode === "up") {
      const { error, data } = await sb.auth.signUp({ email: v.email, password: v.password, options: { emailRedirectTo: callbackUrl() } });
      if (error) return setMsg({ tone: "err", text: error.message });
      if (!data.session) return setMsg({ tone: "ok", text: "Check your inbox to confirm your email, then sign in." });
    } else {
      const { error } = await sb.auth.signInWithPassword({ email: v.email, password: v.password });
      if (error) return setMsg({ tone: "err", text: error.message });
    }
    update({ onboarded: true });
    await useTierStore.getState().refresh();
    router.push(safeNext());
  };

  const forgot = async () => {
    const email = getValues("email");
    if (!AuthFormSchema.shape.email.safeParse(email).success) return setMsg({ tone: "err", text: "Enter your account email above, then press Forgot password." });
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback?next=/auth/reset` });
    // Same message whether or not the address exists, so accounts cannot be enumerated.
    setMsg(error ? { tone: "err", text: error.message } : { tone: "ok", text: "If that email has an account, a reset link is on its way. Open it on this device." });
  };

  const magic = async () => {
    const email = getValues("email");
    if (!AuthFormSchema.shape.email.safeParse(email).success) return setMsg({ tone: "err", text: "Enter a valid email first." });
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: callbackUrl() } });
    setMsg(error ? { tone: "err", text: error.message } : { tone: "ok", text: "Sign-in link sent. Open it on this device." });
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHead index="00" kicker="Account" title={mode === "in" ? <>Sign in.</> : <>Create account.</>}>
        Accounts sync your progress across devices. Your guest progress on this device is merged into the account when you sign in.
      </PageHead>
      <Panel className="max-w-md p-6" ticks>
        <div className="mb-5 flex gap-1.5">
          <button className="chip" data-active={mode === "in"} onClick={() => setMode("in")}>
            Sign in
          </button>
          <button className="chip" data-active={mode === "up"} onClick={() => setMode("up")}>
            Create account
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Email</Label>
            <input type="email" autoComplete="email" className="field-input mt-2" {...register("email")} />
            {errors.email && <p className="mt-1 text-[13px] text-rust">{errors.email.message}</p>}
          </div>
          <div>
            <Label>Password</Label>
            <input type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} className="field-input mt-2" {...register("password")} />
            {errors.password && <p className="mt-1 text-[13px] text-rust">{errors.password.message}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" disabled={isSubmitting}>
              {mode === "in" ? "Sign in" : "Create account"}
            </button>
            <button type="button" className="btn btn-ghost min-h-[44px]" onClick={magic}>
              Email me a link
            </button>
            {mode === "in" && (
              <button type="button" className="btn btn-ghost min-h-[44px]" onClick={forgot} data-testid="forgot-password">
                Forgot password?
              </button>
            )}
          </div>
          {msg && <p className={msg.tone === "ok" ? "text-[14px] text-teal" : "text-[14px] text-rust"}>{msg.text}</p>}
          <p className="text-[12.5px] text-ink-3">
            By continuing you accept the <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.
          </p>
        </form>
      </Panel>
    </div>
  );
}
