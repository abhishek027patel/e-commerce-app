import "server-only"
import { getAdmin, type Admin } from "./auth"
import { ContentError } from "./content/store"
import { AiError } from "./ai/provider"

const MAX_JSON = 100_000

export const problem = (status: number, message: string, issues: unknown[] = []) =>
  Response.json({ message, issues }, { status })

/** Browsers send Origin on every write, so a form on another site cannot reach these routes. */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).host === request.headers.get("host")
  } catch {
    return false
  }
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const text = await request.text()
  if (text.length > MAX_JSON) throw new ContentError("That is too much data for one request.", 413)
  try {
    const body = JSON.parse(text)
    if (body && typeof body === "object" && !Array.isArray(body)) return body
  } catch {}
  throw new ContentError("The request was not valid JSON.", 400)
}

/** Every admin route goes through here, so none can forget the login or origin check. */
export function adminRoute<C>(handler: (request: Request, admin: Admin, context: C) => Promise<Response>) {
  return async (request: Request, context: C) => {
    if (!isSameOrigin(request)) return problem(403, "This request came from another site.")
    const admin = await getAdmin()
    if (!admin) return problem(401, "Your session has ended. Sign in again.")
    try {
      return await handler(request, admin, context)
    } catch (error) {
      if (error instanceof ContentError) return problem(error.status, error.message, error.issues)
      if (error instanceof AiError) return problem(error.status, error.message)
      console.error(error)
      return problem(500, "Something went wrong on the server. Nothing was changed.")
    }
  }
}
