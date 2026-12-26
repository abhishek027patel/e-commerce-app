import { adminRoute, problem, readJson } from "@/lib/api"
import { aiStatus } from "@/lib/ai/provider"
import { suggestChanges } from "@/lib/ai/suggest"
import { ContentError } from "@/lib/content/store"
import { checkPage } from "@/lib/content/validate"

const DAILY_LIMIT = 50
let used = { day: "", count: 0 }

/** Proposes changes to the draft on screen. It saves nothing: the admin accepts, then publishes. */
export const POST = adminRoute(async (request) => {
  const status = aiStatus()
  if (!status.ready) return problem(503, status.reason)

  const { key, page, request: ask } = await readJson(request)
  if (typeof key !== "string" || typeof ask !== "string" || !ask.trim()) return problem(400, "Say what you would like to change.")
  if (ask.length > 500) return problem(400, "Keep the request under 500 characters.")
  const { value, issues } = checkPage(key, page)
  if (issues.length) throw new ContentError("Fix the marked fields first, then ask again.", 422, issues)

  const today = new Date().toISOString().slice(0, 10)
  if (used.day !== today) used = { day: today, count: 0 }
  if (used.count >= DAILY_LIMIT) return problem(429, `You have used today's ${DAILY_LIMIT} AI requests.`)
  used.count++

  return Response.json(await suggestChanges(status.config, key, value, ask.trim()))
})
