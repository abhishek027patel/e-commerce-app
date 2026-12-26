import { notFound } from "next/navigation"
import { Editor } from "@/components/admin/editor"
import { aiStatus } from "@/lib/ai/provider"
import { requireAdmin } from "@/lib/auth"
import { ContentError, getPage } from "@/lib/content/store"

export default async function EditPage({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin()
  const { key } = await params
  const page = await getPage(key).catch((error) => {
    if (error instanceof ContentError) notFound()
    throw error
  })
  const ai = aiStatus()
  return (
    <Editor
      pageKey={key}
      initial={page.draft}
      published={page.published}
      versions={page.versions.map(({ id, at, by }) => ({ id, at, by }))}
      // Only a label reaches the browser. The key and address stay on the server.
      ai={ai.ready ? { ready: true, label: `${ai.label}, ${ai.config.model}` } : { ready: false, label: ai.reason }}
    />
  )
}
