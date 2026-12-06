import { describe, expect, it } from "vitest"
import { claimPromo, promoKey } from "./once"

function fakeStorage() {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  }
}

const throwing = {
  getItem: () => {
    throw new Error("blocked")
  },
  setItem: () => {
    throw new Error("blocked")
  },
}

describe("claimPromo", () => {
  it("is true once per session, then false", () => {
    const storage = fakeStorage()
    expect(claimPromo("desktop", "", storage)).toBe(true)
    expect(storage.data.get(promoKey("desktop"))).toBe("1")
    expect(claimPromo("desktop", "", storage)).toBe(false)
    expect(claimPromo("desktop", "?utm=x", storage)).toBe(false)
  })

  it("counts each version separately", () => {
    const storage = fakeStorage()
    expect(claimPromo("desktop", "", storage)).toBe(true)
    expect(claimPromo("phone", "", storage)).toBe(true)
    expect(claimPromo("phone", "", storage)).toBe(false)
  })

  it("never shows with a ?view= override, and doesn't use up the session's one showing", () => {
    const storage = fakeStorage()
    for (const search of ["?view=phone", "?view=desktop", "?view=plain", "?x=1&view=phone"]) {
      expect(claimPromo("phone", search, storage)).toBe(false)
    }
    expect(storage.data.size).toBe(0)
    expect(claimPromo("phone", "", storage)).toBe(true)
  })

  it("falls back to once per page load when storage throws or is missing", () => {
    expect(claimPromo("desktop", "", throwing)).toBe(true)
    expect(claimPromo("desktop", "", throwing)).toBe(false)
    expect(claimPromo("phone", "", undefined)).toBe(true)
    expect(claimPromo("phone", "", undefined)).toBe(false)
  })
})
