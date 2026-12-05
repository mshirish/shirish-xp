import { describe, expect, it } from "vitest"
import { joinSeparator, linkPeople } from "./people"

const ada = { name: "Ada Lovelace", href: "https://example.com/ada" }
const alan = { name: "Alan Turing", href: "https://example.com/alan" }
const grace = { name: "Grace Hopper" }

describe("linkPeople", () => {
  it("links a full name at its first appearance", () => {
    expect(linkPeople("Built with Ada Lovelace. Ada Lovelace again.", [ada])).toEqual([
      { text: "Built with " },
      { name: "Ada Lovelace", href: ada.href },
      { text: ". Ada Lovelace again." },
    ])
  })

  it("falls back to the first name, and keeps text order", () => {
    expect(linkPeople("Alan did the API; Ada did the UI.", [ada, alan])).toEqual([
      { name: "Alan", href: alan.href },
      { text: " did the API; " },
      { name: "Ada", href: ada.href },
      { text: " did the UI." },
    ])
  })

  it("leaves people without a link, and absent names, as text", () => {
    expect(linkPeople("Grace wrote it.", [grace, ada])).toEqual([{ text: "Grace wrote it." }])
  })
})

describe("joinSeparator", () => {
  it("joins like prose", () => {
    expect([0, 1, 2].map((i) => joinSeparator(i, 3))).toEqual(["", ", ", " and "])
    expect([0, 1].map((i) => joinSeparator(i, 2))).toEqual(["", " and "])
  })
})
