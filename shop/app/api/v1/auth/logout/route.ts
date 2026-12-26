import { isSameOrigin, problem } from "@/lib/api"
import { endSession } from "@/lib/auth"

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return problem(403, "This request came from another site.")
  await endSession()
  return Response.json({ ok: true })
}
