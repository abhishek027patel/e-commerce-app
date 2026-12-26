import { adminRoute, readJson } from "@/lib/api"
import { createCategory } from "@/lib/content/store"

export const POST = adminRoute(async (request, admin) => {
  const { name } = await readJson(request)
  const slug = await createCategory(typeof name === "string" ? name.trim() : "", admin.email)
  return Response.json({ slug }, { status: 201 })
})
