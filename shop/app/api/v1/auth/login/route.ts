import { isSameOrigin, problem, readJson } from "@/lib/api"
import { checkLogin, isAuthConfigured, isLockedOut, startSession } from "@/lib/auth"

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return problem(403, "This request came from another site.")
  if (!isAuthConfigured()) return problem(503, "Admin login is not set up. Run npm run setup, then restart the app.")
  const body = await readJson(request).catch(() => null)
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 200) : ""
  const password = typeof body?.password === "string" ? body.password.slice(0, 200) : ""
  if (isLockedOut(email)) return problem(429, "Too many attempts. Try again in 15 minutes.")
  if (!checkLogin(email, password)) return problem(401, "That email and password do not match.")
  await startSession(email)
  return Response.json({ ok: true })
}
