"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, Loader2, Mail, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import * as auth from "@/services/auth";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

const PENDING = "weprint-pending-user";

function useNext() {
  const next = useSearchParams().get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
}

function Shell({ title, lead, children, foot }: { title: string; lead: React.ReactNode; children: React.ReactNode; foot?: React.ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[70vh] w-full max-w-[440px] place-items-center px-5 py-14">
      <div className="w-full">
        <h1 className="font-display text-[34px] font-bold tracking-[-0.02em] text-ink">{title}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{lead}</p>
        <div className="mt-7">{children}</div>
        {foot && <div className="mt-6 text-[14px] text-muted">{foot}</div>}
        <p className="mt-6 rounded-md bg-paper px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted">
          Prototype: no real accounts yet. Any details work; the password <code>wrong</code> and the code <code>000000</code> show the error states.
        </p>
      </div>
    </div>
  );
}

function Busy({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return busy ? <Loader2 className="size-4 animate-spin" aria-label="Working" /> : <>{children}</>;
}

function GoogleButton({ onDone }: { onDone: (u: auth.AuthUser) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        onDone(await auth.signInWithGoogle());
      }}
    >
      <Busy busy={busy}>
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h6a5.1 5.1 0 0 1-2.2 3.4v2.8h3.6c2.1-1.9 3.2-4.8 3.2-8.2Z" />
          <path fill="#34A853" d="M12 23c3 0 5.5-1 7.4-2.7l-3.6-2.8c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2v2.9A11 11 0 0 0 12 23Z" />
          <path fill="#FBBC05" d="M5.7 14c-.2-.7-.4-1.4-.4-2s.1-1.4.4-2V7.1H2a11 11 0 0 0 0 9.8L5.7 14Z" />
          <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2 7.1L5.7 10C6.6 7.4 9 5.4 12 5.4Z" />
        </svg>
        Continue with Google
      </Busy>
    </Button>
  );
}

function Or() {
  return (
    <div className="my-5 flex items-center gap-3 text-[12px] uppercase tracking-[0.1em] text-muted">
      <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function SignInForm() {
  const { signIn } = useStore();
  const router = useRouter();
  const next = useNext();
  const [email, setEmail] = useState("dana@harborandpine.co");
  const [pw, setPw] = useState("password");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"password" | "magic" | "magic-sent">("password");

  const done = (u: auth.AuthUser) => {
    signIn(u);
    router.push(next);
  };

  if (mode === "magic-sent")
    return (
      <Shell title="Check your email" lead={<>We sent a sign-in link to <strong className="text-ink">{email}</strong>. It works for 15 minutes.</>}>
        <Button variant="dark" size="lg" className="w-full" onClick={() => done({ name: "Dana Whitfield", email, company: "Harbor & Pine Coffee" })}>
          <Mail className="size-4" /> Open the link (prototype)
        </Button>
        <button className="mt-4 text-[14px] font-medium text-ink underline underline-offset-4" onClick={() => setMode("magic")}>
          Use a different email
        </button>
      </Shell>
    );

  return (
    <Shell
      title="Sign in"
      lead="Track orders, approve proofs and design with AI."
      foot={
        <>
          New to WePrint?{" "}
          <Link href={`/sign-up?next=${encodeURIComponent(next)}`} className="font-semibold text-ink underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <GoogleButton onDone={done} />
      <Or />
      <form
        className="space-y-4"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          setErr("");
          setBusy(true);
          try {
            if (mode === "magic") {
              await auth.sendMagicLink(email);
              setMode("magic-sent");
            } else {
              const r = await auth.signInWithPassword(email, pw);
              if (r.needsTwoFactor) {
                sessionStorage.setItem(PENDING, JSON.stringify(r.user));
                router.push(`/two-factor?next=${encodeURIComponent(next)}`);
              } else done(r.user);
            }
          } catch (x) {
            setErr((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field id="email" label="Email" error={mode === "magic" ? err || undefined : undefined}>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </Field>
        {mode === "password" && (
          <Field
            id="pw"
            label="Password"
            hint={
              <Link href="/forgot-password" className="underline underline-offset-2 hover:text-ink">
                Forgot password?
              </Link>
            }
            error={err || undefined}
          >
            <Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required />
          </Field>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          <Busy busy={busy}>{mode === "magic" ? "Email me a sign-in link" : "Sign in"}</Busy>
        </Button>
        <button
          type="button"
          className="w-full text-center text-[14px] font-medium text-ink underline underline-offset-4"
          onClick={() => {
            setErr("");
            setMode(mode === "magic" ? "password" : "magic");
          }}
        >
          {mode === "magic" ? "Sign in with a password instead" : "Email me a sign-in link instead"}
        </button>
      </form>
    </Shell>
  );
}

export function SignUpForm() {
  const { signIn } = useStore();
  const router = useRouter();
  const next = useNext();
  const [v, setV] = useState({ name: "", email: "", company: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });

  return (
    <Shell
      title="Create your account"
      lead="Save designs, get free AI images every day and reorder in a click."
      foot={
        <>
          Already have an account?{" "}
          <Link href={`/sign-in?next=${encodeURIComponent(next)}`} className="font-semibold text-ink underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <GoogleButton
        onDone={(u) => {
          signIn(u);
          router.push(next);
        }}
      />
      <Or />
      <form
        className="space-y-4"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          setErr("");
          setBusy(true);
          try {
            const r = await auth.signUp(v);
            sessionStorage.setItem(PENDING, JSON.stringify(r.user));
            router.push(`/verify-email?email=${encodeURIComponent(v.email)}&next=${encodeURIComponent(next)}`);
          } catch (x) {
            setErr((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field id="name" label="Full name">
          <Input id="name" value={v.name} onChange={set("name")} autoComplete="name" required />
        </Field>
        <Field id="su-email" label="Email">
          <Input id="su-email" type="email" value={v.email} onChange={set("email")} autoComplete="email" required />
        </Field>
        <Field id="company" label="Company" hint="Optional">
          <Input id="company" value={v.company} onChange={set("company")} autoComplete="organization" />
        </Field>
        <Field id="su-pw" label="Password" hint="At least 8 characters" error={err || undefined}>
          <Input id="su-pw" type="password" value={v.password} onChange={set("password")} autoComplete="new-password" required />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          <Busy busy={busy}>Create account</Busy>
        </Button>
        <p className="text-[12.5px] leading-relaxed text-muted">By creating an account you agree to the terms of service and privacy policy.</p>
      </form>
    </Shell>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  if (sent)
    return (
      <Shell title="Check your email" lead={<>If an account uses <strong className="text-ink">{email}</strong>, a reset link is on its way. It works for 1 hour.</>}>
        <Link href="/sign-in" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink underline underline-offset-4">
          <ArrowLeft className="size-4" /> Back to sign in
        </Link>
      </Shell>
    );

  return (
    <Shell title="Reset your password" lead="Enter your email and we'll send you a link to choose a new password.">
      <form
        className="space-y-4"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          setErr("");
          setBusy(true);
          try {
            await auth.sendPasswordReset(email);
            setSent(true);
          } catch (x) {
            setErr((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field id="fp-email" label="Email" error={err || undefined}>
          <Input id="fp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          <Busy busy={busy}>Send reset link</Busy>
        </Button>
        <Link href="/sign-in" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ink underline underline-offset-4">
          <ArrowLeft className="size-4" /> Back to sign in
        </Link>
      </form>
    </Shell>
  );
}

/** 6-digit code screen, used for email verification and for two-factor sign-in. */
export function CodeForm({ kind }: { kind: "verify-email" | "two-factor" }) {
  const { signIn } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const next = useNext();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const email = params.get("email");

  async function submit(code: string) {
    setErr("");
    setBusy(true);
    try {
      await auth.verifyCode(code);
      const pending = sessionStorage.getItem(PENDING);
      sessionStorage.removeItem(PENDING);
      signIn(pending ? JSON.parse(pending) : { name: "Dana Whitfield", email: email ?? "dana@harborandpine.co", company: "Harbor & Pine Coffee" });
      router.push(next);
    } catch (x) {
      setErr((x as Error).message);
      setDigits(["", "", "", "", "", ""]);
      refs.current[0]?.focus();
    } finally {
      setBusy(false);
    }
  }

  function put(i: number, value: string) {
    const clean = value.replace(/\D/g, "");
    if (clean.length > 1) {
      const all = clean.slice(0, 6).split("");
      const d = [...digits];
      all.forEach((c, k) => i + k < 6 && (d[i + k] = c));
      setDigits(d);
      refs.current[Math.min(5, i + all.length)]?.focus();
      if (d.every(Boolean)) submit(d.join(""));
      return;
    }
    const d = [...digits];
    d[i] = clean;
    setDigits(d);
    if (clean && i < 5) refs.current[i + 1]?.focus();
    if (d.every(Boolean)) submit(d.join(""));
  }

  return (
    <Shell
      title={kind === "two-factor" ? "Two-step verification" : "Verify your email"}
      lead={
        kind === "two-factor" ? (
          "Enter the 6-digit code from your authenticator app. Staff and admin accounts always need this step."
        ) : (
          <>
            We sent a 6-digit code to <strong className="text-ink">{email ?? "your email"}</strong>. You need it before the Design Studio opens.
          </>
        )
      }
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit(digits.join(""));
        }}
      >
        <fieldset>
          <legend className="mb-2.5 flex items-center gap-1.5 text-[13px] font-semibold text-ink">
            <ShieldCheck className="size-4 text-success" /> 6-digit code
          </legend>
          <div className="flex gap-2">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                value={d}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${i + 1}`}
                maxLength={6}
                onChange={(e) => put(i, e.target.value)}
                onKeyDown={(e) => e.key === "Backspace" && !d && i > 0 && refs.current[i - 1]?.focus()}
                className="h-14 w-full min-w-0 rounded-[6px] border border-line bg-white text-center font-mono text-[22px] font-semibold text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10"
              />
            ))}
          </div>
        </fieldset>
        {err && <p className="mt-2 text-xs font-medium text-berry" role="alert">{err}</p>}
        <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy || digits.some((d) => !d)}>
          <Busy busy={busy}>Verify</Busy>
        </Button>
      </form>
      {kind === "verify-email" && (
        <p className="mt-4 text-[14px] text-muted">
          No email?{" "}
          <button
            className="font-semibold text-ink underline underline-offset-4"
            onClick={async () => {
              await auth.resendCode();
              setResent(true);
            }}
          >
            Send a new code
          </button>
          {resent && <span className="ml-2 text-success">Sent.</span>}
        </p>
      )}
    </Shell>
  );
}
