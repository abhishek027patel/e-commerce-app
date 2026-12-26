import type { ReactNode } from "react"
import type { Category } from "@/lib/content/types"
import { Photo } from "./photo"

type Frame = (photo: ReactNode) => ReactNode

/** Four banner designs. A category picks one, and the admin preview draws the same component. */
export function CategoryHero({ category, frame = (photo) => photo, action }: { category: Category; frame?: Frame; action?: ReactNode }) {
  const { name, tagline, description, image, imageAlt, theme } = category
  const photo = (sizes: string, className: string) => frame(<Photo src={image} alt={imageAlt} sizes={sizes} priority className={className} />)

  if (theme.layout === "immersive") {
    return (
      <section className="relative isolate flex min-h-[38rem] items-end overflow-hidden">
        {photo("100vw", "absolute inset-0 -z-20 size-full object-cover")}
        <div className="absolute inset-0 -z-10" style={{ background: "linear-gradient(to top, var(--background) 4%, color-mix(in srgb, var(--background) 72%, transparent) 38%, transparent 78%), linear-gradient(to right, color-mix(in srgb, var(--background) 78%, transparent), transparent 70%)" }} />
        <div className="mx-auto w-full max-w-[90rem] px-4 pb-14 pt-40 lg:px-8">
          <h1 className="display size-hero">{name}</h1>
          <p className="mt-4 text-2xl font-medium text-accent">{tagline}</p>
          <p className="mt-3 max-w-lg text-lg">{description}</p>
          {action && <div className="mt-8">{action}</div>}
        </div>
      </section>
    )
  }

  if (theme.layout === "editorial") {
    return (
      <section className="mx-auto max-w-[90rem] px-4 pb-6 pt-12 lg:px-8 lg:pt-16">
        <h1 className="display size-hero">{name}</h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_2.6fr] lg:items-end lg:gap-12">
          <div className="order-2 lg:order-1">
            <p className="display size-card text-accent">{tagline}</p>
            <p className="mt-4 text-lg text-quiet">{description}</p>
            {action && <div className="mt-8">{action}</div>}
          </div>
          <div className="order-1 h-80 overflow-hidden rounded-theme lg:order-2 lg:h-[30rem]">
            {photo("(min-width: 64rem) 66vw, 100vw", "size-full object-cover")}
          </div>
        </div>
      </section>
    )
  }

  if (theme.layout === "playful") {
    return (
      <section className="overflow-hidden px-4 pt-12 text-center lg:pt-16">
        <h1 className="display size-hero">{name}</h1>
        <p className="mx-auto mt-4 max-w-xl text-xl">{description}</p>
        {action && <div className="mt-7">{action}</div>}
        <div className="mx-auto mt-10 h-72 max-w-5xl overflow-hidden rounded-t-[50vw] border-[10px] border-b-0 border-surface lg:h-[27rem]">
          {photo("(min-width: 64rem) 64rem, 100vw", "size-full object-cover")}
        </div>
        <p className="display size-section tone -mx-4 px-4 py-5 text-accent">{tagline}</p>
      </section>
    )
  }

  return (
    <section className="grid lg:min-h-[36rem] lg:grid-cols-[5fr_6fr]">
      <div className="flex flex-col justify-center px-4 py-14 lg:py-20 lg:pl-[max(2rem,calc((100vw-90rem)/2+2rem))] lg:pr-12">
        <h1 className="display size-hero" style={{ "--size": "clamp(3rem, 6.6vw, 6.2rem)" } as React.CSSProperties}>{name}</h1>
        <p className="mt-5 text-2xl font-medium text-accent">{tagline}</p>
        <p className="mt-3 max-w-md text-lg text-quiet">{description}</p>
        {action && <div className="mt-8">{action}</div>}
      </div>
      <div className="h-80 overflow-hidden lg:h-auto lg:rounded-l-theme">
        {photo("(min-width: 64rem) 55vw, 100vw", "size-full object-cover")}
      </div>
    </section>
  )
}
