import { adminRoute, readJson } from "@/lib/api"
import { saveDraft } from "@/lib/content/store"

export const PUT = adminRoute<{ params: Promise<{ key: string }> }>(async (request, admin, { params }) => {
  await saveDraft((await params).key, await readJson(request), admin.email)
  return Response.json({ ok: true })
})
