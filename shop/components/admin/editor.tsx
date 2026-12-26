"use client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { setField } from "@/lib/ai/fields"
import { reviewPage } from "@/lib/content/review"
import { FONTS } from "@/lib/content/theme"
import type { Category, Home, Issue, Subcategory } from "@/lib/content/types"
import { api, ApiError } from "@/lib/client-api"
import { AiPanel } from "./ai-panel"
import { ColorField, PhotoField, SelectField, TextField } from "./fields"
import { Preview } from "./preview"

type Page = Home | Category
interface VersionInfo { id: string; at: string; by: string }

const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })
const fonts = Object.fromEntries(Object.entries(FONTS).map(([id, font]) => [id, font.label]))
const layouts = { immersive: "Full-width photo", spotlight: "Photo on the right", editorial: "Large title, wide photo", playful: "Centred with an arch" }
const corners = { sharp: "Sharp", soft: "Slightly rounded", round: "Very rounded" }
const motions = { calm: "Calm", standard: "Standard", lively: "Lively" }

export function Editor({ pageKey, initial, published, versions: initialVersions, ai }: {
  pageKey: string
  initial: Page
  published: Page | null
  versions: VersionInfo[]
  ai: { ready: boolean; label: string }
}) {
  const router = useRouter()
  const [page, setPage] = useState(initial)
  const [saved, setSaved] = useState(() => JSON.stringify(initial))
  const [live, setLive] = useState(() => JSON.stringify(published))
  const [versions, setVersions] = useState(initialVersions)
  const [busy, setBusy] = useState("")
  const [notice, setNotice] = useState<{ text: string; bad?: boolean }>({ text: "" })
  const [serverIssues, setServerIssues] = useState<Issue[]>([])

  const current = JSON.stringify(page)
  const unsaved = current !== saved
  const findings = useMemo(() => reviewPage(pageKey, page), [pageKey, page])
  const mustFix = findings.filter((f) => f.level === "fix")
  const error = (field: string) => [...mustFix, ...serverIssues].find((i) => i.field === field)?.message

  useEffect(() => {
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [unsaved])

  const set = (field: string, value: unknown) => {
    setPage((p) => setField(p, field, value))
    setServerIssues([])
    setNotice({ text: "" })
  }
  const bind = (field: string) => ({
    value: field.split(".").reduce<any>((v, k) => v[k], page) as string,
    onChange: (value: string) => set(field, value),
    error: error(field),
  })

  async function run(label: string, work: () => Promise<string>) {
    setBusy(label)
    setNotice({ text: "" })
    try {
      setNotice({ text: await work() })
      router.refresh()
    } catch (e) {
      setNotice({ text: (e as Error).message, bad: true })
      if (e instanceof ApiError) {
        setServerIssues(e.issues)
        if (e.status === 401) router.push("/admin/login")
      }
    } finally {
      setBusy("")
    }
  }

  const save = () => run("save", async () => {
    await api(`/admin/pages/${pageKey}/draft`, "PUT", page)
    setSaved(current)
    return "Draft saved. Shoppers still see the published page."
  })
  const publish = () => run("publish", async () => {
    const result = await api<{ versions: VersionInfo[] }>(`/admin/pages/${pageKey}/publish`, "POST", page)
    setSaved(current)
    setLive(current)
    setVersions(result.versions)
    return "Published. Shoppers see this now."
  })
  const restore = (versionId: string) => run(versionId, async () => {
    if (unsaved && !window.confirm("Your unsaved changes will be replaced. Continue?")) return ""
    const { draft } = await api<{ draft: Page }>(`/admin/pages/${pageKey}/restore`, "POST", { versionId })
    setPage(draft)
    setSaved(JSON.stringify(draft))
    return "That version is now your draft. Publish it to make it live."
  })

  const category = "subcategories" in page ? page : null
  const title = category ? category.name || "Untitled category" : "Homepage and store name"
  const liveUrl = category ? `/category/${category.slug}` : "/"

  return (
    <main className="mx-auto max-w-[100rem] px-4 pb-20">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-x-5 gap-y-3 border-b bg-background px-4 py-3">
        <Link href="/admin" className="font-medium underline underline-offset-4" onClick={(e) => unsaved && !window.confirm("Leave without saving your changes?") && e.preventDefault()}>All pages</Link>
        <h1 className="text-lg font-bold">{title}</h1>
        <p role="status" className={`mr-auto text-sm ${notice.bad ? "font-medium text-red-700" : "text-quiet"}`}>
          {notice.text || (unsaved ? "You have unsaved changes." : current !== live ? "This draft is not published." : "Live")}
        </p>
        {published && <a href={liveUrl} target="_blank" rel="noreferrer" className="text-sm font-medium underline underline-offset-4">View live page</a>}
        <button className="button button-plain" disabled={!unsaved || Boolean(busy)} onClick={save}>{busy === "save" ? "Saving" : "Save draft"}</button>
        <button className="button" disabled={mustFix.length > 0 || current === live || Boolean(busy)} onClick={publish}>{busy === "publish" ? "Publishing" : "Publish"}</button>
      </div>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[26rem_1fr]">
        <div className="grid gap-10">
          <section className="grid gap-4">
            <h2 className="text-lg font-bold">Colours and style</h2>
            <div className="grid grid-cols-2 gap-4">
              <ColorField label="Background" {...bind("theme.background")} />
              <ColorField label="Panel colour" {...bind("theme.surface")} />
              <ColorField label="Text colour" {...bind("theme.foreground")} />
              <ColorField label="Accent" {...bind("theme.accent")} />
            </div>
            <SelectField label="Heading font" options={fonts} {...bind("theme.font")} />
            {category && <SelectField label="Banner layout" options={layouts} {...bind("theme.layout")} />}
            <div className="grid grid-cols-2 gap-4">
              <SelectField label="Corners" options={corners} {...bind("theme.corners")} />
              <SelectField label="Motion" options={motions} {...bind("theme.motion")} />
            </div>
          </section>

          <section className="grid gap-4">
            <h2 className="text-lg font-bold">Words and photos</h2>
            {category ? (
              <>
                <TextField label="Name" max={24} {...bind("name")} />
                <TextField label="Tagline" max={40} {...bind("tagline")} />
                <TextField label="Description" max={220} long {...bind("description")} />
                <PhotoField label="Main photo" {...bind("image")} />
                <TextField label="Photo description, for screen readers" max={140} {...bind("imageAlt")} />
                <label className="flex items-center gap-3 font-medium"><input type="checkbox" className="size-5 accent-(--accent)" checked={category.visible} onChange={(e) => set("visible", e.target.checked)} /> Show this category to shoppers</label>
              </>
            ) : (
              <>
                <TextField label="Store name" max={24} {...bind("storeName")} />
                <TextField label="Headline" max={50} {...bind("headline")} />
                <TextField label="Introduction" max={180} long {...bind("intro")} />
                <TextField label="Story title" max={60} {...bind("storyTitle")} />
                <TextField label="Story text" max={220} long {...bind("storyText")} />
                <PhotoField label="Story photo" {...bind("storyImage")} />
                <TextField label="Story photo description, for screen readers" max={140} {...bind("storyImageAlt")} />
              </>
            )}
            <p className="text-sm text-quiet">Photos: upload one at least 1600 pixels wide, or paste an images.unsplash.com address.</p>
          </section>

          {category && <Sections items={category.subcategories} onChange={(items) => set("subcategories", items)} bind={bind} />}
        </div>

        <div className="grid gap-8 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto">
          <Preview page={page} />
          <section>
            <h2 className="text-lg font-bold">Page check</h2>
            {findings.length ? (
              <ul className="mt-3 grid gap-2">
                {findings.map((f, i) => <li key={i} className="grid grid-cols-[6.5rem_1fr] text-sm"><span className={f.level === "fix" ? "font-semibold text-red-700" : "font-semibold text-quiet"}>{f.level === "fix" ? "Must fix" : "Could improve"}</span>{f.message}</li>)}
              </ul>
            ) : <p className="mt-2 text-sm text-quiet">No problems found.</p>}
          </section>
          <AiPanel pageKey={pageKey} page={page} ai={ai} onIssues={setServerIssues} onAccept={(changes) => { setPage((p) => changes.reduce((next, s) => setField(next, s.field, s.after), p)); setNotice({ text: "" }) }} />
          {versions.length > 0 && (
            <section>
              <h2 className="text-lg font-bold">Published versions</h2>
              <ul className="mt-3 grid gap-2 text-sm">
                {versions.map((v, i) => (
                  <li key={v.id} className="flex flex-wrap items-center gap-x-4">
                    <time dateTime={v.at} className="w-44">{when.format(new Date(v.at))}</time><span className="text-quiet">{v.by}</span>
                    {i === 0 && current === live ? <span className="text-quiet">Live now</span> : <button className="font-medium underline underline-offset-4" disabled={Boolean(busy)} onClick={() => restore(v.id)}>Load into draft</button>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </main>
  )
}

function Sections({ items, onChange, bind }: {
  items: Subcategory[]
  onChange(items: Subcategory[]): void
  bind(field: string): { value: string; onChange(value: string): void; error?: string }
}) {
  const move = (from: number, to: number) => {
    const next = [...items]
    next.splice(to, 0, ...next.splice(from, 1))
    onChange(next)
  }
  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-bold">Sections</h2>
      {items.map((item, i) => (
        <details key={item.id} className="rounded-lg border">
          <summary className="px-4 py-3 font-medium">{item.name || "New section"}</summary>
          <div className="grid gap-4 border-t p-4">
            <TextField label="Section name" max={30} {...bind(`subcategories.${i}.name`)} />
            <TextField label="Description" max={80} {...bind(`subcategories.${i}.description`)} />
            <PhotoField label="Photo" {...bind(`subcategories.${i}.image`)} />
            <div className="flex gap-5 text-sm font-medium [&_button]:underline [&_button]:underline-offset-4 [&_button:disabled]:opacity-40">
              <button type="button" disabled={i === 0} onClick={() => move(i, i - 1)}>Move up</button>
              <button type="button" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>Move down</button>
              <button type="button" className="ml-auto text-red-700" onClick={() => onChange(items.filter((_, n) => n !== i))}>Remove</button>
            </div>
          </div>
        </details>
      ))}
      {items.length < 12 && (
        <button type="button" className="button button-plain justify-self-start" onClick={() => onChange([...items, { id: `section-${Date.now().toString(36)}`, name: "New section", description: "Describe this section", image: "" }])}>Add section</button>
      )}
    </section>
  )
}
