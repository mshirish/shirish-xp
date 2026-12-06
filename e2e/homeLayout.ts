import type { Page } from "@playwright/test"

export interface HomeGaps {
  /** Outer dock icons to the shelf's left and right edges. */
  dock: { left: number; right: number }
  /** The first row's outer icons to the grid's left and right edges. */
  grid: { left: number; right: number }
  /** The shelf to the phone column's left and right edges. */
  shelf: { left: number; right: number }
}

/** Measures how evenly the home screen's dock and grid sit (call it on the home screen). */
export function homeGaps(page: Page): Promise<HomeGaps> {
  return page.evaluate(() => {
    const box = (el: Element | null | undefined) => {
      if (!el) throw new Error("home screen element not found")
      return el.getBoundingClientRect()
    }
    // The icon tile is the first <span> of each button or link.
    const icon = (li: Element | undefined) => box(li?.querySelector(":scope > * > span"))

    const column = box(document.querySelector('[data-testid="phone"]'))
    const dock = document.querySelector('nav[aria-label="Dock"]')!
    const shelf = box(dock)
    const dockItems = [...dock.querySelectorAll("li")]
    const grid = document.querySelector('nav[aria-label="Dock"]')!.parentElement!.querySelector("ul")!
    const gridBox = box(grid)
    const gridItems = [...grid.querySelectorAll(":scope > li")]
    // The first row: the items sharing the first item's top.
    const top = box(gridItems[0]).top
    const firstRow = gridItems.filter((li) => Math.abs(box(li).top - top) < 1)

    return {
      dock: { left: icon(dockItems[0]).left - shelf.left, right: shelf.right - icon(dockItems.at(-1)).right },
      grid: { left: icon(firstRow[0]).left - gridBox.left, right: gridBox.right - icon(firstRow.at(-1)).right },
      shelf: { left: shelf.left - column.left, right: column.right - shelf.right },
    }
  })
}
