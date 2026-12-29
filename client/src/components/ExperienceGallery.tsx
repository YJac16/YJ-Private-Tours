import { useCallback, useEffect, useRef, useState } from 'react'
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi'

export type GalleryPhoto = { src: string; alt: string }

/** Small WebP versions of the experience hero photos (public/opt), used for the first slide. */
const OPT_HEROES = new Set([
  'chapmans-peak',
  'cape-point',
  'bo-kaap',
  'camps-bay-cape-town',
  'unsplash-franschhoek-vineyard-mountains',
  'hermanus-cliff-path-coast',
])

function optSrcSet(src: string): { src: string; srcSet: string } | null {
  const m = src.match(/^\/experiences\/([a-z0-9-]+)\.jpg$/)
  if (!m || !OPT_HEROES.has(m[1])) return null
  const widths = m[1] === 'camps-bay-cape-town' ? [480, 800] : [480, 800, 1200]
  return {
    src: `/opt/${m[1]}-800.webp`,
    srcSet: widths.map((w) => `/opt/${m[1]}-${w}.webp ${w}w`).join(', '),
  }
}

/**
 * One swipeable photo gallery per experience page.
 * Native horizontal scroll with scroll-snap (no carousel library, no autoplay).
 * Only the first photo loads up front; the next photo is prepared once the
 * gallery is on screen, and later photos load as the visitor swipes towards them.
 */
export default function ExperienceGallery({
  photos,
  label,
}: {
  photos: GalleryPhoto[]
  label: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  // Highest slide index allowed to load. Starts at 0: only the first photo loads up front.
  const [loadUpTo, setLoadUpTo] = useState(0)
  const count = photos.length
  const photoKey = photos.map((p) => p.src).join('|')

  // Catalog data can replace the photo list after first paint; always start on photo 1.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    if (track.scrollLeft !== 0) {
      // The scroll handler updates the counter and loaded slides.
      track.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [photoKey])

  const slideWidth = () => {
    const track = trackRef.current
    const first = track?.firstElementChild as HTMLElement | null
    if (!track || !first) return 1
    const gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0
    return first.getBoundingClientRect().width + gap
  }

  const goTo = useCallback(
    (next: number) => {
      const track = trackRef.current
      if (!track) return
      const clamped = Math.max(0, Math.min(count - 1, next))
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      track.scrollTo({
        left: clamped * slideWidth(),
        behavior: reduce ? 'auto' : 'smooth',
      })
      setLoadUpTo((v) => Math.max(v, clamped + 1))
    },
    [count]
  )

  const onScroll = () => {
    const track = trackRef.current
    if (!track) return
    const i = Math.max(0, Math.min(count - 1, Math.round(track.scrollLeft / slideWidth())))
    if (i !== index) {
      setIndex(i)
      // Load the current photo and the one after it.
      setLoadUpTo((v) => Math.max(v, i + 1))
    }
  }

  if (count === 0) return null

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label} photos`}
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault()
            goTo(index + 1)
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault()
            goTo(index - 1)
          } else if (e.key === 'Home') {
            e.preventDefault()
            goTo(0)
          } else if (e.key === 'End') {
            e.preventDefault()
            goTo(count - 1)
          }
        }}
        tabIndex={0}
        aria-label={`${label} photo gallery. Use the left and right arrow keys to change photo.`}
        className="kc-gallery-track flex gap-3 overflow-x-auto snap-x snap-mandatory rounded-[20px] md:rounded-[28px] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 focus-visible:ring-offset-brand-cream"
      >
        {photos.map((photo, i) => (
          <div
            key={photo.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`Photo ${i + 1} of ${count}`}
            className="relative shrink-0 w-full snap-center aspect-16/10 md:aspect-[5/4] overflow-hidden rounded-[20px] md:rounded-[28px] bg-brand-cream-dark/40"
          >
            {i <= loadUpTo ? (
              <img
                src={(i === 0 && optSrcSet(photo.src)?.src) || photo.src}
                srcSet={(i === 0 && optSrcSet(photo.src)?.srcSet) || undefined}
                sizes={i === 0 ? '(min-width: 768px) 52vw, 92vw' : undefined}
                alt={photo.alt}
                width={1200}
                height={800}
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'low'}
                decoding="async"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : null}
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            aria-label="Previous photo"
            className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-white/95 text-brand-green shadow-md border border-[#DDD7C9] hover:bg-white disabled:opacity-40 disabled:cursor-default"
          >
            <HiChevronLeft className="text-2xl" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index === count - 1}
            aria-label="Next photo"
            className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-white/95 text-brand-green shadow-md border border-[#DDD7C9] hover:bg-white disabled:opacity-40 disabled:cursor-default"
          >
            <HiChevronRight className="text-2xl" aria-hidden />
          </button>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5" aria-hidden>
              {photos.map((photo, i) => (
                <span
                  key={photo.src}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? 'w-5 bg-brand-green' : 'w-2 bg-brand-green/30'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm font-medium text-[#4C5846] tabular-nums" aria-live="polite">
              {index + 1} / {count}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
