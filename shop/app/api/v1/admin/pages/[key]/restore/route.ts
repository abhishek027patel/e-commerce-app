import { adminRoute, readJson } from "@/lib/api"
import { restore } from "@/lib/content/store"

export const POST = adminRoute<{ params: Promise<{ key: string }> }>(async (request, admin, { params }) => {
  const { versionId } = await readJson(request)
  return Response.json({ draft: await restore((await params).key, String(versionId), admin.email) })
})
