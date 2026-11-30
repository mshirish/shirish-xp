import type { ReactNode } from "react"
import { AllIcon, CloudIcon, ServerIcon, SparkIcon, TrophyIcon } from "../../assets/icons/SiteIcons"
import type { IconProps } from "../../assets/icons/types"
import type { Project } from "../../data/projects"
import { site } from "../../data/site"
import { FILTERS, type Filter } from "./catalog"
import styles from "./HomePage.module.css"
import { ProjectCard } from "./ProjectCard"

const copy = site.projectsPage

const FILTER_ICONS: Record<Filter, (p: IconProps) => ReactNode> = {
  all: AllIcon,
  cloud: CloudIcon,
  backend: ServerIcon,
  ai: SparkIcon,
  hackathon: TrophyIcon,
}

interface HomePageProps {
  projects: Project[]
  filter: Filter
  onFilter: (filter: Filter) => void
  onOpen: (slug: string) => void
  onShowAll: () => void
}

/** Home: filter list on the left, 2-column card grid on the right. */
export function HomePage({ projects, filter, onFilter, onOpen, onShowAll }: HomePageProps) {
  return (
    <div className={styles.home}>
      <nav className={styles.filters} aria-label={copy.filtersLabel}>
        <ul>
          {FILTERS.map((f) => {
            const Icon = FILTER_ICONS[f]
            return (
              <li key={f}>
                <button type="button" className={styles.filter} aria-pressed={filter === f} onClick={() => onFilter(f)}>
                  <Icon size={18} />
                  {copy.filters[f]}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <section className={styles.results} aria-labelledby="projects-home-heading">
        <h3 id="projects-home-heading" className="visually-hidden" tabIndex={-1} data-page-heading>
          {copy.heading}
        </h3>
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
    </div>
  )
}
