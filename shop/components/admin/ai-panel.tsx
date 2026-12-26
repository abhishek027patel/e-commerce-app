"use client"
import { useState } from "react"
import { isHex } from "@/lib/content/color"
import type { Category, Home, Issue } from "@/lib/content/types"
import type { Suggestion } from "@/lib/ai/suggest"
import { api, ApiError } from "@/lib/client-api"

const LABELS: Record<string, string> = {
  headline: "Headline", intro: "Introduction", storyTitle: "Story title", storyText: "Story text", name: "Name", tagline: "Tagline", description: "Description",
  "theme.background": "Background", "theme.surface": "Panel colour", "theme.foreground": "Text colour", "theme.accent": "Accent",
  "theme.font": "Heading font", "theme.corners": "Corners", "theme.layout": "Banner layout", "theme.motion": "Motion",
}

function labelFor(field: string, page: Home | Category) {
  const section = /^subcategories\.(\d+)\.(\w+)$/.exec(field)
  return section && "subcategories" in page ? `${page.subcategories[Number(section[1])]?.name}, ${section[2]}` : (LABELS[field] ?? field)
}

const Value = ({ value }: { value: string }) => (
  <span className="inline-flex items-center gap-1.5">{isHex(value) && <span className="size-4 rounded-full border" style={{ background: value }} />}{value}</span>
)

export function AiPanel({ pageKey, page, ai, onAccept, onIssues }: {
  pageKey: string
  page: Home | Category
  ai: { ready: boolean; label: string }
  onAccept(changes: Suggestion[]): void
  onIssues(issues: Issue[]): void
}) {
  const [request, setRequest] = useState("")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])

  async function ask(text: string) {
    setBusy(true)
    setMessage("")
    setSuggestions([])
    try {
      const result = await api<{ suggestions: Suggestion[]; rejected: number }>("/admin/ai/suggestions", "POST", { key: pageKey, page, request: text })
      setSuggestions(result.suggestions)
      setMessage(result.suggestions.length ? "" : "No usable changes came back. Try describing the look or feel you want.")
    } catch (e) {
      setMessage((e as Error).message)
      if (e instanceof ApiError) onIssues(e.issues)
    } finally {
      setBusy(false)
    }
  }

  const accept = (changes: Suggestion[]) => {
    onAccept(changes)
    setSuggestions((all) => all.filter((s) => !changes.includes(s)))
  }

  return (
    <section className="rounded-lg bg-surface p-5">
      <h2 className="text-lg font-bold">AI assistant</h2>
      <p className="mt-1 text-sm text-quiet">{ai.ready ? `Using ${ai.label}. Nothing changes until you accept it.` : ai.label}</p>
      {ai.ready && (
        <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); ask(request) }}>
          <textarea aria-label="What would you like to change?" required maxLength={500} rows={2} value={request} onChange={(e) => setRequest(e.target.value)} placeholder="Make this page feel more premium" className="field placeholder:text-quiet" />
          <div className="flex flex-wrap gap-3">
            <button className="button" disabled={busy}>{busy ? "Thinking" : "Suggest changes"}</button>
            <button type="button" className="button button-plain" disabled={busy} onClick={() => ask("Review this page. Suggest the few changes that would help shoppers most.")}>Review my page</button>
          </div>
        </form>
      )}
      <p role="status" className="mt-3 text-sm font-medium empty:hidden">{message}</p>
      {suggestions.length > 0 && (
        <>
          <ul className="mt-5 border-t">
            {suggestions.map((s) => (
              <li key={s.field} className="grid grid-cols-[1fr_auto] gap-x-4 border-b py-3 text-sm">
                <div>
                  <p className="font-semibold">{labelFor(s.field, page)}</p>
                  <p className="mt-1 text-quiet"><s><Value value={s.before} /></s></p>
                  <p className="mt-0.5"><Value value={s.after} /></p>
                  {s.reason && <p className="mt-1 text-quiet">{s.reason}</p>}
                </div>
                <div className="grid content-start gap-2">
                  <button className="font-semibold text-accent underline underline-offset-4" onClick={() => accept([s])}>Accept</button>
                  <button className="underline underline-offset-4" onClick={() => setSuggestions((all) => all.filter((x) => x !== s))}>Dismiss</button>
                </div>
              </li>
            ))}
          </ul>
          <button className="button mt-4" onClick={() => accept(suggestions)}>Accept all</button>
        </>
      )}
    </section>
  )
}
