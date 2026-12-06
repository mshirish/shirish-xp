import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { buildViewerRequest } from "./build.mjs"
import { releaseUri } from "./releaseUri.js"

const SHA = "2fd874c0a1b2c3d4e5f60718293a4b5c6d7e8f90"

describe("releaseUri", () => {
  it("serves index.html for the root and any directory", () => {
    expect(releaseUri("/", SHA)).toBe(`/releases/${SHA}/index.html`)
    expect(releaseUri("/docs/", SHA)).toBe(`/releases/${SHA}/docs/index.html`)
  })

  it("prefixes files with the release", () => {
    expect(releaseUri("/assets/index-Bg_u7Lfv.js", SHA)).toBe(`/releases/${SHA}/assets/index-Bg_u7Lfv.js`)
    expect(releaseUri("/resume/A%20B.pdf", "placeholder")).toBe("/releases/placeholder/resume/A%20B.pdf")
  })

  it("passes paths already under /releases/ through", () => {
    expect(releaseUri("/releases/abc123/assets/x.js", SHA)).toBe("/releases/abc123/assets/x.js")
    expect(releaseUri("/releasesx/a", SHA)).toBe(`/releases/${SHA}/releasesx/a`)
  })

  it("refuses a missing or malformed release id", () => {
    for (const bad of ["", "../x", "a/b", "a b", "x".repeat(65)]) expect(releaseUri("/", bad)).toBeNull()
  })
})

type Request = { uri: string; method: string }
type Handler = (event: { request: Request }) => Promise<Request | { statusCode: number }>

/** The generated function as CloudFront runs it, with a stand-in for the `cloudfront` module. */
function loadHandler(store: Record<string, string>, key: string): Handler {
  const code = buildViewerRequest().replace('import cf from "cloudfront"', "").replace("__RELEASE_KEY__", key)
  const cf = {
    kvs: () => ({
      get: async (k: string) => {
        if (k in store) return store[k]
        throw new Error(`Key ${k} not found`)
      },
    }),
  }
  return new Function("cf", `${code}\nreturn handler`)(cf) as Handler
}

describe("viewer-request.js", () => {
  it("is up to date with handler.js and releaseUri.js (npm run cf-function)", () => {
    const committed = readFileSync(new URL("viewer-request.js", import.meta.url), "utf8").replace(/\r\n/g, "\n")
    expect(committed).toBe(buildViewerRequest())
  })

  it("fits CloudFront's limits: one import, one key placeholder, under 10 KB", () => {
    const code = buildViewerRequest()
    expect(code.match(/^import /gm)).toEqual(["import "])
    expect(code).not.toMatch(/^export /m)
    expect(code.split("__RELEASE_KEY__")).toHaveLength(2)
    expect(new TextEncoder().encode(code).length).toBeLessThan(10 * 1024)
  })

  it("reads its own stage's key", async () => {
    const store = { prod: "aaa111", staging: "bbb222" }
    const req = () => ({ uri: "/", method: "GET" })
    expect(await loadHandler(store, "prod")({ request: req() })).toMatchObject({ uri: "/releases/aaa111/index.html" })
    expect(await loadHandler(store, "staging")({ request: req() })).toMatchObject({
      uri: "/releases/bbb222/index.html",
    })
  })

  it("answers 503 when the key is missing", async () => {
    const res = await loadHandler({}, "prod")({ request: { uri: "/", method: "GET" } })
    expect(res).toEqual({ statusCode: 503, statusDescription: "Service Unavailable" })
  })
})
