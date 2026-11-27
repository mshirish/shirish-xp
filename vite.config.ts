import { defineConfig } from "vitest/config"
import type { Plugin } from "vite"
import react from "@vitejs/plugin-react"
import { site } from "./src/data/site.ts"

/** Title and meta tags come from site.ts so index.html never hardcodes copy. */
function siteMeta(): Plugin {
  return {
    name: "site-meta",
    transformIndexHtml() {
      const title = `${site.name} — ${site.role}`
      return [
        { tag: "title", children: title, injectTo: "head" },
        { tag: "meta", attrs: { name: "description", content: site.description }, injectTo: "head" },
        { tag: "meta", attrs: { property: "og:title", content: title }, injectTo: "head" },
        { tag: "meta", attrs: { property: "og:description", content: site.description }, injectTo: "head" },
        { tag: "meta", attrs: { property: "og:type", content: "website" }, injectTo: "head" },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary" }, injectTo: "head" },
        { tag: "meta", attrs: { name: "twitter:title", content: title }, injectTo: "head" },
        { tag: "meta", attrs: { name: "twitter:description", content: site.description }, injectTo: "head" },
      ]
    },
  }
}

export default defineConfig({
  plugins: [react(), siteMeta()],
  css: {
    modules: { localsConvention: "camelCaseOnly" },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "node",
  },
})
