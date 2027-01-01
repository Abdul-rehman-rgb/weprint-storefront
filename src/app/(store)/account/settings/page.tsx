"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { changePassword, updateProfile } from "@/services/auth";
import { Container } from "@/components/ui/Misc";
import { Field, Input } from "@/components/ui/Field";
import { Button, ButtonLink } from "@/components/ui/Button";

function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
      <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
      {sub && <p className="mt-1 text-[14px] text-muted">{sub}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Status({ error, ok }: { error?: string; ok?: string }) {
  if (error) return <p className="text-[13px] font-medium text-berry">{error}</p>;
  if (ok)
    return (
      <p className="flex items-center gap-1.5 text-[13px] font-medium text-success">
        <CheckCircle2 className="size-4" /> {ok}
      </p>
    );
  return null;
}

function ProfileForm({ user }: { user: { name: string; email: string; company: string } }) {
  const { signIn } = useStore();
  const [form, setForm] = useState(user);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg({});
    try {
      signIn(await updateProfile(form));
      setMsg({ ok: "Profile saved." });
    } catch (err) {
      setMsg({ error: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" id="name">
        <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
      </Field>
      <Field label="Company" id="company">
        <Input id="company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} autoComplete="organization" />
      </Field>
      <Field label="Email" id="email" className="sm:col-span-2">
        <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
      </Field>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <Button type="submit" size="sm" disabled={busy}>
          {busy ? "Saving…" : "Save profile"}
        </Button>
        <Status {...msg} />
      </div>
    </form>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg({});
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setMsg({ ok: "Password changed." });
    } catch (err) {
      setMsg({ error: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
      <Field label="Current password" id="current">
        <Input id="current" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
      </Field>
      <Field label="New password" id="new" hint="At least 8 characters">
        <Input id="new" type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
      </Field>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <Button type="submit" size="sm" variant="outline" disabled={busy}>
          {busy ? "Changing…" : "Change password"}
        </Button>
        <Status {...msg} />
      </div>
    </form>
  );
}

export default function SettingsPage() {
  const { user, ready } = useStore();
  if (!ready) return <div className="min-h-[60vh]" />;
  if (!user)
    return (
      <Container className="py-16 text-center">
        <p className="text-ink">Sign in to see your settings.</p>
        <ButtonLink href="/sign-in?next=/account/settings" size="sm" className="mt-4">
          Sign in
        </ButtonLink>
      </Container>
    );

  return (
    <Container className="max-w-3xl py-10 sm:py-14">
      <Link href="/account" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Account
      </Link>
      <h1 className="mt-3 font-display text-[32px] font-bold tracking-[-0.02em] text-ink">Settings</h1>

      <div className="mt-8 space-y-5">
        <Card title="Profile">
          <ProfileForm key={user.email} user={user} />
        </Card>
        <Card title="Password" sub="Sample screen: no real password is stored yet.">
          <PasswordForm />
        </Card>
        <Card title="Connected accounts">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line px-4 py-3">
            <div>
              <p className="text-[14px] font-semibold text-ink">Google</p>
              <p className="text-[13px] text-muted">Not connected. Connect to sign in with Google.</p>
            </div>
            <Button type="button" size="sm" variant="outline" disabled title="Comes with the backend (Better Auth)">
              Connect
            </Button>
          </div>
        </Card>
      </div>
    </Container>
  );
}
