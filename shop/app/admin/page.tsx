import Link from "next/link"
import { NewCategory } from "@/components/admin/new-category"
import { SignOut } from "@/components/admin/sign-out"
import { Photo } from "@/components/photo"
import { requireAdmin } from "@/lib/auth"
import { getSite } from "@/lib/content/store"
import type { Category, Home, Page } from "@/lib/content/types"

const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })

function status(page: Page<Home | Category>) {
  if (!page.published) return "Not published yet"
  const changed = JSON.stringify(page.draft) !== JSON.stringify(page.published)
  if (changed) return "Has unpublished changes"
  return "visible" in page.published && !page.published.visible ? "Hidden from shoppers" : "Live"
}

export default async function AdminHome() {
  const admin = await requireAdmin()
  const site = await getSite()
  const name = (key: string) => (key === "home" ? "Homepage" : (site.categories.find((c) => c.draft.slug === key)?.draft.name ?? key))
  const rows = [
    { key: "home", title: "Homepage and store name", image: site.home.draft.storyImage, page: site.home as Page<Home | Category> },
    ...site.categories.map((page) => ({ key: page.draft.slug, title: page.draft.name, image: page.draft.image, page: page as Page<Home | Category> })),
  ]
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display size-section">{site.home.draft.storeName} admin</h1>
        <div className="flex items-center gap-5 text-sm">
          <span className="text-quiet">{admin.email}</span>
          <Link href="/" className="font-medium underline underline-offset-4">View store</Link>
          <SignOut />
        </div>
      </div>
      <ul className="mt-10 border-t">
        {rows.map(({ key, title, image, page }) => {
          const { background, surface, accent, foreground } = page.draft.theme
          return (
            <li key={key} className="border-b">
              <Link href={`/admin/pages/${key}`} className="grid grid-cols-[4rem_1fr_auto] items-center gap-5 py-3 hover:bg-surface sm:grid-cols-[4rem_1fr_8rem_13rem]">
                <Photo src={image} alt="" sizes="64px" className="h-12 w-16 rounded-md object-cover" />
                <span className="font-semibold">{title}</span>
                <span className="hidden sm:flex" aria-hidden>
                  {[background, surface, accent, foreground].map((color, i) => <span key={i} className="-mr-1.5 size-7 rounded-full border" style={{ background: color }} />)}
                </span>
                <span className="text-sm text-quiet">{status(page)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
      <NewCategory />
      <section className="mt-16">
        <h2 className="text-xl font-bold">Recent activity</h2>
        {site.audit.length ? (
          <ul className="mt-4 grid gap-2 text-sm">
            {site.audit.slice(0, 12).map((entry, i) => (
              <li key={i} className="flex flex-wrap gap-x-3"><time dateTime={entry.at} className="w-44 text-quiet">{when.format(new Date(entry.at))}</time><span>{entry.action}: {name(entry.page)}</span><span className="text-quiet">{entry.by}</span></li>
            ))}
          </ul>
        ) : <p className="mt-3 text-quiet">Changes you make will be listed here.</p>}
      </section>
    </main>
  )
}
