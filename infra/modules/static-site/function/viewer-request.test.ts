import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { buildViewerRequest } from "./build.mjs"
import { apexRedirect } from "./redirect.js"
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

describe("apexRedirect", () => {
  it("sends www. names to the apex over https, keeping the path", () => {
    expect(apexRedirect("www.shirishmaharjan.dev", "/")).toBe("https://shirishmaharjan.dev/")
    expect(apexRedirect("www.shirishmaharjan.dev", "/resume/cv.pdf")).toBe("https://shirishmaharjan.dev/resume/cv.pdf")
    expect(apexRedirect("WWW.ShirishMaharjan.dev", "/")).toBe("https://shirishmaharjan.dev/")
  })

  it("keeps the query, repeated keys and bare keys as sent", () => {
    expect(apexRedirect("www.shirishmaharjan.dev", "/", { view: { value: "phone" } })).toBe(
      "https://shirishmaharjan.dev/?view=phone",
    )
    expect(
      apexRedirect("www.shirishmaharjan.dev", "/a", {
        t: { value: "1", multiValue: [{ value: "1" }, { value: "2" }] },
        q: { value: "a%20b" },
        flag: { value: "" },
      }),
    ).toBe("https://shirishmaharjan.dev/a?t=1&t=2&q=a%20b&flag")
  })

  it("leaves every other host alone", () => {
    for (const host of [
      "shirishmaharjan.dev",
      "staging.shirishmaharjan.dev",
      "d111.cloudfront.net",
      "www.",
      "",
      undefined,
    ])
      expect(apexRedirect(host, "/")).toBeNull()
    expect(apexRedirect("wwwx.shirishmaharjan.dev", "/")).toBeNull()
  })
})

type Request = { uri: string; method: string; headers?: Record<string, { value: string }>; querystring?: object }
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

  // cloudfront-js-2.0 rejects these when the function runs (every request then gets a 503), though
  // Node and the publish API accept them. Comments are stripped first.
  it("uses no syntax cloudfront-js-2.0 rejects (for…of, optional chaining, ??)", () => {
    const code = buildViewerRequest()
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "")
    expect(code).not.toMatch(/\bfor\s*\([^)]*\bof\b/)
    expect(code).not.toMatch(/\?\.[A-Za-z_$[(]/)
    expect(code).not.toMatch(/\?\?/)
  })

  it("reads its own stage's key", async () => {
    const store = { prod: "aaa111", staging: "bbb222" }
    const req = () => ({ uri: "/", method: "GET", headers: {}, querystring: {} })
    expect(await loadHandler(store, "prod")({ request: req() })).toMatchObject({ uri: "/releases/aaa111/index.html" })
    expect(await loadHandler(store, "staging")({ request: req() })).toMatchObject({
      uri: "/releases/bbb222/index.html",
    })
  })

  it("redirects www. to the apex with a 301 before reading the store", async () => {
    const res = await loadHandler(
      {},
      "prod",
    )({
      request: {
        uri: "/projects",
        method: "GET",
        headers: { host: { value: "www.shirishmaharjan.dev" } },
        querystring: { view: { value: "phone" } },
      },
    })
    expect(res).toEqual({
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: {
        location: { value: "https://shirishmaharjan.dev/projects?view=phone" },
        "cache-control": { value: "public, max-age=3600" },
      },
    })
  })

  it("serves the apex and staging names from the release", async () => {
    const store = { prod: "aaa111", staging: "bbb222" }
    const req = (host: string) => ({ uri: "/", method: "GET", headers: { host: { value: host } }, querystring: {} })
    expect(await loadHandler(store, "prod")({ request: req("shirishmaharjan.dev") })).toMatchObject({
      uri: "/releases/aaa111/index.html",
    })
    expect(await loadHandler(store, "staging")({ request: req("staging.shirishmaharjan.dev") })).toMatchObject({
      uri: "/releases/bbb222/index.html",
    })
  })

  it("answers 503 when the key is missing", async () => {
    const res = await loadHandler({}, "prod")({ request: { uri: "/", method: "GET", headers: {}, querystring: {} } })
    expect(res).toEqual({ statusCode: 503, statusDescription: "Service Unavailable" })
  })
})
