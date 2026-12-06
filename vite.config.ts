import { readFileSync } from "node:fs"
import { defineConfig } from "vitest/config"
import { loadEnv, type HtmlTagDescriptor, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import QRCode from "qrcode"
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
  framedPathPattern: string
  framedFrameAncestors: string
  framedFrameOptions: string
  referrerPolicy: string
  permissionsPolicy: string
}

/**
 * `vite preview` (and so every e2e test) sends the same security headers as CloudFront, so a
 * change that breaks the Content-Security-Policy fails e2e instead of production. Not in dev:
 * the dev server injects CSS through <style> tags, which style-src 'self' blocks. HSTS is left
 * out (it means nothing on http://localhost).
 */
function previewSecurityHeaders(): Plugin {
  const headers = JSON.parse(
    readFileSync(new URL("./infra/modules/static-site/security-headers.json", import.meta.url), "utf8"),
  ) as SecurityHeaders
  const csp = (directives: Record<string, string>) =>
    Object.entries(directives)
      .map(([name, value]) => `${name} ${value}`)
      .join("; ")
  const framedPrefix = headers.framedPathPattern.replace(/\*$/, "")
  return {
    name: "preview-security-headers",
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        // The resume PDFs are framed by the Resume window, so only they may be framed by 'self'.
        const framed = decodeURI(req.url ?? "").startsWith(framedPrefix)
        const directives = framed
          ? { ...headers.contentSecurityPolicy, "frame-ancestors": headers.framedFrameAncestors }
          : headers.contentSecurityPolicy
        res.setHeader("Content-Security-Policy", csp(directives))
        res.setHeader("X-Frame-Options", framed ? headers.framedFrameOptions : headers.frameOptions)
        res.setHeader("X-Content-Type-Options", "nosniff")
        res.setHeader("Referrer-Policy", headers.referrerPolicy)
        res.setHeader("Permissions-Policy", headers.permissionsPolicy)
        next()
      })
    },
  }
}

/*
 * `vite build --mode e2e` (npm run build:e2e) is a production build for Playwright: the contact
 * mock is off, as in production, and the contact API is a stand-in address the e2e tests answer.
 * The site URL is a stand-in too, so the QR code and the phone's share link exist.
 */

export default defineConfig(({ mode }) => {
  const e2e = mode === "e2e"
  const siteUrl = e2e ? E2E_SITE_URL : (loadEnv(mode, process.cwd(), "VITE_").VITE_SITE_URL ?? "").replace(/\/+$/, "")
  return {
    define: e2e
      ? {
          "import.meta.env.VITE_CONTACT_API_URL": JSON.stringify(E2E_CONTACT_API),
          "import.meta.env.VITE_SITE_URL": JSON.stringify(E2E_SITE_URL),
        }
      : {},
    plugins: [react(), siteMeta(siteUrl), siteQr(siteUrl), previewSecurityHeaders()],
    css: {
      modules: { localsConvention: "camelCaseOnly" },
    },
    test: {
      include: ["src/**/*.test.{ts,tsx}", "infra/**/*.test.ts"],
      environment: "node",
    },
  }
})
