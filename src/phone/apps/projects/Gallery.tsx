import type { MediaSlide } from "../../../features/projects/catalog"
import styles from "./ProjectsApp.module.css"

/**
 * A horizontal swipe gallery: one image per screen width, snapping, with its caption.
 * The strip is a focusable region, so arrow keys scroll it too.
 */
export function Gallery({ slides, label }: { slides: readonly MediaSlide[]; label: string }) {
  return (
    <ul className={styles.gallery} tabIndex={0} aria-label={label}>
      {slides.map((slide) => (
        <li key={slide.src} className={styles.slide}>
          <img
            src={slide.src}
            alt={slide.alt}
            width={slide.width}
            height={slide.height}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          {slide.caption && <p className={styles.slideCaption}>{slide.caption}</p>}
        </li>
      ))}
    </ul>
  )
}
