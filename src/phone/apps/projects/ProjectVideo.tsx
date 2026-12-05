import { useEffect, useRef, useState } from "react"
import type { Project } from "../../../data/projects"
import { site } from "../../../data/site"
import { formatDuration } from "../../../features/projects/catalog"
import { usePhoneStore } from "../../store/phone"
import { cx } from "../../ui/cx"
import { Banner } from "./Banner"
import styles from "./ProjectsApp.module.css"

const copy = site.projectsPage.media

interface ProjectVideoProps {
  project: Project
  video: NonNullable<Project["video"]>
  /** This screen's stack entry: the video pauses once it's no longer the top screen. */
  entryKey: number
}

/**
 * The project's video in its banner frame. Phones don't autoplay it (it saves data): the banner
 * shows with a play button and the duration; a tap plays it inline with controls. It pauses on
 * back, Home, another app or a hidden page, and the banner returns when it ends.
 */
export function ProjectVideo({ project, video, entryKey }: ProjectVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [duration, setDuration] = useState<number | null>(null)
  const onScreen = usePhoneStore((s) => s.app === "projects" && s.stacks.projects?.at(-1)?.key === entryKey)

  useEffect(() => {
    if (!onScreen) ref.current?.pause()
  }, [onScreen])

  useEffect(() => {
    const el = ref.current
    const onHidden = () => {
      if (document.hidden) el?.pause()
    }
    document.addEventListener("visibilitychange", onHidden)
    return () => {
      document.removeEventListener("visibilitychange", onHidden)
      el?.pause()
    }
  }, [])

  const play = () => {
    setStarted(true)
    ref.current?.play().catch(() => setStarted(false))
  }

  return (
    <figure className={styles.media}>
      <Banner project={project} className={styles.mediaFrame}>
        <video
          ref={ref}
          className={cx(styles.video, started && styles.videoShown)}
          src={video.src}
          // Only the open page asks for metadata (for the duration); nothing plays until a tap.
          preload="metadata"
          playsInline
          controls={started}
          aria-label={video.description}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onEnded={(e) => {
            e.currentTarget.currentTime = 0
            setStarted(false)
          }}
        />
        {!started && (
          <>
            <button
              type="button"
              className={styles.play}
              aria-label={`${copy.play}: ${video.description}`}
              onClick={play}
            >
              <svg width="30" height="34" viewBox="0 0 30 34" aria-hidden="true">
                <path d="M4 3l24 14L4 31z" fill="#fff" />
              </svg>
            </button>
            {duration !== null && Number.isFinite(duration) && (
              <span className={styles.duration} aria-hidden="true">
                {formatDuration(duration)}
              </span>
            )}
          </>
        )}
      </Banner>
      <figcaption className={styles.videoNote}>{video.note}</figcaption>
    </figure>
  )
}
