import "server-only"
import { randomBytes } from "node:crypto"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { imageSize } from "image-size"
import { ContentError, DATA_DIR } from "./content/store"

const DIR = path.join(DATA_DIR, "uploads")
export const MAX_BYTES = 8 * 1024 * 1024
/** Banners fill wide screens, and a smaller photo would look soft there. */
export const MIN_WIDTH = 1600

const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const
type Extension = keyof typeof TYPES

/** Reads the file itself, not its name or claimed type. SVG is refused because it can carry scripts. */
export async function saveUpload(file: File) {
  if (file.size > MAX_BYTES) throw new ContentError("That photo is over 8 MB. Choose a smaller file.", 413)
  const bytes = new Uint8Array(await file.arrayBuffer())
  let info: ReturnType<typeof imageSize>
  try {
    info = imageSize(bytes)
  } catch {
    throw new ContentError("That file is not a photo we can read. Use JPG, PNG or WebP.", 415)
  }
  if (!info.type || !(info.type in TYPES)) throw new ContentError("Use a JPG, PNG or WebP photo.", 415)
  // Phone photos are often stored sideways with a rotation flag.
  const width = (info.orientation ?? 1) >= 5 ? info.height : info.width
  if (width < MIN_WIDTH) {
    throw new ContentError(`That photo is ${width} pixels wide and would look blurry. Use one at least ${MIN_WIDTH} pixels wide.`, 422)
  }
  const name = `${randomBytes(16).toString("hex")}.${info.type as Extension}`
  await mkdir(DIR, { recursive: true })
  await writeFile(path.join(DIR, name), bytes)
  return `/uploads/${name}`
}

export async function readUpload(name: string) {
  const match = /^[a-f0-9]{32}\.(jpg|png|webp)$/.exec(name)
  if (!match) return null
  try {
    return { bytes: new Uint8Array(await readFile(path.join(DIR, name))), type: TYPES[match[1] as Extension] }
  } catch {
    return null
  }
}
