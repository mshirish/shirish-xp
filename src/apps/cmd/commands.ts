import { findTerm } from "../../data/glossary"
import { projects } from "../../data/projects"
import { resumeVersions } from "../../data/resume"
import { site } from "../../data/site"
import { backgrounds } from "../../data/wallpapers"
import { apps, appsById, isAppId, type AppArgs, type AppId } from "../registry"

const copy = site.cmd

/** What a command may do besides printing. The component wires these to the OS. */
export interface CmdContext {
  open: (appId: AppId, args?: AppArgs) => void
  /** Close this Command Prompt window. */
  exit: () => void
  /** The current desktop background's id. */
  wallpaperId: () => string
  setWallpaper: (id: string) => void
}

export interface CmdResult {
  /** Lines to print. */
  lines: string[]
  /** Clear the screen before printing. */
  clear?: boolean
  /** Something went wrong: the component plays the error sound. */
  error?: boolean
}

export interface Command {
  name: string
  description: string
  run: (args: string[], ctx: CmdContext) => CmdResult
}

/** Fills `{key}` placeholders in a copy string. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match)
}

export const PROMPT = `C:\\Users\\${site.shortName}>`

export const appIds = apps.map((app) => app.id)
export const projectSlugs = projects.map((p) => p.slug)
export const resumeVersionIds = resumeVersions.map((v) => v.id)

const appList = appIds.join(", ")
const versionList = resumeVersionIds.join(", ")

const ok = (...lines: string[]): CmdResult => ({ lines })
const fail = (...lines: string[]): CmdResult => ({ lines, error: true })

/** Pads labels to a column, e.g. `Name:      Shirish Maharjan`. */
function columns(rows: [string, string][], gap = 2): string[] {
  const width = Math.max(...rows.map(([left]) => left.length)) + gap
  return rows.map(([left, right]) => left.padEnd(width) + right)
}

function openResume(versionId: string | undefined, ctx: CmdContext): CmdResult {
  const version = versionId ? resumeVersions.find((v) => v.id === versionId) : resumeVersions[0]
  if (!version) return fail(fill(copy.resume.unknownVersion, { name: versionId ?? "", list: versionList }))
  ctx.open("resume", { version: version.id })
  return ok(fill(copy.resume.opening, { version: version.label }))
}

const descriptions = copy.help.commands

/** The command table. Order is the order `help` lists them. */
export const commands: Command[] = [
  {
    name: "help",
    description: descriptions.help,
    run: () =>
      ok(
        copy.help.intro,
        "",
        ...columns(commands.map((c) => [c.name.toUpperCase(), c.description])),
        "",
        fill(copy.open.apps, { list: appList }),
        copy.help.outro,
      ),
  },
  {
    name: "whoami",
    description: descriptions.whoami,
    run: () =>
      ok(
        ...columns([
          [`${copy.whoami.name}:`, site.name],
          [`${copy.whoami.role}:`, site.role],
          [`${copy.whoami.location}:`, site.location],
          [`${copy.whoami.status}:`, site.status],
        ]),
      ),
  },
  {
    name: "projects",
    description: descriptions.projects,
    run: () =>
      ok(copy.projects.intro, "", ...columns(projects.map((p) => [`  ${p.name}`, p.slug]), 4), "", copy.projects.hint),
  },
  {
    name: "open",
    description: descriptions.open,
    run: ([name, extra], ctx) => {
      if (!name) return ok(copy.open.usage, fill(copy.open.apps, { list: appList }))
      if (!isAppId(name)) {
        return fail(fill(copy.open.unknownApp, { name }), fill(copy.open.apps, { list: appList }))
      }
      if (name === "resume") return openResume(extra, ctx)
      if (name === "projects" && extra) {
        if (!projectSlugs.includes(extra)) return fail(fill(copy.open.unknownProject, { name: extra }))
        ctx.open("projects", { slug: extra })
        const project = projects.find((p) => p.slug === extra)
        return ok(fill(copy.open.opening, { app: project?.name ?? extra }))
      }
      ctx.open(name)
      return ok(fill(copy.open.opening, { app: appsById[name].title }))
    },
  },
  {
    name: "resume",
    description: descriptions.resume,
    run: ([versionId], ctx) => openResume(versionId, ctx),
  },
  {
    name: "contact",
    description: descriptions.contact,
    run: (_args, ctx) => {
      ctx.open("contact")
      return ok(copy.contact.opening, fill(copy.contact.email, { email: site.email }))
    },
  },
  {
    name: "wallpaper",
    description: descriptions.wallpaper,
    run: ([number], ctx) => {
      const w = copy.wallpaper
      if (!number) {
        const current = ctx.wallpaperId()
        const rows = backgrounds.map((wp, i): [string, string] => [
          `  ${i + 1}`,
          wp.id === current ? `${wp.title} ${w.current}` : wp.title,
        ])
        return ok(w.intro, "", ...columns(rows, 3), "", w.hint, w.portraitNote)
      }
      const picked = /^\d+$/.test(number) ? backgrounds[Number(number) - 1] : undefined
      if (!picked) return fail(fill(w.unknown, { name: number }))
      ctx.setWallpaper(picked.id)
      return ok(fill(w.set, { title: picked.title }))
    },
  },
  {
    name: "define",
    description: descriptions.define,
    // Multi-word terms work: `define load balancer`, `define ci/cd`.
    run: (words) => {
      if (words.length === 0) return ok(copy.define.usage)
      const entry = findTerm(words.join(" "))
      if (!entry) return fail(copy.define.notFound)
      return ok(entry.term, `  ${entry.short}`, `  ${entry.docsUrl}`)
    },
  },
  {
    name: "glossary",
    description: descriptions.glossary,
    run: (_args, ctx) => {
      ctx.open("glossary")
      return ok(fill(copy.open.opening, { app: appsById.glossary.title }))
    },
  },
  {
    name: "ver",
    description: descriptions.ver,
    run: () => ok("", copy.banner[0] ?? ""),
  },
  {
    name: "cls",
    description: descriptions.cls,
    run: () => ({ lines: [], clear: true }),
  },
  {
    name: "exit",
    description: descriptions.exit,
    run: (_args, ctx) => {
      ctx.exit()
      return ok()
    },
  },
]

export const commandNames = commands.map((c) => c.name)

/** Splits input into words. Commands and arguments are case-insensitive, as in cmd. */
export function parse(input: string): string[] {
  return input.trim().toLowerCase().split(/\s+/).filter(Boolean)
}

/** Runs one line of input. Empty input prints nothing. */
export function runCommand(input: string, ctx: CmdContext): CmdResult {
  const [name, ...args] = parse(input)
  if (!name) return ok()
  const command = commands.find((c) => c.name === name)
  if (!command) {
    // Show the word as typed, like cmd does.
    const typed = input.trim().split(/\s+/)[0] ?? name
    return fail(...copy.notRecognized.map((line) => fill(line, { name: typed })))
  }
  return command.run(args, ctx)
}
