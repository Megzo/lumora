import { Resend } from "resend"

export const RESEND_FROM = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev"

export function isResendConfigured(): boolean {
  const key = process.env.RESEND_API_KEY
  return Boolean(key) && !key!.startsWith("re_dummy")
}

let _resend: Resend | null = null
export function getResend(): Resend {
  if (_resend) return _resend
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error("RESEND_API_KEY is not set")
  _resend = new Resend(key)
  return _resend
}

export function getAppUrl(): string {
  return process.env.APP_URL ?? "http://localhost:3010"
}
