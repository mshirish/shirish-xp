import { useState, type KeyboardEvent } from "react"
import { ChevronIcon } from "../../assets/icons/SiteIcons"
import { site } from "../../data/site"
import { ExternalLink } from "../../os/links/ExternalLink"
import type { MediaSlide } from "../../features/projects/catalog"
import styles from "./ProjectPage.module.css"

const copy = site.projectsPage.media

/**
 * One image at a time with Previous/Next arrows, a caption and a counter. Left and Right
 * arrow keys work anywhere inside. Clicking the image opens it full size in a new tab.
 * Give it a `key` per project so it starts at the first image.
 */
export function Gallery({ slides, label }: { slides: MediaSlide[]; label: string }) {
  const [index, setIndex] = useState(0)
  const slide = slides[index]
  if (!slide) return null
  const many = slides.length > 1
  const step = (delta: number) => setIndex((i) => (i + delta + slides.length) % slides.length)

  const onKeyDown = (e: KeyboardEvent) => {
    if (!many || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return
    e.preventDefault()
    step(e.key === "ArrowLeft" ? -1 : 1)
  }

  return (
    <figure
      className={styles.gallery}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      <div className={styles.mediaBox}>
        <ExternalLink href={slide.src} className={styles.slideLink}>
          <img
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            width={slide.width}
            height={slide.height}
            loading="lazy"
            decoding="async"
            className={styles.slideImage}
          />
          <span className="visually-hidden"> {copy.fullSize}</span>
        </ExternalLink>
        {many && (
          <>
            <button
              type="button"
              className={`${styles.arrow} ${styles.arrowLeft}`}
              aria-label={copy.previous}
              onClick={() => step(-1)}
            >
              <ChevronIcon direction="left" size={22} />
            </button>
            <button
              type="button"
              className={`${styles.arrow} ${styles.arrowRight}`}
              aria-label={copy.next}
              onClick={() => step(1)}
            >
              <ChevronIcon direction="right" size={22} />
            </button>
          </>
        )}
      </div>
      {(slide.caption || many) && (
        <figcaption className={styles.galleryCaption} aria-live="polite">
          <span>{slide.caption}</span>
          {many && (
            <span className={styles.counter}>
              {index + 1} / {slides.length}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  )
}
