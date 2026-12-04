import { useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react"
import { HomeIcon } from "../../assets/icons/HomeIcon"
import { NavArrowIcon } from "../../assets/icons/NavArrowIcon"
import { ProjectsIcon } from "../../assets/icons/ProjectsIcon"
import { links } from "../../data/links"
import { projects } from "../../data/projects"
import { site } from "../../data/site"
import { BrandMark } from "../../os/brand/BrandMark"
import { ExternalLink } from "../../os/links/ExternalLink"
import {
  AddressBar,
  MenuBar,
  StatusBar,
  Toolbar,
  ToolbarButton,
  type MenuDef,
} from "../../os/window/explorer/ExplorerChrome"
import { useWindowsStore } from "../../store/windows"
import type { AppProps } from "../registry"
import "./banner/fonts"
import { filterProjects, findProject, type Filter } from "../../features/projects/catalog"
import {
  canGoBack,
  canGoForward,
  createHistory,
  currentEntry,
  goBack,
  goForward,
  visit,
  type Page,
  type PageHistory,
} from "./history"
import { HomePage } from "./HomePage"
import { inWindowClick } from "./inWindowClick"
import { ProjectPage } from "./ProjectPage"
import { ProjectsTaskPane } from "./ProjectsTaskPane"
import styles from "./ProjectsApp.module.css"

const copy = site.projectsPage
const SOCIAL = links.filter((l) => l.id === "github" || l.id === "linkedin")

const addressFor = (page: Page) => (page ? `${copy.address}/${page}` : copy.address)

/**
 * My Projects: a browser-style window (menu bar, toolbar, address bar, status bar)
 * around an XP-era web page: a blue header, the task pane, and the grid or a project page. Back and Forward walk the window's own history;
 * every visit also updates the window args, so the hash follows (`#/projects/<slug>`).
 */
export default function ProjectsApp({ windowId, args }: AppProps<"projects">) {
  const openApp = useWindowsStore((s) => s.open)
  const closeWindow = useWindowsStore((s) => s.close)
  // A minimized window keeps its page mounted; the project video pauses.
  const minimized = useWindowsStore((s) => s.windows.find((w) => w.id === windowId)?.minimized ?? false)
  const argPage: Page = args?.slug ?? null

  const [history, setHistory] = useState(() => createHistory(argPage))
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")
  const [hoverStatus, setHoverStatus] = useState<string | null>(null)

  const frameRef = useRef<HTMLDivElement>(null)
  /** Scroll position per visit, restored on Back and Forward. */
  const scrollTops = useRef(new Map<number, number>())
  /** Set by in-window navigation so focus moves to the new page's heading. */
  const focusHeading = useRef(false)

  // The window was pointed at a page from outside (deep link, cmd): visit it.
  // In-window navigation sets the args to the page it already shows, so that's a no-op.
  const [seenArgPage, setSeenArgPage] = useState(argPage)
  if (argPage !== seenArgPage) {
    setSeenArgPage(argPage)
    setHistory((h) => visit(h, argPage))
  }

  const entry = currentEntry(history)
  const page = entry.page
  const project = page ? findProject(page) : undefined

  useLayoutEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    frame.scrollTop = scrollTops.current.get(entry.id) ?? 0
    if (focusHeading.current) {
      focusHeading.current = false
      frame.querySelector<HTMLElement>("[data-page-heading]")?.focus({ preventScroll: true })
    }
  }, [entry.id])

  const go = (next: PageHistory) => {
    if (next === history) return
    focusHeading.current = true
    setHoverStatus(null)
    setHistory(next)
    const p = currentEntry(next).page
    openApp("projects", p ? { slug: p } : {})
  }

  const navigate = (p: Page) => go(visit(history, p))
  const back = () => go(goBack(history))
  const forward = () => go(goForward(history))
  const home = () => navigate(null)

  const onSearch = (value: string) => {
    setQuery(value)
    if (page !== null) navigate(null)
  }

  const showAll = () => {
    setQuery("")
    setFilter("all")
  }

  // IE-style status bar: hovering or focusing a link shows where it goes.
  const showLinkStatus = (e: PointerEvent | FocusEvent) => {
    const a = (e.target as Element).closest("a")
    setHoverStatus(a ? (a.dataset.status ?? a.href) : null)
  }

  const menus: MenuDef[] = [
    { label: "File", entries: [{ label: "Close", onSelect: () => closeWindow(windowId) }] },
    {
      label: "View",
      entries: [
        { label: "Back", onSelect: back, disabled: !canGoBack(history) },
        { label: "Forward", onSelect: forward, disabled: !canGoForward(history) },
        { label: "Home", onSelect: home, disabled: page === null },
      ],
    },
    { label: "Tools", entries: [], disabled: true },
    { label: "Help", entries: [], disabled: true },
  ]

  const status =
    hoverStatus ?? (page === null ? copy.status.home : project ? copy.status.project : copy.status.notFound)

  return (
    <div className={styles.app}>
      <MenuBar menus={menus} />
      <Toolbar label="My Projects toolbar">
        <ToolbarButton
          icon={<NavArrowIcon direction="back" disabled={!canGoBack(history)} />}
          label="Back"
          onClick={back}
          disabled={!canGoBack(history)}
        />
        <ToolbarButton
          icon={<NavArrowIcon direction="forward" disabled={!canGoForward(history)} />}
          label="Forward"
          onClick={forward}
          disabled={!canGoForward(history)}
        />
        <ToolbarButton icon={<HomeIcon size={24} />} label="Home" onClick={home} />
      </Toolbar>
      <AddressBar icon={<ProjectsIcon size={16} />} value={addressFor(page)} />

      <div
        ref={frameRef}
        className={styles.viewport}
        onScroll={(e) => scrollTops.current.set(entry.id, e.currentTarget.scrollTop)}
        onPointerOver={showLinkStatus}
        onPointerLeave={() => setHoverStatus(null)}
        onFocus={showLinkStatus}
        onBlur={() => setHoverStatus(null)}
      >
        <div className={styles.site}>
          <header className={styles.siteHeader}>
            <a
              href="#/projects"
              className={styles.brand}
              data-status={copy.address}
              onClick={(e) => inWindowClick(e, home)}
            >
              <BrandMark size={28} className={styles.brandMark} />
              <span className={styles.brandName}>{site.name}</span>
              <span className={styles.brandSection}>· {copy.section}</span>
            </a>
            <form className={styles.search} role="search" onSubmit={(e) => e.preventDefault()}>
              <input
                type="search"
                className={styles.searchInput}
                placeholder={copy.search.placeholder}
                aria-label={copy.search.label}
                value={query}
                onChange={(e) => onSearch(e.target.value)}
              />
              {/* Results update as you type; the button is there because XP pages had one. */}
              <button type="submit" className={styles.searchButton}>
                {copy.search.button}
              </button>
            </form>
            <ul className={styles.social}>
              {SOCIAL.map(({ id, label, href }) => (
                <li key={id}>
                  <ExternalLink href={href} className={styles.socialLink}>
                    {label}
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </header>

          <div className={styles.body}>
            <ProjectsTaskPane
              project={project}
              home={page === null}
              filter={filter}
              onFilter={setFilter}
              onHome={home}
            />
            <main className={styles.main}>
              {page === null ? (
                <HomePage
                  projects={filterProjects(projects, filter, query)}
                  filter={filter}
                  onOpen={navigate}
                  onShowAll={showAll}
                />
              ) : project ? (
                <ProjectPage
                  key={project.slug}
                  project={project}
                  idPrefix={windowId}
                  paused={minimized}
                  onHome={home}
                />
              ) : (
                <div className={styles.notFound}>
                  <h3 tabIndex={-1} data-page-heading>
                    {copy.notFound.title}
                  </h3>
                  <p>{copy.notFound.body}</p>
                  <a href="#/projects" data-status={copy.address} onClick={(e) => inWindowClick(e, home)}>
                    {copy.notFound.link}
                  </a>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      <StatusBar>{status}</StatusBar>
    </div>
  )
}
