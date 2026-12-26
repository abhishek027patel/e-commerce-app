import { adminRoute, problem } from "@/lib/api"
import { MAX_BYTES, saveUpload } from "@/lib/uploads"

export const POST = adminRoute(async (request) => {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES + 10_000) return problem(413, "That photo is over 8 MB. Choose a smaller file.")
  const file = (await request.formData()).get("photo")
  if (!(file instanceof File)) return problem(400, "No photo was attached.")
  return Response.json({ url: await saveUpload(file) }, { status: 201 })
})
