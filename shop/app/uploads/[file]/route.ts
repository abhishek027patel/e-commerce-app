import { readUpload } from "@/lib/uploads"

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const upload = await readUpload((await params).file)
  if (!upload) return new Response("Not found", { status: 404 })
  // File names are random and never reused, so browsers can keep them.
  return new Response(upload.bytes, { headers: { "Content-Type": upload.type, "Cache-Control": "public, max-age=31536000, immutable" } })
}
