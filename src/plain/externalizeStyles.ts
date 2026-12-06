/**
 * The Content-Security-Policy is `style-src 'self'`, which blocks `style="…"` attributes in HTML
 * the browser parses (React sets styles through the CSSOM at runtime, which CSP allows). The
 * prerendered PlainSite has a few (the project banners draw from data), so the prerender step
 * moves each one into a stylesheet: the attribute becomes `data-ps="<n>"` and the stylesheet gets
 * `#root [data-ps="<n>"] { … }`. The `#root` id keeps it above the CSS-module class rules, as an
 * inline style was. Identical styles share one number.
 */
export function externalizeStyles(html: string): { html: string; css: string } {
  const ids = new Map<string, number>()
  // React writes the attribute as ` style="…"` with " escaped inside, so this never matches text.
  const out = html.replace(/ style="([^"]*)"/g, (_, value: string) => {
    let id = ids.get(value)
    if (id === undefined) {
      id = ids.size
      ids.set(value, id)
    }
    return ` data-ps="${id}"`
  })
  const css = [...ids].map(([value, id]) => `#root [data-ps="${id}"]{${decodeEntities(value)}}`).join("\n")
  return { html: out, css: css && `${css}\n` }
}

const ENTITIES: Record<string, string> = { "&quot;": '"', "&#x27;": "'", "&lt;": "<", "&gt;": ">", "&amp;": "&" }

/** Undoes React's attribute escaping (escapeTextForBrowser): & < > " ' . */
function decodeEntities(value: string): string {
  return value.replace(/&(?:quot|#x27|lt|gt|amp);/g, (entity) => ENTITIES[entity] ?? entity)
}
