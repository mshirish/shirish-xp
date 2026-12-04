import { describe, expect, it } from "vitest"
import { emptyFields, isBot, isEmail, LIMITS, toPayload, validate, type ContactFields } from "./validate"

const valid: ContactFields = { from: "ada@example.com", subject: "Hello", message: "Nice site.", website: "" }

describe("isEmail", () => {
  it.each(["ada@example.com", "a.b+tag@mail.co.uk", "x@y.io"])("accepts %s", (v) => {
    expect(isEmail(v)).toBe(true)
  })

  it.each([
    "",
    "ada",
    "ada@",
    "@example.com",
    "ada@example",
    "ada @example.com",
    "ada@@example.com",
    "ada@.com",
    "ada@example.",
  ])("rejects %j", (v) => {
    expect(isEmail(v)).toBe(false)
  })

  it("rejects addresses longer than 254 characters", () => {
    expect(isEmail(`${"a".repeat(250)}@x.io`)).toBe(false)
  })
})

describe("validate", () => {
  it("passes a complete message", () => {
    expect(validate(valid)).toEqual({})
  })

  it("requires every field on an empty form", () => {
    expect(Object.keys(validate(emptyFields))).toEqual(["from", "subject", "message"])
  })

  it("treats whitespace-only fields as empty", () => {
    const errors = validate({ ...valid, subject: "   ", message: "\n\t" })
    expect(errors.subject).toMatch(/subject/i)
    expect(errors.message).toMatch(/message/i)
  })

  it("rejects a malformed email with a different message from a missing one", () => {
    const missing = validate({ ...valid, from: "" }).from
    const bad = validate({ ...valid, from: "not-an-email" }).from
    expect(missing).toBeTruthy()
    expect(bad).toBeTruthy()
    expect(bad).not.toBe(missing)
  })

  it("trims the email before checking it", () => {
    expect(validate({ ...valid, from: "  ada@example.com " })).toEqual({})
  })

  it("allows a subject at the limit and rejects one over it", () => {
    expect(validate({ ...valid, subject: "s".repeat(LIMITS.subject) }).subject).toBeUndefined()
    expect(validate({ ...valid, subject: "s".repeat(LIMITS.subject + 1) }).subject).toContain(String(LIMITS.subject))
  })

  it("allows a message at the limit and rejects one over it", () => {
    expect(validate({ ...valid, message: "m".repeat(LIMITS.message) }).message).toBeUndefined()
    expect(validate({ ...valid, message: "m".repeat(LIMITS.message + 1) }).message).toContain(String(LIMITS.message))
  })

  it("does not report the honeypot as a field error", () => {
    expect(validate({ ...valid, website: "spam.example" })).toEqual({})
  })
})

describe("isBot", () => {
  it("is false when the honeypot is empty", () => {
    expect(isBot(valid)).toBe(false)
  })

  it("is true when the honeypot has any text", () => {
    expect(isBot({ ...valid, website: "http://spam.example" })).toBe(true)
  })
})

describe("toPayload", () => {
  it("trims the fields and maps from to email", () => {
    expect(toPayload({ from: " ada@example.com ", subject: " Hi ", message: " Body \n", website: "" })).toEqual({
      email: "ada@example.com",
      subject: "Hi",
      message: "Body",
      website: "",
    })
  })
})
