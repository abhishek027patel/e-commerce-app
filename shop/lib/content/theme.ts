import type { CSSProperties } from "react"
import { isHex, mix, readableOn } from "./color"
import type { FontId, Theme } from "./types"

/** `scale` evens out sizes, since condensed fonts look smaller than wide ones. */
export const FONTS: Record<FontId, { label: string; stack: string; weight: number; tracking: string; scale: number }> = {
  instrument: { label: "Instrument Sans, plain and clear", stack: "'Instrument Sans Variable', sans-serif", weight: 650, tracking: "-0.035em", scale: 1 },
  grotesk: { label: "Space Grotesk, technical", stack: "'Space Grotesk Variable', sans-serif", weight: 500, tracking: "-0.045em", scale: 1 },
  chakra: { label: "Chakra Petch, angular", stack: "'Chakra Petch', sans-serif", weight: 700, tracking: "-0.03em", scale: 1 },
  fraunces: { label: "Fraunces, warm serif", stack: "'Fraunces Variable', serif", weight: 450, tracking: "-0.03em", scale: 1 },
  italiana: { label: "Italiana, fine and elegant", stack: "'Italiana', serif", weight: 400, tracking: "-0.01em", scale: 1.1 },
  barlow: { label: "Barlow Condensed, sporty", stack: "'Barlow Condensed', sans-serif", weight: 700, tracking: "-0.02em", scale: 1.24 },
  newsreader: { label: "Newsreader, bookish", stack: "'Newsreader Variable', serif", weight: 450, tracking: "-0.03em", scale: 1.06 },
  baloo: { label: "Baloo 2, rounded and friendly", stack: "'Baloo 2 Variable', sans-serif", weight: 750, tracking: "-0.03em", scale: 1.04 },
  saira: { label: "Saira Condensed, mechanical", stack: "'Saira Condensed', sans-serif", weight: 600, tracking: "-0.01em", scale: 1.2 },
  bodoni: { label: "Bodoni Moda, high fashion", stack: "'Bodoni Moda Variable', serif", weight: 450, tracking: "-0.035em", scale: 1 },
}

const CORNER = { sharp: "0px", soft: "10px", round: "28px" }
const SPEED = { calm: "620ms", standard: "440ms", lively: "300ms" }

/** Text on accent, quiet text and borders are worked out here so an admin cannot get them wrong. */
export function themeVars(theme: Theme): CSSProperties {
  const font = FONTS[theme.font]
  // A half-typed colour in the editor must not break the preview.
  const hex = (value: string, fallback: string) => (isHex(value) ? value : fallback)
  const background = hex(theme.background, "#ffffff")
  const foreground = hex(theme.foreground, "#000000")
  const accent = hex(theme.accent, foreground)
  return {
    "--background": background,
    "--surface": hex(theme.surface, background),
    "--foreground": foreground,
    "--quiet": mix(foreground, background, 0.78),
    "--line": mix(foreground, background, 0.2),
    "--accent": accent,
    "--on-accent": readableOn(accent),
    "--display": font.stack,
    "--display-weight": font.weight,
    "--display-tracking": font.tracking,
    "--display-scale": font.scale,
    "--corner": CORNER[theme.corners],
    "--speed": SPEED[theme.motion],
  } as CSSProperties
}
