import { useCallback, useRef, useState, type KeyboardEvent, type MouseEvent } from "react"
import { NavArrowIcon } from "../../assets/icons/NavArrowIcon"
import { PicturesIcon } from "../../assets/icons/PicturesIcon"
import { format } from "../../data/format"
import { site } from "../../data/site"
import { canBeBackground, wallpapers, type Wallpaper } from "../../data/wallpapers"
import { ContextMenu } from "../../os/window/explorer/ContextMenu"
import {
  AddressBar,
  MenuBar,
  StatusBar,
  Toolbar,
  ToolbarButton,
  type MenuDef,
} from "../../os/window/explorer/ExplorerChrome"
import { TaskBox, TaskPane } from "../../os/window/explorer/TaskPane"
import { useOsStore } from "../../store/os"
import { useWindowsStore } from "../../store/windows"
import type { AppProps } from "../registry"
import styles from "./PicturesApp.module.css"

const copy = site.picturesPage

/** Thumbnails are 480px on the long edge. */
const thumbSize = (w: Wallpaper) =>
  w.width >= w.height
    ? { width: 480, height: Math.round((480 * w.height) / w.width) }
    : { width: Math.round((480 * w.width) / w.height), height: 480 }

interface MenuState {
  id: string
  x: number
  y: number
}

/** My Pictures: an Explorer folder of desktop backgrounds in Thumbnails view. */
export default function PicturesApp({ windowId }: AppProps) {
  const openApp = useWindowsStore((s) => s.open)
  const closeWindow = useWindowsStore((s) => s.close)
  const currentId = useOsStore((s) => s.wallpaperId)
  const setWallpaper = useOsStore((s) => s.setWallpaper)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [changed, setChanged] = useState(false)
  const [menu, setMenu] = useState<MenuState | null>(null)
  const [panes, setPanes] = useState({ tasks: true, details: true })
  const gridRef = useRef<HTMLUListElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)

  const selected = wallpapers.find((w) => w.id === selectedId)
  const selectedCanBeBackground = !!selected && canBeBackground(selected)

  const select = (id: string) => {
    setSelectedId(id)
    setChanged(false)
  }
  const view = (w: Wallpaper) => openApp("imageviewer", { wallpaperId: w.id })
  const setAsBackground = (w: Wallpaper) => {
    setWallpaper(w.id)
    setChanged(true)
  }
  const thumbButton = (id: string) => gridRef.current?.querySelector<HTMLButtonElement>(`[data-picture="${id}"]`)

  const menuId = menu?.id
  const menuPicture = wallpapers.find((w) => w.id === menuId)
  const closeMenu = useCallback(
    (restoreFocus: boolean) => {
      // Esc returns to the thumbnail the menu was opened on, as in XP.
      if (restoreFocus && menuId) thumbButton(menuId)?.focus()
      setMenu(null)
    },
    [menuId],
  )

  /** Opens the context menu at a point inside the view (mouse) or under the thumbnail (keyboard). */
  const openMenu = (id: string, clientX?: number, clientY?: number) => {
    const viewEl = viewRef.current
    const button = thumbButton(id)?.getBoundingClientRect()
    if (!viewEl || !button) return
    const viewBox = viewEl.getBoundingClientRect()
    const scroll = { x: viewEl.scrollLeft, y: viewEl.scrollTop }
    const x = (clientX ?? button.left + button.width / 2) - viewBox.left + scroll.x
    const y = (clientY ?? button.top + button.height / 2) - viewBox.top + scroll.y
    select(id)
    setMenu({ id, x, y })
  }

  const onThumbKeyDown = (e: KeyboardEvent<HTMLButtonElement>, w: Wallpaper, index: number) => {
    if ((e.key === "F10" && e.shiftKey) || e.key === "ContextMenu") {
      e.preventDefault()
      openMenu(w.id)
      return
    }
    if (e.key === "Enter") {
      e.preventDefault()
      select(w.id)
      view(w)
      return
    }
    // Arrow keys move through the grid, like an Explorer folder.
    const buttons = Array.from(gridRef.current?.querySelectorAll<HTMLButtonElement>("[data-picture]") ?? [])
    const perRow = Math.max(1, buttons.filter((b) => b.offsetTop === buttons[0]?.offsetTop).length)
    const step = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: perRow,
      ArrowUp: -perRow,
      Home: -index,
      End: buttons.length - 1 - index,
    }[e.key]
    if (step === undefined) return
    e.preventDefault()
    const next = buttons[index + step]
    const nextId = next?.dataset.picture
    if (next && nextId) {
      next.focus()
      select(nextId)
    }
  }

  const menus: MenuDef[] = [
    {
      label: "File",
      entries: [
        { label: copy.menu.open, onSelect: () => selected && view(selected), disabled: !selected },
        {
          label: copy.menu.setBackground,
          onSelect: () => selected && setAsBackground(selected),
          disabled: !selectedCanBeBackground,
        },
        { label: "Close", onSelect: () => closeWindow(windowId) },
      ],
    },
    { label: "View", entries: [], disabled: true },
    { label: "Help", entries: [], disabled: true },
  ]

  const status = changed
    ? copy.status.changed
    : selected && !selectedCanBeBackground
      ? copy.status.portrait
      : selected
        ? format(copy.status.selected, { title: selected.title, width: selected.width, height: selected.height })
        : format(copy.status.objects, { count: wallpapers.length })

  return (
    <div className={styles.app}>
      <MenuBar menus={menus} />
      <Toolbar label="My Pictures toolbar">
        {/* One folder, no history: Back and Forward stay greyed, as in XP. */}
        <ToolbarButton icon={<NavArrowIcon direction="back" disabled />} label="Back" disabled />
        <ToolbarButton icon={<NavArrowIcon direction="forward" disabled />} label="Forward" disabled />
      </Toolbar>
      <AddressBar icon={<PicturesIcon size={16} />} value={copy.address} />

      <div className={styles.content}>
        <TaskPane label={copy.taskPaneLabel}>
          <TaskBox
            title={copy.panes.tasks}
            open={panes.tasks}
            onToggle={() => setPanes((p) => ({ ...p, tasks: !p.tasks }))}
            special
          >
            <button
              type="button"
              className={styles.task}
              disabled={!selectedCanBeBackground}
              onClick={() => selected && setAsBackground(selected)}
            >
              <PicturesIcon size={16} />
              {copy.panes.setBackground}
            </button>
          </TaskBox>
          <TaskBox
            title={copy.panes.details}
            open={panes.details}
            onToggle={() => setPanes((p) => ({ ...p, details: !p.details }))}
          >
            {selected ? (
              <dl className={styles.details}>
                <dt className="visually-hidden">{copy.panes.title}</dt>
                <dd className={styles.detailsTitle}>{selected.title}</dd>
                <dt>{copy.panes.dimensions}</dt>
                <dd>
                  {selected.width} × {selected.height}
                </dd>
                {selected.credit && (
                  <>
                    <dt>{copy.panes.credit}</dt>
                    <dd>{selected.credit}</dd>
                  </>
                )}
              </dl>
            ) : (
              <p className={styles.detailsEmpty}>{copy.panes.noSelection}</p>
            )}
          </TaskBox>
        </TaskPane>

        <div
          ref={viewRef}
          className={styles.view}
          onClick={(e: MouseEvent) => {
            // A click on empty space clears the selection.
            if (e.target === e.currentTarget || e.target === gridRef.current) {
              setSelectedId(null)
              setChanged(false)
            }
          }}
        >
          <ul ref={gridRef} className={styles.grid} aria-label={copy.listLabel}>
            {wallpapers.map((w, i) => {
              const current = w.id === currentId
              return (
                <li key={w.id}>
                  <button
                    type="button"
                    className={styles.thumb}
                    data-picture={w.id}
                    data-selected={selectedId === w.id || undefined}
                    aria-pressed={selectedId === w.id}
                    aria-label={current ? `${w.title}, ${copy.currentLabel}` : w.title}
                    aria-haspopup="menu"
                    onClick={() => select(w.id)}
                    onDoubleClick={() => view(w)}
                    onKeyDown={(e) => onThumbKeyDown(e, w, i)}
                    onContextMenu={(e) => {
                      e.preventDefault()
                      openMenu(w.id, e.clientX, e.clientY)
                    }}
                  >
                    <span className={styles.frame}>
                      <img src={w.thumb} alt="" {...thumbSize(w)} loading="lazy" decoding="async" draggable={false} />
                      {current && (
                        <span className={styles.badge} aria-hidden="true">
                          {copy.current}
                        </span>
                      )}
                    </span>
                    <span className={styles.label}>{w.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          {menu && menuPicture && (
            <ContextMenu
              label={copy.menu.label}
              x={menu.x}
              y={menu.y}
              onClose={closeMenu}
              items={[
                { label: copy.menu.open, isDefault: true, onSelect: () => view(menuPicture) },
                {
                  label: copy.menu.setBackground,
                  disabled: !canBeBackground(menuPicture),
                  onSelect: () => {
                    setAsBackground(menuPicture)
                    requestAnimationFrame(() => thumbButton(menuPicture.id)?.focus())
                  },
                },
              ]}
            />
          )}
        </div>
      </div>

      <StatusBar>{status}</StatusBar>
    </div>
  )
}
