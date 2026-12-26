import "server-only"
import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

/**
 * One admin from .env.local, with a signed session cookie. The Spring Boot auth module
 * replaces this with user accounts, BCrypt and refresh tokens.
 */
const COOKIE = "admin_session"
const HOURS = 8

export interface Admin {
  email: string
}

const secret = () => {
  const value = process.env.SESSION_SECRET
  return value && value.length >= 32 ? value : null
}

export const isAuthConfigured = () => Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && secret())

const sign = (payload: string, key: string) => createHmac("sha256", key).update(payload).digest("base64url")

/** Compares hashes, so the time taken does not reveal how much of the value matched. */
const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest())

const attempts = new Map<string, { count: number; until: number }>()
const MAX_ATTEMPTS = 5
const WINDOW = 15 * 60_000

export function isLockedOut(email: string) {
  const entry = attempts.get(email.toLowerCase())
  return Boolean(entry && entry.until > Date.now() && entry.count >= MAX_ATTEMPTS)
}

export function checkLogin(email: string, password: string) {
  if (!isAuthConfigured()) return false
  const key = email.toLowerCase()
  const emailOk = same(key, process.env.ADMIN_EMAIL!.toLowerCase())
  const passwordOk = same(password, process.env.ADMIN_PASSWORD!)
  if (emailOk && passwordOk) {
    attempts.delete(key)
    return true
  }
  const entry = attempts.get(key)
  const fresh = entry && entry.until > Date.now()
  if (attempts.size > 1000) attempts.clear()
  attempts.set(key, { count: fresh ? entry.count + 1 : 1, until: fresh ? entry.until : Date.now() + WINDOW })
  return false
}

export async function startSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + HOURS * 3_600_000 })).toString("base64url")
  ;(await cookies()).set(COOKIE, `${payload}.${sign(payload, secret()!)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production" && process.env.ALLOW_HTTP !== "true",
    path: "/",
    maxAge: HOURS * 3600,
  })
}

export async function endSession() {
  ;(await cookies()).delete(COOKIE)
}

export async function getAdmin(): Promise<Admin | null> {
  const key = secret()
  const token = (await cookies()).get(COOKIE)?.value
  if (!key || !token) return null
  const [payload, signature, extra] = token.split(".")
  if (!payload || !signature || extra !== undefined || !same(signature, sign(payload, key))) return null
  try {
    const { email, exp } = JSON.parse(Buffer.from(payload, "base64url").toString())
    return typeof email === "string" && typeof exp === "number" && exp > Date.now() ? { email } : null
  } catch {
    return null
  }
}

/** For admin pages. API routes use `adminRoute`, which answers 401 instead of redirecting. */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login")
}
