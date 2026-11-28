import type { ReactNode } from "react"
import { AllIcon, CloudIcon, ServerIcon, SparkIcon, TrophyIcon } from "../../assets/icons/SiteIcons"
import type { IconProps } from "../../assets/icons/types"
import type { Project } from "../../data/projects"
import { site } from "../../data/site"
import { FILTERS, mediaCount, thumbnail, type Filter } from "./catalog"
import styles from "./HomePage.module.css"
import { inWindowClick } from "./inWindowClick"
import { DraftTag } from "./ProjectPage"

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

function badge(project: Project) {
  const { kind, count } = mediaCount(project)
  const word = kind === "video" ? copy.media.video : count === 1 ? copy.media.image : copy.media.images
  return `${count} ${word}`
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
            {projects.map((p) => {
              const thumb = thumbnail(p)
              return (
                <li key={p.slug}>
                  <a
                    href={`#/projects/${p.slug}`}
                    className={styles.card}
                    data-status={`${copy.address}/${p.slug}`}
                    onClick={(e) => inWindowClick(e, () => onOpen(p.slug))}
                  >
                    <span className={styles.thumb} style={{ backgroundColor: p.backdrop }}>
                      {thumb && (
                        <img src={thumb} alt="" width={800} height={500} loading="lazy" decoding="async" className={styles.thumbImage} />
                      )}
                      <span className={styles.badge}>{badge(p)}</span>
                    </span>
                    <span className={styles.meta}>
                      <span className={styles.avatar} style={{ backgroundColor: p.backdrop }} aria-hidden="true">
                        {p.name.charAt(0)}
                      </span>
                      <span className={styles.text}>
                        <span className={styles.cardTitle}>
                          {p.name}
                          {p.draft && <DraftTag />}
                        </span>
                        <span className={styles.category}>{p.categories.map((c) => copy.filters[c]).join(" • ")}</span>
                        {p.highlight && <span className={styles.highlight}>{p.highlight}</span>}
                      </span>
                    </span>
                  </a>
                </li>
              )
            })}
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
