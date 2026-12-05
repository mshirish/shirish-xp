import { useLayoutEffect, useRef, useState } from "react"
import { GlossaryIcon } from "../../assets/icons/GlossaryIcon"
import { NavArrowIcon } from "../../assets/icons/NavArrowIcon"
import { plural } from "../../data/format"
import { glossary } from "../../data/glossary"
import { findTermById } from "../../features/glossary/match"
import { site } from "../../data/site"
import { ExternalLink } from "../../os/links/ExternalLink"
import { LinkButton } from "../../os/richtext/LinkButton"
import {
  AddressBar,
  MenuBar,
  StatusBar,
  Toolbar,
  ToolbarButton,
  type MenuDef,
} from "../../os/window/explorer/ExplorerChrome"
import { TaskBox, TaskPane } from "../../os/window/explorer/TaskPane"
import { useWindowsStore } from "../../store/windows"
import { appsById, type AppId, type AppProps } from "../registry"
import { CATEGORY_COUNTS, CATEGORY_FILTERS, filterTerms, type CategoryFilter } from "../../features/glossary/catalog"
import styles from "./GlossaryApp.module.css"

const copy = site.glossaryPage
const PLACES: AppId[] = ["about", "projects"]

/**
 * Glossary: every term from `glossary.ts` in an Explorer window. Categories in the task pane,
 * a search box, then the terms A–Z. Opened with `{ slug: <term id> }` (a tooltip click, cmd,
 * or `#/glossary/<id>`), it shows that term scrolled into view and highlighted.
 */
export default function GlossaryApp({ windowId, args }: AppProps<"glossary">) {
  const openApp = useWindowsStore((s) => s.open)
  const closeWindow = useWindowsStore((s) => s.close)
  const [category, setCategory] = useState<CategoryFilter>("all")
  const [query, setQuery] = useState("")
  const [panes, setPanes] = useState({ categories: true, places: true })
  const listRef = useRef<HTMLDivElement>(null)

  const targetId = args?.slug && findTermById(args.slug) ? args.slug : null

  // Pointed at a term from outside: make sure the list shows it (reset the category and search).
  const [seenTarget, setSeenTarget] = useState<string | null>(null)
  if (targetId !== seenTarget) {
    setSeenTarget(targetId)
    if (targetId) {
      setCategory("all")
      setQuery("")
    }
  }

  // Then scroll it into view. The window's z changes on every focus, so asking for the
  // same term again (say, from another tooltip) scrolls back to it.
  const z = useWindowsStore((s) => s.windows.find((w) => w.id === windowId)?.z ?? 0)
  // Only the list scrolls: scrollIntoView would also nudge the page and the desktop under it.
  useLayoutEffect(() => {
    const list = listRef.current
    const entry = targetId ? list?.querySelector<HTMLElement>(`[data-term="${targetId}"]`) : null
    if (!list || !entry) return
    const offset = entry.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop
    list.scrollTop = Math.max(0, offset - (list.clientHeight - entry.offsetHeight) / 2)
  }, [targetId, z])

  const terms = filterTerms(glossary, category, query)

  const menus: MenuDef[] = [
    { label: "File", entries: [{ label: "Close", onSelect: () => closeWindow(windowId) }] },
    {
      label: "View",
      entries: CATEGORY_FILTERS.map((c) => ({ label: copy.categories[c], onSelect: () => setCategory(c) })),
    },
    { label: "Help", entries: [], disabled: true },
  ]

  return (
    <div className={styles.app}>
      <MenuBar menus={menus} />
      <Toolbar label="Glossary toolbar">
        {/* One page, no history: Back and Forward stay greyed, as in About Me. */}
        <ToolbarButton icon={<NavArrowIcon direction="back" disabled />} label="Back" disabled />
        <ToolbarButton icon={<NavArrowIcon direction="forward" disabled />} label="Forward" disabled />
      </Toolbar>
      <AddressBar icon={<GlossaryIcon size={16} />} value={copy.address} />

      <div className={styles.content}>
        <TaskPane label={copy.taskPaneLabel}>
          <TaskBox
            title={copy.panes.categories}
            open={panes.categories}
            onToggle={() => setPanes((p) => ({ ...p, categories: !p.categories }))}
          >
            <ul className={styles.list}>
              {CATEGORY_FILTERS.map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    className={styles.filter}
                    aria-pressed={category === c}
                    onClick={() => setCategory(c)}
                  >
                    <span className={styles.marker} aria-hidden="true">
                      {category === c ? "▸" : ""}
                    </span>
                    {copy.categories[c]} ({CATEGORY_COUNTS[c]})
                  </button>
                </li>
              ))}
            </ul>
          </TaskBox>
          <TaskBox
            title={copy.panes.places}
            open={panes.places}
            onToggle={() => setPanes((p) => ({ ...p, places: !p.places }))}
          >
            <ul className={styles.list}>
              {PLACES.map((id) => (
                <li key={id}>
                  <LinkButton className={styles.place} onClick={() => openApp(id)}>
                    {appsById[id].title}
                  </LinkButton>
                </li>
              ))}
            </ul>
          </TaskBox>
        </TaskPane>

        <div ref={listRef} className={styles.main}>
          <div className={styles.searchRow} role="search">
            <input
              type="search"
              className={styles.search}
              aria-label={copy.search.label}
              placeholder={copy.search.placeholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {terms.length > 0 ? (
            <ul className={styles.terms} aria-label={copy.listLabel}>
              {terms.map((t) => (
                <li
                  key={t.id}
                  className={styles.entry}
                  data-term={t.id}
                  data-highlighted={t.id === targetId || undefined}
                >
                  <h3 className={styles.term}>{t.term}</h3>
                  {t.aliases.length > 0 && (
                    <p className={styles.aliases}>
                      {copy.aliases} {t.aliases.join(", ")}
                    </p>
                  )}
                  <p>{t.short}</p>
                  <ExternalLink className={styles.docs} href={t.docsUrl} arrow>
                    {copy.docsLink}
                    <span className="visually-hidden"> for {t.term}</span>
                  </ExternalLink>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.empty}>
              <p>{copy.empty}</p>
              <button
                type="button"
                className={styles.showAll}
                onClick={() => {
                  setQuery("")
                  setCategory("all")
                }}
              >
                {copy.showAll}
              </button>
            </div>
          )}
        </div>
      </div>

      <StatusBar>{plural(terms.length, copy.status)}</StatusBar>
    </div>
  )
}
