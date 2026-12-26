"use client"
import Link from "next/link"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { themeVars } from "@/lib/content/theme"
import type { Category, Home, Theme } from "@/lib/content/types"
import { Photo } from "./photo"
import { SharedPhoto } from "./shared-photo"

/** Long enough that sweeping the mouse across the doors does not flash through every theme. */
const SETTLE = 110

export function HomeStage({ home, categories, header }: { home: Home; categories: Category[]; header: ReactNode }) {
  const [active, setActive] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const doors = useRef<HTMLDivElement>(null)

  const show = (slug: string | null) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setActive(slug), SETTLE)
  }

  // Touch screens have no hover, so there the door scrolled near the top sets the theme.
  useEffect(() => {
    const row = doors.current
    if (!row || !window.matchMedia("(hover: none), (max-width: 63.99rem)").matches) return
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        const slug = (entry.target as HTMLElement).dataset.slug!
        if (entry.isIntersecting) setActive(slug)
        else setActive((current) => (current === slug ? null : current))
      }),
      { rootMargin: "-30% 0px -66% 0px" },
    )
    row.querySelectorAll("[data-slug]").forEach((door) => observer.observe(door))
    return () => observer.disconnect()
  }, [categories])

  useEffect(() => () => clearTimeout(timer.current), [])

  const theme = categories.find((c) => c.slug === active)?.theme ?? home.theme

  return (
    <div className="theme theme-fade" style={themeVars(theme)}>
      {header}
      <section className="mx-auto max-w-[90rem] px-4 pb-10 pt-10 lg:px-8 lg:pt-14">
        <div className="stack" style={{ minHeight: "clamp(10rem, 14vw, 12rem)" }}>
          <div data-on={active === null}>
            <h1 className="display size-stage" style={fontOnly(home)}>{home.headline}</h1>
            <p className="mt-5 max-w-xl text-lg text-quiet">{home.intro}</p>
          </div>
          {categories.map((c) => (
            <div key={c.slug} data-on={active === c.slug} aria-hidden>
              <p className="display size-stage" style={fontOnly(c)}>{c.tagline}</p>
              <p className="mt-5 max-w-xl text-lg text-quiet">{c.description}</p>
            </div>
          ))}
        </div>
        <div
          ref={doors}
          className="doors mt-8"
          onPointerLeave={(e) => e.pointerType === "mouse" && show(null)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && show(null)}
        >
          {categories.map((c, i) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              data-slug={c.slug}
              data-active={active === c.slug}
              className="tile door"
              onPointerEnter={(e) => e.pointerType === "mouse" && show(c.slug)}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && show(c.slug)}
            >
              <SharedPhoto name={`category-${c.slug}`}>
                <Photo src={c.image} alt="" sizes="(min-width: 64rem) 36vw, 100vw" priority={i < 9} />
              </SharedPhoto>
              <span className="tile-text">
                <span className="display block" style={{ ...fontOnly(c), "--size": "var(--door-name)" } as React.CSSProperties}>{c.name}</span>
                <span className="door-more mt-1.5 block truncate text-sm">{c.subcategories.map((s) => s.name).join(", ")}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

/** A page's lettering without its colours, which belong to whichever theme is showing. */
function fontOnly({ theme }: { theme: Theme }) {
  const vars = themeVars(theme) as Record<string, string | number>
  return Object.fromEntries(Object.entries(vars).filter(([name]) => name.startsWith("--display"))) as React.CSSProperties
}
