import { appIds, commandNames, projectSlugs, resumeVersionIds } from "./commands"

// ---------- History (Up / Down) ----------

export interface History {
  entries: string[]
  /** Position while browsing; null on the fresh line. */
  index: number | null
  /** What was typed on the fresh line before browsing started. */
  draft: string
}

export const emptyHistory: History = { entries: [], index: null, draft: "" }

/** Adds a submitted line. Blank lines and an immediate repeat are skipped, as in cmd. */
export function pushHistory(history: History, line: string): History {
  const trimmed = line.trim()
  const last = history.entries[history.entries.length - 1]
  const entries = !trimmed || trimmed === last ? history.entries : [...history.entries, trimmed]
  return { entries, index: null, draft: "" }
}

/**
 * Moves through history. `-1` is Up (older), `1` is Down (newer). Returns the new state
 * and the text to show, or null when there's nowhere to go.
 */
export function stepHistory(
  history: History,
  current: string,
  dir: -1 | 1,
): { history: History; value: string } | null {
  const { entries, index } = history
  if (entries.length === 0) return null
  if (dir === -1) {
    if (index === 0) return null
    const next = index === null ? entries.length - 1 : index - 1
    const draft = index === null ? current : history.draft
    return { history: { entries, index: next, draft }, value: entries[next] ?? "" }
  }
  if (index === null) return null
  if (index === entries.length - 1) {
    return { history: { entries, index: null, draft: "" }, value: history.draft }
  }
  return { history: { ...history, index: index + 1 }, value: entries[index + 1] ?? "" }
}

// ---------- Tab completion ----------

/** Words that can follow what's already typed. */
function candidatesFor(words: string[]): readonly string[] {
  if (words.length === 0) return commandNames
  const [command, app] = words
  if (command === "open" && words.length === 1) return appIds
  if (command === "open" && app === "projects" && words.length === 2) return projectSlugs
  if (command === "open" && app === "resume" && words.length === 2) return resumeVersionIds
  if (command === "resume" && words.length === 1) return resumeVersionIds
  return []
}

/**
 * Every full line Tab can turn `input` into, in order. Completes the command name, an
 * app id after `open`, a project slug after `open projects` and a version after `resume`.
 */
export function completions(input: string): string[] {
  const endsWithSpace = /\s$/.test(input)
  const words = input.trim().split(/\s+/).filter(Boolean)
  const partial = endsWithSpace || words.length === 0 ? "" : (words.pop() ?? "")
  const before = words.map((w) => w.toLowerCase())
  const prefix = partial.toLowerCase()
  const head = words.length ? `${words.join(" ")} ` : ""
  return candidatesFor(before)
    .filter((word) => word.startsWith(prefix))
    .map((word) => head + word)
}

export interface Completion {
  /** The line the user typed before pressing Tab. */
  base: string
  matches: string[]
  index: number
}

/**
 * Handles one Tab press. Pressing again cycles through the matches (Shift+Tab goes
 * back) as long as the line still shows the last completion.
 */
export function tabComplete(
  input: string,
  last: Completion | null,
  dir: 1 | -1 = 1,
): { value: string; completion: Completion | null } {
  if (last && last.matches[last.index] === input && last.matches.length > 0) {
    const count = last.matches.length
    const index = (last.index + dir + count) % count
    return { value: last.matches[index] ?? input, completion: { ...last, index } }
  }
  const matches = completions(input)
  if (matches.length === 0) return { value: input, completion: null }
  const index = dir === 1 ? 0 : matches.length - 1
  return { value: matches[index] ?? input, completion: { base: input, matches, index } }
}
