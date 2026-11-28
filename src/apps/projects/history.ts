/**
 * In-window browsing history for My Projects, like a browser tab's.
 * A page is a project slug, or null for the home page.
 */
export type Page = string | null

export interface HistoryEntry {
  page: Page
  /** Unique per visit, so per-visit state (scroll position) survives Back and Forward. */
  id: number
}

export interface PageHistory {
  entries: HistoryEntry[]
  index: number
  nextId: number
}

export function createHistory(page: Page): PageHistory {
  return { entries: [{ page, id: 0 }], index: 0, nextId: 1 }
}

export function currentEntry(history: PageHistory): HistoryEntry {
  return history.entries[history.index]!
}

export function currentPage(history: PageHistory): Page {
  return currentEntry(history).page
}

/** Visits a page, dropping any forward entries. Visiting the current page changes nothing. */
export function visit(history: PageHistory, page: Page): PageHistory {
  if (currentPage(history) === page) return history
  const entries = [...history.entries.slice(0, history.index + 1), { page, id: history.nextId }]
  return { entries, index: entries.length - 1, nextId: history.nextId + 1 }
}

export const canGoBack = (history: PageHistory) => history.index > 0
export const canGoForward = (history: PageHistory) => history.index < history.entries.length - 1

export function goBack(history: PageHistory): PageHistory {
  return canGoBack(history) ? { ...history, index: history.index - 1 } : history
}

export function goForward(history: PageHistory): PageHistory {
  return canGoForward(history) ? { ...history, index: history.index + 1 } : history
}
