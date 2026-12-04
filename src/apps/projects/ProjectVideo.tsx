import { useEffect, useRef, useState } from "react"
import type { Project } from "../../data/projects"
import { site } from "../../data/site"
import { useReducedMotion } from "../../hooks/useReducedMotion"
import { ProjectBanner } from "./banner/ProjectBanner"
import styles from "./ProjectPage.module.css"

const copy = site.projectsPage

type Video = NonNullable<Project["video"]>

/**
 * The project page's primary media. The banner stands in the video's place until the video
 * can play, then the video shows with its controls. It autoplays once, muted (not with reduced
 * motion), never loops, and the banner returns when it ends. Only this project's video loads
 * (preload="metadata"). It pauses when `paused` turns true (window minimized); closing the
 * window or opening another project unmounts it.
 */
export function ProjectVideo({ project, video, paused }: { project: Project; video: Video; paused: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reducedMotion = useReducedMotion()
  // Decided once, on mount: turning reduced motion off later doesn't start the video.
  const autoplay = useRef(!reducedMotion)
  // The banner shows until the video is playing, and again after it ends.
  const [showBanner, setShowBanner] = useState(true)

  const play = () => {
    const el = ref.current
    if (!el) return
    if (el.ended) el.currentTime = 0
    el.play().catch(() => setShowBanner(true))
  }

  // Autoplay once, on mount, muted. Reduced motion: wait for the visitor.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.muted = true
    if (!autoplay.current) return
    el.play().catch(() => setShowBanner(true))
  }, [])

  useEffect(() => {
    if (paused) ref.current?.pause()
  }, [paused])

  return (
    <figure className={styles.media}>
      <ProjectBanner project={project} className={styles.mediaFrame}>
        <video
          ref={ref}
          className={styles.video}
          data-hidden={showBanner || undefined}
          src={video.src}
          aria-label={video.description}
          preload="metadata"
          controls
          muted
          playsInline
          disablePictureInPicture
          // Sound control: browsers show the volume button only when the file has an audio
          // track, and only CartTweak's does (`hasAudio`); the encoder drops silent tracks.
          controlsList="nodownload noplaybackrate"
          onPlaying={() => setShowBanner(false)}
          onEnded={() => setShowBanner(true)}
        />
        {showBanner && (
          <button
            type="button"
            className={styles.playButton}
            onClick={play}
            aria-label={`${copy.media.play}: ${video.description}`}
          >
            <svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true" focusable="false">
              <circle cx="24" cy="24" r="23" fill="rgb(0 0 0 / 0.6)" />
              <path d="M19 15.5v17l14-8.5z" fill="#fff" />
            </svg>
          </button>
        )}
      </ProjectBanner>
      <figcaption className={styles.galleryCaption}>{video.note}</figcaption>
    </figure>
  )
}
