import type { Project } from "../../data/projects"
import { site } from "../../data/site"
import { useReducedMotion } from "../../hooks/useReducedMotion"
import type { Filter } from "./catalog"
import heading from "./heading.module.css"
import styles from "./HomePage.module.css"
import { ProjectCard } from "./ProjectCard"

const copy = site.projectsPage

interface HomePageProps {
  projects: Project[]
  filter: Filter
  onOpen: (slug: string) => void
  onShowAll: () => void
}

/** Home: the filter's name and count, then a 2-column card grid. Filters live in the task pane. */
export function HomePage({ projects, filter, onOpen, onShowAll }: HomePageProps) {
  const reducedMotion = useReducedMotion()
  const count = projects.length === 1 ? copy.count.one : copy.count.other.replace("{count}", String(projects.length))

  return (
    <section className={styles.results} aria-label={copy.heading}>
      <div className={heading.rule}>
        <h3 className={heading.heading} tabIndex={-1} data-page-heading>
          {copy.filters[filter]}
        </h3>
        <p className={heading.muted}>
          {count}
          {/* No hover preview under reduced motion, so no hint either. */}
          {!reducedMotion && projects.length > 0 && ` · ${copy.hoverHint}`}
        </p>
      </div>
      {projects.length > 0 ? (
        <ul className={styles.grid}>
          {projects.map((p) => (
            <li key={p.slug}>
              <ProjectCard project={p} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>{copy.empty}</p>
          <button type="button" className={styles.showAll} onClick={onShowAll}>
            {copy.showAll}
          </button>
        </div>
      )}
    </section>
  )
}
