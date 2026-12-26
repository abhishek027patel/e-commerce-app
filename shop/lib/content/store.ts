import "server-only"
import { randomUUID } from "node:crypto"
import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"
import { seedCategories, seedHome } from "./seed"
import type { Category, Home, Issue, Page, Site } from "./types"
import { checkCategory, checkPage, contrastIssues } from "./validate"

/**
 * Keeps site content in one JSON file. It suits a single server and stands in for the
 * Spring Boot content API; only this file and the API routes change when that arrives.
 */
export const DATA_DIR = process.env.DATA_DIR ?? path.join(process.cwd(), "data")
const FILE = path.join(DATA_DIR, "site.json")
const KEEP_VERSIONS = 20
const KEEP_AUDIT = 200

/** Built once per process, so the starting content is stable until the first change is saved. */
const seeded: Site = (() => {
  const page = <T>(data: T): Page<T> => ({
    draft: data,
    published: data,
    versions: [{ id: "start", at: new Date().toISOString(), by: "Starting content", data }],
  })
  return { home: page(seedHome), categories: seedCategories.map(page), audit: [] }
})()

async function load(): Promise<Site> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as Site
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error
    return structuredClone(seeded)
  }
}

/** Writes beside the real file, then swaps it in, so a crash never leaves half a file. */
async function save(site: Site) {
  await mkdir(DATA_DIR, { recursive: true })
  const temp = `${FILE}.${randomUUID()}.tmp`
  await writeFile(temp, JSON.stringify(site, null, 2))
  await rename(temp, FILE)
}

/** Runs changes one at a time so two saves cannot overwrite each other. */
const shared = globalThis as unknown as { siteQueue?: Promise<unknown> }
function change<T>(work: (site: Site) => T): Promise<T> {
  const next = (shared.siteQueue ?? Promise.resolve()).then(async () => {
    const site = await load()
    const result = work(site)
    await save(site)
    return result
  })
  shared.siteQueue = next.catch(() => undefined)
  return next
}

export class ContentError extends Error {
  constructor(message: string, readonly status: number, readonly issues: Issue[] = []) {
    super(message)
  }
}

function find(site: Site, key: string): Page<Home | Category> {
  const page = key === "home" ? site.home : site.categories.find((c) => c.draft.slug === key)
  if (!page) throw new ContentError("That page does not exist.", 404)
  return page as Page<Home | Category>
}

function log(site: Site, by: string, action: string, page: string) {
  site.audit = [{ at: new Date().toISOString(), by, action, page }, ...site.audit].slice(0, KEEP_AUDIT)
}

export const getSite = load

export async function getHome(): Promise<Home> {
  const { home } = await load()
  return home.published ?? home.draft
}

/** Published, visible categories only. Drafts never leave the admin routes. */
export async function getCategories(): Promise<Category[]> {
  const { categories } = await load()
  return categories.flatMap((c) => (c.published?.visible ? [c.published] : []))
}

export async function getCategory(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug)
}

export async function getPage(key: string) {
  return find(await load(), key)
}

function checkDraft(key: string, input: unknown) {
  const { value, issues } = checkPage(key, input)
  if ("slug" in value && value.slug !== key) issues.push({ field: "slug", message: "The page address cannot change." })
  if (issues.length) throw new ContentError("Some fields need fixing first.", 422, issues)
  return value
}

export async function saveDraft(key: string, input: unknown, by: string) {
  const value = checkDraft(key, input)
  return change((site) => {
    find(site, key).draft = value
    log(site, by, "Saved draft", key)
  })
}

/** Saves and publishes exactly what the admin is looking at. */
export async function publish(key: string, input: unknown, by: string) {
  const value = checkDraft(key, input)
  const issues = contrastIssues(value.theme)
  if (issues.length) throw new ContentError("Some text would be hard to read, so this was not published.", 422, issues)
  return change((site) => {
    const page = find(site, key)
    page.draft = value
    page.published = value
    page.versions = [{ id: randomUUID(), at: new Date().toISOString(), by, data: value }, ...page.versions].slice(0, KEEP_VERSIONS)
    log(site, by, "Published", key)
    return page.versions
  })
}

/** Loads an old version into the draft. The live page stays as it is until someone publishes. */
export function restore(key: string, versionId: string, by: string) {
  return change((site) => {
    const page = find(site, key)
    const version = page.versions.find((v) => v.id === versionId)
    if (!version) throw new ContentError("That version is no longer kept.", 404)
    page.draft = version.data
    log(site, by, "Restored a version to draft", key)
    return page.draft
  })
}

export async function createCategory(name: string, by: string) {
  const slug = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
  const { value, issues } = checkCategory({
    ...seedCategories[1],
    slug,
    name,
    tagline: "Add a short tagline",
    description: "Say what shoppers will find in this category.",
    visible: false,
    subcategories: [],
  })
  if (issues.length) throw new ContentError(issues[0].message, 422, issues)
  return change((site) => {
    if (site.categories.some((c) => c.draft.slug === slug)) throw new ContentError("A category with that name already exists.", 409)
    site.categories.push({ draft: value, published: null, versions: [] })
    log(site, by, "Created category", slug)
    return slug
  })
}
