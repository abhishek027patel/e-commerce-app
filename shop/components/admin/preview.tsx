"use client"
import { useEffect, useRef, useState } from "react"
import { themeVars } from "@/lib/content/theme"
import type { Category, Home } from "@/lib/content/types"
import { CategoryHero } from "../category-hero"
import { Photo } from "../photo"
import { SubcategoryTiles } from "../subcategory-tiles"
import { ThemeScope } from "../theme-scope"

const WIDTH = 1280

/** Draws the real page components at desktop width, then shrinks them to fit beside the form. */
export function Preview({ page }: { page: Home | Category }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ scale: 0.5, height: 500 })

  useEffect(() => {
    const measure = () => {
      const scale = (outer.current?.clientWidth ?? WIDTH) / WIDTH
      setBox({ scale, height: (inner.current?.offsetHeight ?? 0) * scale })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(outer.current!)
    observer.observe(inner.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={outer} className="overflow-hidden rounded-lg border" style={{ height: box.height }} inert aria-label="Preview">
      <div ref={inner} style={{ width: WIDTH, transform: `scale(${box.scale})`, transformOrigin: "0 0" }}>
        <ThemeScope theme={page.theme}>
          {"subcategories" in page ? (
            <>
              <CategoryHero category={page} action={<span className="button">See all products</span>} />
              <div className="px-8 py-12"><SubcategoryTiles category={page} /></div>
            </>
          ) : (
            <>
              <div className="px-8 py-14">
                <p className="text-xl font-bold tracking-tight">{page.storeName}</p>
                <p className="display size-hero mt-10">{page.headline}</p>
                <p className="mt-5 max-w-xl text-lg text-quiet">{page.intro}</p>
                <span className="button mt-8">Button</span>
              </div>
              <div className="relative grid h-[34rem] items-end">
                <Photo src={page.storyImage} alt={page.storyImageAlt} sizes="60vw" className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-transparent" />
                <div className="relative p-8 text-white" style={themeVars(page.theme)}><p className="display size-page">{page.storyTitle}</p><p className="mt-4 max-w-xl text-lg">{page.storyText}</p></div>
              </div>
            </>
          )}
        </ThemeScope>
      </div>
    </div>
  )
}
