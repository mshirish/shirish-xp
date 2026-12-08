import { describe, expect, it, vi } from "vitest"
import { projects } from "../../data/projects"
import { resumeVersions } from "../../data/resume"
import { site } from "../../data/site"
import { findTermById } from "../glossary/match"
import { backgrounds, wallpapers } from "../../data/wallpapers"
import { apps } from "../../apps/registry"
import { format } from "../../data/format"
import { commandNames, parse, PROMPT, runCommand, type CmdContext } from "./commands"

function setup() {
  const ctx = {
    open: vi.fn(),
    exit: vi.fn(),
    wallpaperId: vi.fn(() => wallpapers[0]!.id),
    setWallpaper: vi.fn(),
  } satisfies CmdContext
  const run = (input: string) => runCommand(input, ctx)
  return { ctx, run }
}

describe("parse and helpers", () => {
  it("splits on whitespace and lower-cases", () => {
    expect(parse("  OPEN   Projects  DevPilot ")).toEqual(["open", "projects", "devpilot"])
    expect(parse("   ")).toEqual([])
  })

  it("builds the prompt from the short name", () => {
    expect(PROMPT).toBe(`C:\\Users\\${site.shortName}>`)
  })

  it("has exactly the v1 commands", () => {
    expect(commandNames).toEqual([
      "help",
      "whoami",
      "projects",
      "open",
      "resume",
      "contact",
      "wallpaper",
      "define",
      "glossary",
      "ver",
      "cls",
      "exit",
    ])
  })
})

describe("runCommand", () => {
  it("prints nothing for empty input", () => {
    const { run, ctx } = setup()
    expect(run("")).toEqual({ lines: [] })
    expect(run("   ")).toEqual({ lines: [] })
    expect(ctx.open).not.toHaveBeenCalled()
  })

  it("is case-insensitive", () => {
    const { run } = setup()
    expect(run("VER")).toEqual(run("ver"))
  })

  it("reports unknown commands with the classic message, as typed, and flags an error", () => {
    const { run, ctx } = setup()
    const result = run("Dir /w")
    expect(result.error).toBe(true)
    expect(result.lines).toEqual([
      "'Dir' is not recognized as an internal or external command,",
      "operable program or batch file.",
    ])
    expect(ctx.open).not.toHaveBeenCalled()
  })
})

describe("help", () => {
  it("lists every command with a one-line description", () => {
    const { run } = setup()
    const { lines, error } = run("help")
    expect(error).toBeUndefined()
    for (const name of commandNames) {
      const line = lines.find((l) => l.startsWith(`${name.toUpperCase()} `))
      expect(line, name).toBeDefined()
      expect(line!.slice(name.length).trim().length).toBeGreaterThan(0)
    }
  })

  it("aligns descriptions in one column", () => {
    const { lines } = setup().run("help")
    const rows = lines.filter((l) => commandNames.some((n) => l.startsWith(`${n.toUpperCase()} `)))
    const starts = rows.map((l) => l.search(/ \S/) + 1)
    expect(new Set(starts).size).toBe(1)
  })

  it("lists every app id", () => {
    const { lines } = setup().run("help")
    expect(lines).toContain(`Apps: ${apps.map((a) => a.id).join(", ")}`)
  })

  it("keeps every line short enough for the default window", () => {
    for (const line of setup().run("help").lines) expect(line.length, line).toBeLessThanOrEqual(76)
  })
})

describe("whoami", () => {
  it("prints name, role, location and status from site.ts", () => {
    const { lines } = setup().run("whoami")
    expect(lines).toHaveLength(4)
    expect(lines[0]).toMatch(new RegExp(`^Name:\\s+${site.name}$`))
    expect(lines[1]).toMatch(/^Role:\s+Cloud & Backend Engineer$/)
    expect(lines[2]).toContain(site.location)
    expect(lines[3]).toContain(site.status)
  })
})

describe("projects", () => {
  it("lists every project's name and slug, then a hint to open them", () => {
    const { run, ctx } = setup()
    const { lines } = run("projects")
    for (const p of projects) {
      const line = lines.find((l) => l.includes(p.name))
      expect(line, p.slug).toMatch(new RegExp(`${p.name}\\s+${p.slug}$`))
    }
    expect(lines.at(-1)).toContain("open projects")
    expect(ctx.open).not.toHaveBeenCalled()
  })

  it("keeps the data order", () => {
    const { lines } = setup().run("projects")
    const order = projects.map((p) => lines.findIndex((l) => l.includes(p.name)))
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })
})

describe("open", () => {
  it.each(apps.map((a) => [a.id, a.title]))("opens %s", (id, title) => {
    const { run, ctx } = setup()
    const result = run(`open ${id}`)
    expect(result.error).toBeUndefined()
    expect(result.lines).toHaveLength(1)
    expect(result.lines[0]).toMatch(new RegExp(`^Opening ${title}( \\(.+\\))?\\.\\.\\.$`))
    expect(ctx.open).toHaveBeenCalledTimes(1)
    expect(ctx.open.mock.calls[0]?.[0]).toBe(id)
  })

  it("accepts any case", () => {
    const { run, ctx } = setup()
    run("Open ABOUT")
    expect(ctx.open).toHaveBeenCalledWith("about")
  })

  it("prints usage and the app list without an argument", () => {
    const { run, ctx } = setup()
    const result = run("open")
    expect(result.error).toBeUndefined()
    expect(result.lines[0]).toBe("Usage: open <app>")
    expect(result.lines[1]).toBe(`Apps: ${apps.map((a) => a.id).join(", ")}`)
    expect(ctx.open).not.toHaveBeenCalled()
  })

  it("rejects an unknown app with an error", () => {
    const { run, ctx } = setup()
    const result = run("open paint")
    expect(result.error).toBe(true)
    expect(result.lines[0]).toBe('The system cannot find the app "paint".')
    expect(ctx.open).not.toHaveBeenCalled()
  })

  it("opens a project page by slug", () => {
    const { run, ctx } = setup()
    const result = run("open projects devpilot")
    expect(ctx.open).toHaveBeenCalledWith("projects", { slug: "devpilot" })
    expect(result.lines).toEqual(["Opening DevPilot..."])
  })

  it("rejects an unknown project slug", () => {
    const { run, ctx } = setup()
    const result = run("open projects nope")
    expect(result.error).toBe(true)
    expect(result.lines[0]).toContain('"nope"')
    expect(ctx.open).not.toHaveBeenCalled()
  })

  it("passes a resume version through", () => {
    const { run, ctx } = setup()
    run("open resume cloud-support")
    expect(ctx.open).toHaveBeenCalledWith("resume", { version: "cloud-support" })
  })
})

describe("resume", () => {
  it("opens the default version", () => {
    const { run, ctx } = setup()
    const result = run("resume")
    const first = resumeVersions[0]!
    expect(ctx.open).toHaveBeenCalledWith("resume", { version: first.id })
    expect(result.lines).toEqual([`Opening My Resume (${first.label})...`])
  })

  it("opens a named version", () => {
    const { run, ctx } = setup()
    const result = run("resume cloud-support")
    expect(ctx.open).toHaveBeenCalledWith("resume", { version: "cloud-support" })
    expect(result.lines[0]).toContain("Cloud Support Associate")
  })

  it("rejects an unknown version and lists the valid ones", () => {
    const { run, ctx } = setup()
    const result = run("resume intern")
    expect(result.error).toBe(true)
    for (const v of resumeVersions) expect(result.lines[0]).toContain(v.id)
    expect(ctx.open).not.toHaveBeenCalled()
  })
})

describe("contact", () => {
  it("opens Contact Me and prints the email", () => {
    const { run, ctx } = setup()
    const result = run("contact")
    expect(ctx.open).toHaveBeenCalledWith("contact")
    expect(result.lines.join("\n")).toContain("mshirish2002@gmail.com")
  })
})

describe("define", () => {
  const terraform = findTermById("terraform")!
  const lb = findTermById("load-balancer")!

  it("prints the term, its short line and its docs URL", () => {
    const { lines, error } = setup().run("define terraform")
    expect(error).toBeUndefined()
    expect(lines).toEqual(["Terraform", `  ${terraform.short}`, `  ${terraform.docsUrl}`])
  })

  it("matches the id, the term or an alias, ignoring case, across several words", () => {
    const { run } = setup()
    for (const input of [
      "define load-balancer",
      "define Load Balancer",
      "define ALB",
      "define application load balancer",
    ]) {
      expect(run(input).lines[0], input).toBe(lb.term)
    }
    expect(run("define CI/CD").lines[0]).toBe("CI/CD")
    expect(run("define k8s").lines[0]).toBe("Kubernetes")
  })

  it("explains an unknown term and points to the glossary", () => {
    const { lines, error } = setup().run("define cobol")
    expect(error).toBe(true)
    expect(lines).toEqual([site.cmd.define.notFound])
  })

  it("prints usage without a term", () => {
    const { lines, error } = setup().run("define")
    expect(error).toBeUndefined()
    expect(lines).toEqual([site.cmd.define.usage])
  })
})

describe("glossary", () => {
  it("opens the Glossary", () => {
    const { run, ctx } = setup()
    const { lines, error } = run("glossary")
    expect(error).toBeUndefined()
    expect(ctx.open).toHaveBeenCalledWith("glossary")
    expect(lines).toEqual(["Opening Glossary..."])
  })
})

describe("wallpaper", () => {
  it("lists every background by number and marks the current one", () => {
    const { run, ctx } = setup()
    ctx.wallpaperId.mockReturnValue(backgrounds[1]!.id)
    const { lines, error } = run("wallpaper")
    expect(error).toBeUndefined()
    expect(lines[0]).toBe(site.cmd.wallpaper.intro)
    for (const [i, w] of backgrounds.entries()) {
      const line = lines.find((l) => l.trimStart().startsWith(`${i + 1} `))
      expect(line, w.title).toContain(w.title)
      expect(line!.endsWith(site.cmd.wallpaper.current)).toBe(i === 1)
    }
    expect(lines.slice(-2)).toEqual([site.cmd.wallpaper.hint, site.cmd.wallpaper.portraitNote])
    expect(ctx.setWallpaper).not.toHaveBeenCalled()
  })

  it("leaves portrait photos out of the numbered list", () => {
    const portraits = wallpapers.filter((w) => w.orientation === "portrait")
    expect(portraits.length).toBeGreaterThan(0)
    // Each row is "  <n>  <title>[ (current)]"
    const titles = setup()
      .run("wallpaper")
      .lines.map((l) => l.match(/^\s+\d+\s+(.*?)(?: \(current\))?$/)?.[1])
      .filter(Boolean)
    expect(titles).toEqual(backgrounds.map((w) => w.title))
    for (const p of portraits) expect(titles).not.toContain(p.title)
  })

  it("sets a background by its number", () => {
    const { run, ctx } = setup()
    const third = backgrounds[2]!
    expect(run("wallpaper 3")).toEqual({ lines: [format(site.cmd.wallpaper.set, { title: third.title })] })
    expect(ctx.setWallpaper).toHaveBeenCalledWith(third.id)
  })

  it.each(["0", String(backgrounds.length + 1), "two", "-1", "1.5"])("rejects %s with an error", (arg) => {
    const { run, ctx } = setup()
    const result = run(`wallpaper ${arg}`)
    expect(result.error).toBe(true)
    expect(result.lines).toEqual([format(site.cmd.wallpaper.unknown, { name: arg })])
    expect(ctx.setWallpaper).not.toHaveBeenCalled()
  })
})

describe("ver", () => {
  it("prints the version line after a blank line", () => {
    expect(setup().run("ver").lines).toEqual(["", "Shirish XP [Version 1.0.2026]"])
  })
})

describe("cls", () => {
  it("asks to clear the screen and prints nothing", () => {
    expect(setup().run("cls")).toEqual({ lines: [], clear: true })
  })
})

describe("exit", () => {
  it("closes the window", () => {
    const { run, ctx } = setup()
    expect(run("exit")).toEqual({ lines: [] })
    expect(ctx.exit).toHaveBeenCalledTimes(1)
  })
})
