const HEX = /^#[0-9a-f]{6}$/i

export const isHex = (value: unknown): value is string => typeof value === "string" && HEX.test(value)

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio, from 1 (same colour) to 21 (black on white). */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Mixes `amount` (0 to 1) of `a` into `b`. */
export function mix(a: string, b: string, amount: number) {
  const from = channels(a)
  const to = channels(b)
  return "#" + from.map((c, i) => Math.round(c * amount + to[i] * (1 - amount)).toString(16).padStart(2, "0")).join("")
}

/** Black or white, whichever is easier to read on the given colour. */
export const readableOn = (hex: string) => (contrast(hex, "#ffffff") >= contrast(hex, "#000000") ? "#ffffff" : "#000000")
