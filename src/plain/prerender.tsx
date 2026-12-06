import { StrictMode } from "react"
import { renderToString } from "react-dom/server"
import { PlainSite } from "./PlainSite"

export { externalizeStyles } from "./externalizeStyles"

/**
 * SSR entry for the build-time prerender (scripts/prerender.mjs): PlainSite as static HTML,
 * so crawlers and no-JS visitors get real content. Never imported by the client.
 */
export function render(): string {
  return renderToString(
    <StrictMode>
      <PlainSite />
    </StrictMode>,
  )
}
