import { getHome } from "@/lib/content/store"

export const dynamic = "force-dynamic"
export const GET = async () => Response.json(await getHome())
