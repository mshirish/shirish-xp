import { useEffect, useRef, useState } from "react"
import type { Project } from "../../data/projects"
import { site } from "../../data/site"
import { useReducedMotion } from "../../hooks/useReducedMotion"
import { ProjectBanner } from "./banner/ProjectBanner"
import { mediaCounts } from "./catalog"
import styles from "./HomePage.module.css"
import { inWindowClick } from "./inWindowClick"
import { DraftTag } from "./ProjectPage"

const copy = site.projectsPage

function badges(project: Project): string[] {
  const { videos, images } = mediaCounts(project)
  const out: string[] = []
  if (videos) out.push(`${videos} ${copy.media.video}`)
  if (images) out.push(`${images} ${images === 1 ? copy.media.image : copy.media.images}`)
  return out
}

/**
 * A card on the My Projects home page: the banner with its media badges, then the name and
 * categories. On hover or keyboard focus the video fades in over the banner, muted and looping,
 * and fades back out when the pointer or focus leaves. Nothing loads until then (preload="none").
 * With reduced motion the banner stays.
 */
export function ProjectCard({ project, onOpen }: { project: Project; onOpen: (slug: string) => void }) {
  const reducedMotion = useReducedMotion()
  const [active, setActive] = useState(false)
  const [playing, setPlaying] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const video = reducedMotion ? undefined : project.video

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    if (active) {
      el.muted = true
      el.play().catch(() => {
        // Autoplay refused or the file can't play: the banner simply stays.
      })
    } else {
      el.pause()
    }
  }, [active])

  return (
    <a
      href={`#/projects/${project.slug}`}
      className={styles.card}
      data-status={`${copy.address}/${project.slug}`}
      onClick={(e) => inWindowClick(e, () => onOpen(project.slug))}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      <ProjectBanner project={project} className={styles.thumb}>
        {video && (
          <video
            ref={videoRef}
            className={styles.cardVideo}
            data-visible={(active && playing) || undefined}
            src={video.src}
            preload="none"
            muted
            loop
            playsInline
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        )}
        <span className={styles.badges}>
          {badges(project).map((b) => (
            <span key={b} className={styles.badge}>
              {b}
            </span>
          ))}
        </span>
      </ProjectBanner>
      <span className={styles.text}>
        <span className={styles.cardTitle}>
          {project.name}
          {project.draft && <DraftTag />}
        </span>
        <span className={styles.category}>{project.categories.map((c) => copy.filters[c]).join(" • ")}</span>
        {project.highlight && <span className={styles.highlight}>{project.highlight}</span>}
      </span>
    </a>
  )
}
