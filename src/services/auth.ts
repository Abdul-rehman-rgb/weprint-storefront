/**
 * Auth service. Week 1: fake checks, no real accounts.
 * Backend: Better Auth (email + password, Google, magic link, 2FA for staff).
 */
import { delay } from "./mockDb";

export type AuthUser = { name: string; email: string; company: string };

export class AuthError extends Error {}

const DEMO: AuthUser = { name: "Dana Whitfield", email: "dana@harborandpine.co", company: "Harbor & Pine Coffee" };
const emailOk = (e: string) => /^\S+@\S+\.\S+$/.test(e);

export async function signInWithPassword(email: string, password: string): Promise<{ user: AuthUser; needsTwoFactor: boolean }> {
  await delay(500);
  if (!emailOk(email)) throw new AuthError("Enter a valid email.");
  if (password.length < 4) throw new AuthError("Enter your password.");
  if (password === "wrong") throw new AuthError("That email and password don't match.");
  const staff = /@weprint/i.test(email);
  return { user: email === DEMO.email ? DEMO : { ...DEMO, email, name: email.split("@")[0] }, needsTwoFactor: staff };
}

export async function signInWithGoogle(): Promise<AuthUser> {
  await delay(700);
  return DEMO;
}

export async function sendMagicLink(email: string) {
  await delay(500);
  if (!emailOk(email)) throw new AuthError("Enter a valid email.");
}

export async function signUp(input: { name: string; email: string; password: string; company?: string }) {
  await delay(600);
  if (input.name.trim().length < 2) throw new AuthError("Enter your name.");
  if (!emailOk(input.email)) throw new AuthError("Enter a valid email.");
  if (input.password.length < 8) throw new AuthError("Use at least 8 characters for your password.");
  return { user: { name: input.name.trim(), email: input.email, company: input.company?.trim() ?? "" } };
}

export async function sendPasswordReset(email: string) {
  await delay(500);
  if (!emailOk(email)) throw new AuthError("Enter a valid email.");
}

/** Any 6-digit code works in week 1, except 000000 which shows the error state. */
export async function verifyCode(code: string) {
  await delay(500);
  if (!/^\d{6}$/.test(code)) throw new AuthError("Enter the 6-digit code.");
  if (code === "000000") throw new AuthError("That code is wrong or has expired.");
}

export async function resendCode() {
  await delay(400);
}

export async function updateProfile(input: AuthUser) {
  await delay(400);
  if (input.name.trim().length < 2) throw new AuthError("Enter your name.");
  if (!emailOk(input.email)) throw new AuthError("Enter a valid email.");
  return input;
}

export async function changePassword(current: string, next: string) {
  await delay(500);
  if (!current) throw new AuthError("Enter your current password.");
  if (next.length < 8) throw new AuthError("Use at least 8 characters for the new password.");
}
