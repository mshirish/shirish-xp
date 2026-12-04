/// <reference types="node" />
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"

/**
 * docs/phone.md → "The rule that matters most": the desktop (Shirish XP) and the phone
 * (Shirish OS) are separate designs. They share only src/data, src/features (logic, no UI),
 * src/hooks and the registry's data (src/apps/appData.ts).
 *
 * oxlint's no-restricted-imports matches import strings, not resolved paths, so this test
 * resolves every import and walks the phone's graph transitively instead.
 */

const SRC = dirname(fileURLToPath(import.meta.url))
const EXTENSIONS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]

const toKey = (abs: string) => relative(SRC, abs).split(sep).join("/")

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const abs = join(dir, name)
    if (statSync(abs).isDirectory()) return sourceFiles(abs)
    return /\.tsx?$/.test(name) && !/\.(test|d)\.tsx?$/.test(name) ? [abs] : []
  })
}

// `import x from "a"`, `export { y } from "b"`, `import "c"`, `import("d")`. Type-only imports are erased.
const IMPORT =
  /(?:^|\n)\s*(import|export)\s+(type\s+)?[^"'`;]*?from\s*"([^"]+)"|(?:^|\n)\s*import\s*"([^"]+)"|import\(\s*"([^"]+)"\s*\)/g

function importsOf(abs: string): string[] {
  const text = readFileSync(abs, "utf8")
  const found: string[] = []
  for (const m of text.matchAll(IMPORT)) {
    if (m[2]) continue
    const spec = m[3] ?? m[4] ?? m[5]
    if (!spec?.startsWith(".")) continue
    const base = resolve(dirname(abs), spec)
    const hit = EXTENSIONS.map((ext) => base + ext).find((p) => existsSync(p) && statSync(p).isFile())
    if (hit) found.push(toKey(hit))
  }
  return found
}

const graph = new Map(sourceFiles(SRC).map((abs) => [toKey(abs), importsOf(abs)]))

/** Desktop-only code: the XP shell, its apps and stores, its styles and icons, and PlainSite. */
function isDesktopOnly(key: string): boolean {
  if (key === "apps/appData.ts") return false
  return (
    /^(os|apps|store|styles|plain|assets\/icons)\//.test(key) ||
    key === "App.tsx" ||
    key === "Root.tsx" ||
    key === "main.tsx"
  )
}

const isPhone = (key: string) => key.startsWith("phone/")

/** Every file reachable from `start`, with the path that reached it. */
function reachable(start: string): Map<string, string[]> {
  const seen = new Map<string, string[]>([[start, [start]]])
  const queue = [start]
  while (queue.length) {
    const file = queue.shift()!
    for (const dep of graph.get(file) ?? []) {
      if (seen.has(dep)) continue
      seen.set(dep, [...seen.get(file)!, dep])
      queue.push(dep)
    }
  }
  return seen
}

describe("import boundaries (docs/phone.md)", () => {
  it("found the source files", () => {
    expect(graph.has("Root.tsx")).toBe(true)
    expect([...graph.keys()].some(isPhone)).toBe(true)
  })

  it("the phone never reaches desktop code, even through shared modules", () => {
    const leaks: string[] = []
    for (const file of [...graph.keys()].filter(isPhone)) {
      for (const [dep, path] of reachable(file)) {
        if (isDesktopOnly(dep) || (dep.endsWith(".css") && !isPhone(dep))) leaks.push(path.join(" → "))
      }
    }
    expect([...new Set(leaks)]).toEqual([])
  })

  it("nothing outside src/phone imports it, except Root's lazy import", () => {
    const offenders = [...graph]
      .filter(([file]) => !isPhone(file) && file !== "Root.tsx")
      .flatMap(([file, deps]) => deps.filter(isPhone).map((dep) => `${file} → ${dep}`))
    expect(offenders).toEqual([])
  })

  it("shared code stays UI-free and design-free", () => {
    const shared = [...graph.keys()].filter((f) => /^(features|data|hooks)\//.test(f) || f === "apps/appData.ts")
    const offenders = shared.flatMap((file) =>
      (graph.get(file) ?? [])
        .filter((dep) => isPhone(dep) || /^(os|styles)\//.test(dep) || dep.endsWith(".css"))
        .map((dep) => `${file} → ${dep}`),
    )
    expect(offenders).toEqual([])
  })
})
