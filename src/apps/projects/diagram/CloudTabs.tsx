import { useId, useRef, useState, type KeyboardEvent } from "react"
import type { CloudView } from "../../../data/projects"
import { site } from "../../../data/site"
import styles from "../ProjectPage.module.css"
import { Prose } from "../Prose"
import { ArchitectureDiagram } from "./ArchitectureDiagram"

const copy = site.projectsPage

function ViewContent({ view }: { view: CloudView }) {
  return (
    <>
      <h5 className={styles.viewTitle}>{view.title}</h5>
      <ArchitectureDiagram view={view} />
      <p className={styles.viewCaption}>
        <Prose text={view.caption} />
      </p>
      {view.note && (
        <p className={styles.note}>
          <Prose text={view.note} />
        </p>
      )}
    </>
  )
}

/**
 * Deployment views. Several views get a segmented control built as an ARIA tablist
 * (arrows, Home and End move between tabs); a single view renders on its own.
 */
export function CloudTabs({ views }: { views: CloudView[] }) {
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const baseId = useId()

  if (views.length === 1) return <ViewContent view={views[0]!} />

  function onKeyDown(event: KeyboardEvent) {
    const last = views.length - 1
    const keys: Record<string, number> = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <>
      <div role="tablist" aria-label={copy.tabsLabel} onKeyDown={onKeyDown} className={styles.tabs}>
        {views.map((view, i) => (
          <button
            key={view.id}
            ref={(el) => {
              tabs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${view.id}`}
            aria-selected={i === active}
            aria-controls={`${baseId}-panel-${view.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={styles.tab}
          >
            {view.tabLabel}
          </button>
        ))}
      </div>
      {views.map((view, i) => (
        <div
          key={view.id}
          role="tabpanel"
          id={`${baseId}-panel-${view.id}`}
          aria-labelledby={`${baseId}-tab-${view.id}`}
          hidden={i !== active}
          tabIndex={0}
          className={styles.tabPanel}
        >
          <ViewContent view={view} />
        </div>
      ))}
    </>
  )
}
