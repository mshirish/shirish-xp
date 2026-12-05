import { defineConfig } from "vitest/config"
import { loadEnv, type HtmlTagDescriptor, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import { E2E_CONTACT_API } from "./e2e/contactApi.ts"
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

/*
 * `vite build --mode e2e` (npm run build:e2e) is a production build for Playwright: the contact
 * mock is off, as in production, and the contact API is a stand-in address the e2e tests answer.
 */

export default defineConfig(({ mode }) => ({
  define: mode === "e2e" ? { "import.meta.env.VITE_CONTACT_API_URL": JSON.stringify(E2E_CONTACT_API) } : {},
  plugins: [react(), siteMeta((loadEnv(mode, process.cwd(), "VITE_").VITE_SITE_URL ?? "").replace(/\/+$/, ""))],
  css: {
    modules: { localsConvention: "camelCaseOnly" },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "node",
  },
}))
