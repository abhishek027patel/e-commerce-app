import { adminRoute, readJson } from "@/lib/api"
import { publish } from "@/lib/content/store"

export const POST = adminRoute<{ params: Promise<{ key: string }> }>(async (request, admin, { params }) => {
  const versions = await publish((await params).key, await readJson(request), admin.email)
  return Response.json({ versions: versions.map(({ id, at, by }) => ({ id, at, by })) })
})
