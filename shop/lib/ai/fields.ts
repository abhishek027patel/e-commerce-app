import type { Category, Home } from "@/lib/content/types"

/** Reads and writes page settings by path, such as `theme.accent` or `subcategories.0.name`. */
export function getField(page: Home | Category, field: string): string {
  return String(field.split(".").reduce<any>((value, key) => value?.[key], page) ?? "")
}

/** Returns a changed copy. The page passed in is left alone. */
export function setField<T extends Home | Category>(page: T, field: string, value: unknown): T {
  const copy = structuredClone(page)
  const keys = field.split(".")
  const last = keys.pop()!
  const target = keys.reduce<any>((node, key) => node[key], copy)
  target[last] = value
  return copy
}
