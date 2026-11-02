"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { toast } from "@/lib/toast";
import { Empty, Label, PageHead, Panel } from "../ui";

const Schema = z
  .object({ password: z.string().min(8, "At least 8 characters").max(72), confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] });

/** Reached from the password-reset email (via /auth/callback, which sets the recovery session). */
export function ResetView() {
  const router = useRouter();
  const [ready, setReady] = useState<"checking" | "ok" | "expired">("checking");
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return setReady("expired");
    sb.auth.getUser().then(({ data }) => setReady(data.user ? "ok" : "expired"));
  }, []);

  if (ready === "checking") return <div className="skeleton mx-auto mt-24 h-64 max-w-md" aria-busy="true" />;
  if (ready === "expired")
    return (
      <div className="mx-auto max-w-xl pt-16">
        <Empty title="This reset link has expired." action={<Link href="/auth?mode=forgot" className="btn btn-primary min-h-[44px]">Send a new link</Link>}>
          Reset links work once and expire after an hour. Request a fresh one and open it on this device.
        </Empty>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl">
      <PageHead index="00" kicker="Account" title={<>New password.</>}>
        Choose a new password for your account.
      </PageHead>
      <Panel className="max-w-md p-6" ticks>
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const v = Schema.safeParse(form);
            if (!v.success) return setErr(v.error.issues[0].message);
            setErr(null);
            setBusy(true);
            const { error } = await supabase()!.auth.updateUser({ password: v.data.password });
            setBusy(false);
            if (error) return setErr(error.message);
            toast({ tone: "success", title: "Password updated", body: "You are signed in with your new password." });
            router.push("/operator");
          }}
        >
          <div>
            <Label>New password</Label>
            <input type="password" autoComplete="new-password" className="field-input mt-2" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} aria-label="New password" />
          </div>
          <div>
            <Label>Confirm password</Label>
            <input type="password" autoComplete="new-password" className="field-input mt-2" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} aria-label="Confirm password" />
          </div>
          {err && (
            <p role="alert" className="text-[14px] text-rust">
              {err}
            </p>
          )}
          <button className="btn btn-primary min-h-[44px]" disabled={busy}>
            {busy ? "Saving…" : "Save password"}
          </button>
        </form>
      </Panel>
    </div>
  );
}
