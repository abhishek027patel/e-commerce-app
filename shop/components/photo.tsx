const WIDTHS = [480, 800, 1200, 1600, 2400]

/** Unsplash resizes on request, so each screen downloads a sharp photo that is no bigger than it needs. */
function sized(src: string, width: number) {
  const url = new URL(src)
  url.search = new URLSearchParams({ w: String(width), q: "82", auto: "format", fit: "max" }).toString()
  return url.toString()
}

interface PhotoProps {
  src: string
  alt: string
  /** How wide the photo appears, in the same format as the img `sizes` attribute. */
  sizes: string
  priority?: boolean
  className?: string
}

export function Photo({ src, alt, sizes, priority, className }: PhotoProps) {
  if (!src) return null
  const remote = src.startsWith("https://images.unsplash.com/")
  return (
    <img
      src={remote ? sized(src, 1200) : src}
      srcSet={remote ? WIDTHS.map((w) => `${sized(src, w)} ${w}w`).join(", ") : undefined}
      sizes={remote ? sizes : undefined}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
    />
  )
}
