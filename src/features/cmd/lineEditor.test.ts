import { describe, expect, it } from "vitest"
import { projects } from "../../data/projects"
import { apps } from "../../apps/registry"
import { commandNames } from "./commands"
import { completions, emptyHistory, pushHistory, stepHistory, tabComplete, type History } from "./lineEditor"

const withEntries = (...entries: string[]): History => entries.reduce(pushHistory, emptyHistory)

describe("pushHistory", () => {
  it("adds trimmed lines and resets browsing", () => {
    const h = pushHistory({ entries: ["a"], index: 0, draft: "x" }, "  help ")
    expect(h).toEqual({ entries: ["a", "help"], index: null, draft: "" })
  })

  it("skips blank lines and immediate repeats", () => {
    expect(withEntries("help", "", "help", "ver", "help").entries).toEqual(["help", "ver", "help"])
  })
})

describe("stepHistory", () => {
  it("does nothing with no history", () => {
    expect(stepHistory(emptyHistory, "", -1)).toBeNull()
    expect(stepHistory(emptyHistory, "", 1)).toBeNull()
  })

  it("Up walks back to the oldest entry and stops there", () => {
    let h = withEntries("one", "two", "three")
    const seen: string[] = []
    for (let i = 0; i < 3; i++) {
      const step = stepHistory(h, "", -1)!
      h = step.history
      seen.push(step.value)
    }
    expect(seen).toEqual(["three", "two", "one"])
    expect(stepHistory(h, "one", -1)).toBeNull()
  })

  it("Down on the fresh line does nothing", () => {
    expect(stepHistory(withEntries("one"), "typed", 1)).toBeNull()
  })

  it("Down past the newest entry restores what was being typed", () => {
    let h = withEntries("one", "two")
    h = stepHistory(h, "half-typ", -1)!.history
    h = stepHistory(h, "two", -1)!.history
    const down1 = stepHistory(h, "one", 1)!
    expect(down1.value).toBe("two")
    const down2 = stepHistory(down1.history, "two", 1)!
    expect(down2.value).toBe("half-typ")
    expect(down2.history.index).toBeNull()
  })
})

describe("completions", () => {
  it("completes command names", () => {
    expect(completions("he")).toEqual(["help"])
    expect(completions("c")).toEqual(["contact", "cls"])
    expect(completions("")).toEqual(commandNames)
  })

  it("completes app ids after open", () => {
    expect(completions("open ")).toEqual(apps.map((a) => `open ${a.id}`))
    expect(completions("open p")).toEqual(["open projects", "open pictures"])
    expect(completions("open c")).toEqual(["open contact", "open cmd"])
  })

  it("is case-insensitive and keeps what was typed before", () => {
    expect(completions("OPEN Ab")).toEqual(["OPEN about"])
  })

  it("completes project slugs and resume versions", () => {
    expect(completions("open projects ")).toEqual(projects.map((p) => `open projects ${p.slug}`))
    expect(completions("open projects dev")).toEqual(["open projects devpilot"])
    expect(completions("open resume f")).toEqual(["open resume full-stack"])
    expect(completions("resume s")).toEqual(["resume software-engineer"])
  })

  it("has nothing to offer elsewhere", () => {
    expect(completions("xyz")).toEqual([])
    expect(completions("whoami ")).toEqual([])
    expect(completions("open about x")).toEqual([])
  })
})

describe("tabComplete", () => {
  it("leaves the line alone with no matches", () => {
    expect(tabComplete("zz", null)).toEqual({ value: "zz", completion: null })
  })

  it("cycles forward and wraps, and Shift+Tab goes back", () => {
    let r = tabComplete("open c", null)
    expect(r.value).toBe("open contact")
    r = tabComplete(r.value, r.completion)
    expect(r.value).toBe("open cmd")
    r = tabComplete(r.value, r.completion)
    expect(r.value).toBe("open contact")
    r = tabComplete(r.value, r.completion, -1)
    expect(r.value).toBe("open cmd")
  })

  it("starts from the last match on Shift+Tab", () => {
    expect(tabComplete("open c", null, -1).value).toBe("open cmd")
  })

  it("starts over when the line was edited after a completion", () => {
    const first = tabComplete("open c", null)
    const again = tabComplete("open a", first.completion)
    expect(again.value).toBe("open about")
  })
})
