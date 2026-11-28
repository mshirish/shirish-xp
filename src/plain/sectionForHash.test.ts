import { describe, expect, it } from "vitest"
import { sectionForHash } from "./sectionForHash"

describe("sectionForHash", () => {
  it("maps app deep links to PlainSite sections", () => {
    expect(sectionForHash("#/projects")).toBe("projects")
    expect(sectionForHash("#/projects/devpilot")).toBe("project-devpilot")
    expect(sectionForHash("#/resume")).toBe("resume")
    expect(sectionForHash("#/contact")).toBe("contact")
  })

  it("stays at the top for About Me, the Command Prompt and anything else", () => {
    expect(sectionForHash("#/about")).toBeNull()
    expect(sectionForHash("#/cmd")).toBeNull()
    expect(sectionForHash("")).toBeNull()
    expect(sectionForHash("#main")).toBeNull()
    expect(sectionForHash("#/nope")).toBeNull()
  })
})
