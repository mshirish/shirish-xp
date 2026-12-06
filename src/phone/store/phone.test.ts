import { beforeEach, describe, expect, it } from "vitest"
import type { PhoneAppId } from "../../apps/appData"
import { formatPhoneHash, parsePhoneHash } from "../nav/routes"
import { currentRoute, usePhoneStore } from "./phone"

const state = () => usePhoneStore.getState()
/** The app's stack as "name" or "name:slug". */
const names = (app: PhoneAppId) => state().stacks[app]?.map((e) => (e.slug ? `${e.name}:${e.slug}` : e.name))

beforeEach(() => {
  usePhoneStore.setState({ locked: true, pending: null, app: null, lastApp: null, stacks: {}, origin: null })
})

describe("phone store", () => {
  it("waits for unlock before opening a deep link", () => {
    state().openRoute({ app: "projects", slug: "devpilot" })
    expect(state().app).toBeNull()
    expect(state().pending).toEqual({ app: "projects", slug: "devpilot" })

    state().unlock()
    expect(state().locked).toBe(false)
    expect(state().pending).toBeNull()
    expect(state().app).toBe("projects")
    expect(names("projects")).toEqual(["root", "detail:devpilot"])
  })

  it("unlocks to the home screen without a deep link", () => {
    state().unlock()
    expect(state().locked).toBe(false)
    expect(state().app).toBeNull()
  })

  it("opens an app at its root, remembering where it zoomed from", () => {
    state().unlock()
    state().openRoute({ app: "about" }, { x: 40, y: 600 })
    expect(state().app).toBe("about")
    expect(state().origin).toEqual({ x: 40, y: 600 })
    expect(names("about")).toEqual(["root"])
  })

  it("pushes and pops screens, never past the root", () => {
    state().unlock()
    state().openRoute({ app: "projects" })
    state().push("detail", "levant-table")
    expect(names("projects")).toEqual(["root", "detail:levant-table"])
    state().pop()
    state().pop()
    expect(names("projects")).toEqual(["root"])
  })

  it("goes home and returns to the same screen when reopened", () => {
    state().unlock()
    state().openRoute({ app: "projects" })
    state().push("detail", "devpilot")
    state().goHome()
    expect(state().app).toBeNull()
    expect(state().lastApp).toBe("projects")
    state().openRoute({ app: "projects" })
    expect(names("projects")).toEqual(["root", "detail:devpilot"])
  })

  it("a link to a detail screen replaces the stack above the root", () => {
    state().unlock()
    state().openRoute({ app: "glossary" })
    const rootKey = state().stacks.glossary![0]!.key
    state().push("detail", "terraform")
    state().openRoute({ app: "glossary", slug: "docker" })
    expect(names("glossary")).toEqual(["root", "detail:docker"])
    expect(state().stacks.glossary![0]!.key).toBe(rootKey)
  })

  it("gives every screen a new key", () => {
    state().unlock()
    state().openRoute({ app: "projects" })
    state().push("detail", "a")
    state().pop()
    state().push("detail", "a")
    const keys = state().stacks.projects!.map((e) => e.key)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it("ignores push and pop on the home screen", () => {
    state().unlock()
    state().push("detail", "x")
    state().pop()
    expect(state().stacks).toEqual({})
  })

  it("reports the route the hash should show", () => {
    state().unlock()
    expect(currentRoute(state())).toBeNull()
    state().openRoute({ app: "projects", slug: "devpilot" })
    expect(currentRoute(state())).toEqual({ app: "projects", slug: "devpilot" })
    state().pop()
    expect(currentRoute(state())).toEqual({ app: "projects" })
  })

  it("restart goes back to the lock screen, with the hash as the deep link", () => {
    state().unlock()
    state().openRoute({ app: "projects", slug: "devpilot" })
    state().restart("#/glossary/terraform")
    expect(state()).toMatchObject({ locked: true, app: null, lastApp: null, stacks: {} })
    expect(state().pending).toEqual({ app: "glossary", slug: "terraform" })
    state().unlock()
    expect(currentRoute(state())).toEqual({ app: "glossary", slug: "terraform" })

    state().restart("")
    expect(state().pending).toBeNull()
  })

  it("leaves slugs out of the hash for apps that don't take one", () => {
    state().unlock()
    state().openRoute({ app: "pictures" })
    state().push("photo", "coes-beach")
    expect(currentRoute(state())).toEqual({ app: "pictures" })
  })
})

describe("phone hash routes", () => {
  it("parses the desktop's hashes and the phone-only calculator", () => {
    expect(parsePhoneHash("#/projects/devpilot")).toEqual({ app: "projects", slug: "devpilot" })
    expect(parsePhoneHash("#/glossary/terraform")).toEqual({ app: "glossary", slug: "terraform" })
    expect(parsePhoneHash("#/contact")).toEqual({ app: "contact" })
    expect(parsePhoneHash("#/pictures")).toEqual({ app: "pictures" })
    expect(parsePhoneHash("#/calculator")).toEqual({ app: "calculator" })
  })

  it("rejects desktop-only apps and malformed hashes", () => {
    expect(parsePhoneHash("#/cmd")).toBeNull()
    expect(parsePhoneHash("#/imageviewer")).toBeNull()
    expect(parsePhoneHash("")).toBeNull()
    expect(parsePhoneHash("#top")).toBeNull()
    expect(parsePhoneHash("#/projects/Bad Slug")).toBeNull()
    expect(parsePhoneHash("#/projects/a/b")).toBeNull()
  })

  it("drops a slug on an app without detail screens", () => {
    expect(parsePhoneHash("#/about/x")).toEqual({ app: "about" })
  })

  it("round-trips", () => {
    for (const hash of ["#/projects/devpilot", "#/calculator", "#/glossary"]) {
      expect(formatPhoneHash(parsePhoneHash(hash))).toBe(hash)
    }
    expect(formatPhoneHash(null)).toBe("")
  })
})
