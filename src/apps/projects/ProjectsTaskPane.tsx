import { useState } from "react"
import { projects as allProjects, type Project } from "../../data/projects"
import { site } from "../../data/site"
import { LinkButton } from "../../os/richtext/LinkButton"
import { TaskBox, TaskPane } from "../../os/window/explorer/TaskPane"
import { useWindowsStore } from "../../store/windows"
import { appsById, type AppId } from "../registry"
import { FILTERS, filterProjects, type Filter } from "../../features/projects/catalog"
import { inWindowClick } from "./inWindowClick"
import { ExternalLink } from "../../os/links/ExternalLink"
import { PeopleList } from "./links"
import styles from "./ProjectsTaskPane.module.css"

const copy = site.projectsPage
const PLACES: AppId[] = ["about", "resume", "contact"]
/** How many projects each filter shows, before any search. */
const COUNTS = Object.fromEntries(FILTERS.map((f) => [f, filterProjects(allProjects, f, "").length])) as Record<
  Filter,
  number
>

type BoxId = "filter" | "places" | "tasks" | "details"

interface ProjectsTaskPaneProps {
  /** The project page being shown; undefined on the grid and the not-found page. */
  project?: Project
  /** True on the grid (home) page. */
  home: boolean
  filter: Filter
  onFilter: (filter: Filter) => void
  onHome: () => void
}

/**
 * The XP task pane beside the page. The grid gets "Filter projects" and "Other places";
 * a project page gets "Project tasks" and "Details".
 */
export function ProjectsTaskPane({ project, home, filter, onFilter, onHome }: ProjectsTaskPaneProps) {
  const openApp = useWindowsStore((s) => s.open)
  const [open, setOpen] = useState<Record<BoxId, boolean>>({ filter: true, places: true, tasks: true, details: true })
  const box = (id: BoxId, title: string) => ({
    title,
    open: open[id],
    onToggle: () => setOpen((o) => ({ ...o, [id]: !o[id] })),
  })

  return (
    <TaskPane label={copy.panes.label} className={styles.pane}>
      {home && (
        <TaskBox {...box("filter", copy.filtersLabel)}>
          <nav aria-label={copy.filtersLabel}>
            <ul className={styles.list}>
              {FILTERS.map((f) => (
                <li key={f}>
                  <button
                    type="button"
                    className={styles.filter}
                    aria-pressed={filter === f}
                    onClick={() => onFilter(f)}
                  >
                    <span className={styles.marker} aria-hidden="true">
                      {filter === f ? "▸" : ""}
                    </span>
                    {copy.filters[f]} ({COUNTS[f]})
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </TaskBox>
      )}

      {project ? (
        <>
          <TaskBox {...box("tasks", copy.panes.tasks)}>
            <ul className={styles.list}>
              {project.demoUrl && (
                <li>
                  <ExternalLink href={project.demoUrl} className={styles.link}>
                    {copy.panes.openDemo}
                  </ExternalLink>
                </li>
              )}
              {project.repoUrl && (
                <li>
                  <ExternalLink href={project.repoUrl} className={styles.link}>
                    {copy.panes.viewSource}
                  </ExternalLink>
                </li>
              )}
              <li>
                <a
                  href="#/projects"
                  className={styles.link}
                  data-status={copy.address}
                  onClick={(e) => inWindowClick(e, onHome)}
                >
                  {copy.panes.backToAll}
                </a>
              </li>
            </ul>
          </TaskBox>
          {(project.highlight || project.credits) && (
            <TaskBox {...box("details", copy.panes.details)}>
              {project.highlight && <p className={styles.detailStrong}>{project.highlight}</p>}
              {project.credits && (
                <p className={styles.detail}>
                  {project.credits.text} <PeopleList people={project.credits.people} linkClassName={styles.link} />.
                </p>
              )}
            </TaskBox>
          )}
        </>
      ) : (
        <TaskBox {...box("places", copy.panes.places)}>
          <ul className={styles.list}>
            {PLACES.map((id) => (
              <li key={id}>
                <LinkButton className={styles.link} onClick={() => openApp(id)}>
                  {appsById[id].title}
                </LinkButton>
              </li>
            ))}
          </ul>
        </TaskBox>
      )}
    </TaskPane>
  )
}
