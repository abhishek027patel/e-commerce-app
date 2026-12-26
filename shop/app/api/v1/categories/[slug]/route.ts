import { problem } from "@/lib/api"
import { getCategory } from "@/lib/content/store"

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const category = await getCategory((await params).slug)
  return category ? Response.json(category) : problem(404, "That category does not exist.")
}
