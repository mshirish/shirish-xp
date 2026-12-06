import { readFileSync } from "node:fs"
import { defineConfig } from "vitest/config"
import { loadEnv, type HtmlTagDescriptor, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import QRCode from "qrcode"
import { releaseUri } from "./infra/modules/static-site/function/releaseUri.js"
import { buildInfo } from "./scripts/release/env.mjs"
import { E2E_CONTACT_API, E2E_SITE_URL } from "./e2e/contactApi.ts"
import { site } from "./src/data/site.ts"

/** Share image in public/. A placeholder until the final logo lands, then regenerated from it. */
const OG_IMAGE = { path: "/og.png", width: 1200, height: 630 }

/**
 * Title, meta, Open Graph and Twitter tags come from site.ts so index.html never hardcodes copy.
 * `siteUrl` (VITE_SITE_URL) makes the image and canonical URLs absolute, as link previews require.
 */
function siteMeta(siteUrl: string): Plugin {
  return {
    name: "site-meta",
    transformIndexHtml() {
      const title = `${site.name} — ${site.role}`
      const image = `${siteUrl}${OG_IMAGE.path}`
      const imageAlt = `${site.name}, ${site.role}`
      const meta = (key: "name" | "property", id: string, content: string): HtmlTagDescriptor => ({
        tag: "meta",
        attrs: { [key]: id, content },
        injectTo: "head",
      })
      const tags: HtmlTagDescriptor[] = [
        { tag: "title", children: title, injectTo: "head" },
        meta("name", "description", site.description),
        meta("property", "og:type", "website"),
        meta("property", "og:site_name", site.name),
        meta("property", "og:title", title),
        meta("property", "og:description", site.description),
        meta("property", "og:image", image),
        meta("property", "og:image:width", String(OG_IMAGE.width)),
        meta("property", "og:image:height", String(OG_IMAGE.height)),
        meta("property", "og:image:alt", imageAlt),
        meta("name", "twitter:card", "summary_large_image"),
        meta("name", "twitter:title", title),
        meta("name", "twitter:description", site.description),
        meta("name", "twitter:image", image),
        meta("name", "twitter:image:alt", imageAlt),
      ]
      if (siteUrl) {
        tags.push(meta("property", "og:url", `${siteUrl}/`))
        tags.push({ tag: "link", attrs: { rel: "canonical", href: `${siteUrl}/` }, injectTo: "head" })
      }
      return tags
    },
  }
}

/**
 * `virtual:site-qr`: the site URL as a QR code SVG, made at build time (no runtime dependency).
 * An empty string without VITE_SITE_URL (dev), and the balloon then hides "Scan QR code".
 */
function siteQr(siteUrl: string): Plugin {
  const id = "virtual:site-qr"
  const resolved = `\0${id}`
  return {
    name: "site-qr",
    resolveId: (source) => (source === id ? resolved : undefined),
    async load(source) {
      if (source !== resolved) return
      const svg = siteUrl
        ? await QRCode.toString(`${siteUrl}/`, { type: "svg", margin: 0, errorCorrectionLevel: "M" })
        : ""
      return `export default ${JSON.stringify(svg)}`
    },
  }
}

/** The security headers CloudFront sends (infra/modules/static-site/security-headers.json). */
interface SecurityHeaders {
  contentSecurityPolicy: Record<string, string>
  frameOptions: string
  framedPathPatterns: string[]
  framedFrameAncestors: string
  framedFrameOptions: string
  referrerPolicy: string
  permissionsPolicy: string
}

/** A CloudFront path pattern as a RegExp: `*` matches anything, including `/`. */
function pathPattern(pattern: string): RegExp {
  const escape = (part: string) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")
  return new RegExp(`^${pattern.split("*").map(escape).join(".*")}$`)
}

/**
 * `vite preview` (and so every e2e test) behaves like CloudFront:
 * - It sends the same security headers, so a change that breaks the Content-Security-Policy fails
 *   e2e instead of production. Not in dev: the dev server injects CSS through <style> tags, which
 *   style-src 'self' blocks. HSTS is left out (it means nothing on http://localhost).
 * - A build with a release base (`/releases/<id>/`, npm run build:e2e-release) is served the way
 *   the viewer-request function serves it: every path goes through `releaseUri` (the function's
 *   own, unit-tested logic) with the release `<id>`. A request header `x-release-pointer` stands in
 *   for the KeyValueStore moving on to another release, so e2e can check an open tab survives it.
 */
function previewLikeCloudFront(): Plugin {
  const headers = JSON.parse(
    readFileSync(new URL("./infra/modules/static-site/security-headers.json", import.meta.url), "utf8"),
  ) as SecurityHeaders
  const csp = (directives: Record<string, string>) =>
    Object.entries(directives)
      .map(([name, value]) => `${name} ${value}`)
      .join("; ")
  const framedPaths = headers.framedPathPatterns.map(pathPattern)
  let release: string | undefined
  return {
    name: "preview-like-cloudfront",
    configResolved(config) {
      release = /^\/releases\/([^/]+)\/$/.exec(config.base)?.[1]
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url ?? "/"
        const queryAt = url.indexOf("?")
        const path = queryAt === -1 ? url : url.slice(0, queryAt)
        const query = queryAt === -1 ? "" : url.slice(queryAt)

        // Only the resume PDFs may be framed (by the Resume window), and only by 'self'.
        const framed = framedPaths.some((re) => re.test(decodeURI(path)))
        const directives = framed
          ? { ...headers.contentSecurityPolicy, "frame-ancestors": headers.framedFrameAncestors }
          : headers.contentSecurityPolicy
        res.setHeader("Content-Security-Policy", csp(directives))
        res.setHeader("X-Frame-Options", framed ? headers.framedFrameOptions : headers.frameOptions)
        res.setHeader("X-Content-Type-Options", "nosniff")
        res.setHeader("Referrer-Policy", headers.referrerPolicy)
        res.setHeader("Permissions-Policy", headers.permissionsPolicy)

        if (release) {
          const pointer = req.headers["x-release-pointer"]
          const uri = releaseUri(path, typeof pointer === "string" ? pointer : release)
          if (uri === null) {
            res.statusCode = 503
            res.end()
            return
          }
          req.url = uri + query
        }
        next()
      })
    },
  }
}

/**
 * `/version.json` in every build: the release pipeline polls it to see which release a stage
 * serves. Through the release pointer it's always the current release's file.
 */
function versionFile(build: { sha?: string; date?: string }): Plugin {
  return {
    name: "version-file",
    apply: "build",
    generateBundle() {
      if (this.environment?.config.consumer !== "client") return
      const source = `${JSON.stringify({ sha: build.sha ?? "dev", date: build.date ?? null })}\n`
      this.emitFile({ type: "asset", fileName: "version.json", source })
    },
  }
}

/*
 * `vite build --mode e2e` (npm run build:e2e) is a production build for Playwright: the contact
 * mock is off, as in production, and the contact API is a stand-in address the e2e tests answer.
 * The site URL is a stand-in too, so the QR code and the phone's share link exist.
 *
 * Release builds (release.yml) set VITE_BUILD_SHA, which makes the base `/releases/<sha>/`: the
 * build's index.html then loads its own assets and lazy chunks from its own release path, so a
 * tab opened before the pointer moves on keeps working (infra/modules/static-site/README.md).
 */

export default defineConfig(({ mode }) => {
  const e2e = mode === "e2e"
  const env = loadEnv(mode, process.cwd(), "VITE_")
  const siteUrl = e2e ? E2E_SITE_URL : (env.VITE_SITE_URL ?? "").replace(/\/+$/, "")
  // A release (VITE_BUILD_SHA set) gets base /releases/<sha>/ and must have a date and the contact API.
  const build = buildInfo(env)
  return {
    base: build.base,
    // No SPA fallback: the site routes by #hash, and like CloudFront a missing file is a real 404.
    appType: "mpa",
    define: e2e
      ? {
          "import.meta.env.VITE_CONTACT_API_URL": JSON.stringify(E2E_CONTACT_API),
          "import.meta.env.VITE_SITE_URL": JSON.stringify(E2E_SITE_URL),
        }
      : {},
    plugins: [react(), siteMeta(siteUrl), siteQr(siteUrl), previewLikeCloudFront(), versionFile(build)],
    css: {
      modules: { localsConvention: "camelCaseOnly" },
    },
    test: {
      include: ["src/**/*.test.{ts,tsx}", "infra/**/*.test.ts", "scripts/**/*.test.ts"],
      environment: "node",
    },
  }
})
