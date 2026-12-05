/**
 * Shared by the desktop (a11y.spec.ts) and phone (phone-a11y.spec.ts) accessibility specs.
 * A hand-written subset of axe's serious/critical rules (names, alt text, ids, ARIA references,
 * focusable content hidden from AT, text contrast on solid backgrounds). Swap for
 * @axe-core/playwright if it's added as a dependency.
 */
export function audit(): string[] {
  const issues: string[] = []
  const describe = (el: Element) =>
    `<${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}> "${(el.textContent ?? "").trim().slice(0, 40)}"`

  const accessibleName = (el: HTMLElement): string => {
    const label = el.getAttribute("aria-label")
    if (label) return label
    const labelledBy = el.getAttribute("aria-labelledby")
    if (labelledBy)
      return labelledBy
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent ?? "")
        .join(" ")
        .trim()
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
      return (el.labels?.[0]?.textContent ?? el.title).trim()
    }
    // textContent too: visually hidden text (a 1px clipped label) still names the element.
    return (el.innerText || el.textContent || el.querySelector("img")?.alt || el.title || "").trim()
  }

  /** Not exposed to assistive tech: inert (the phone's covered screens) or visibility: hidden. */
  const notExposed = (el: Element) => !!el.closest("[inert]") || getComputedStyle(el).visibility === "hidden"

  if (!document.documentElement.lang) issues.push("<html> has no lang")
  if (!document.title) issues.push("no <title>")

  const interactive =
    "button, a[href], input:not([type=hidden]), textarea, select, [role=button], [role=menuitem], [role=tab], [role=dialog], [role=menu]"
  for (const el of document.querySelectorAll<HTMLElement>(interactive)) {
    if (el.closest("[aria-hidden=true]")) {
      if (el.tabIndex >= 0 && !el.closest("[inert]")) issues.push(`focusable inside aria-hidden: ${describe(el)}`)
      continue
    }
    if (notExposed(el)) continue
    if (!accessibleName(el)) issues.push(`no accessible name: ${describe(el)}`)
  }
  for (const el of document.querySelectorAll("iframe:not([title])"))
    issues.push(`iframe without title: ${describe(el)}`)
  for (const el of document.querySelectorAll("img:not([alt])"))
    issues.push(`img without alt: ${(el as HTMLImageElement).src}`)
  for (const el of document.querySelectorAll<HTMLElement>("svg[role=img]")) {
    if (el.closest("[aria-hidden=true]") || notExposed(el)) continue
    if (!accessibleName(el)) issues.push("svg role=img without a name")
  }

  const counts = new Map<string, number>()
  for (const el of document.querySelectorAll("[id]")) counts.set(el.id, (counts.get(el.id) ?? 0) + 1)
  for (const [id, n] of counts) if (n > 1) issues.push(`duplicate id "${id}" ×${n}`)

  for (const attr of ["aria-labelledby", "aria-describedby", "aria-controls"]) {
    for (const el of document.querySelectorAll(`[${attr}]`)) {
      for (const id of el.getAttribute(attr)!.split(" ")) {
        if (!document.getElementById(id)) issues.push(`${attr} points at missing #${id}`)
      }
    }
  }
  for (const el of document.querySelectorAll("a a, a button, button a, button button"))
    issues.push(`nested interactive: ${describe(el)}`)
  for (const el of document.querySelectorAll<HTMLElement>("[tabindex]"))
    if (el.tabIndex > 0) issues.push(`tabindex > 0: ${describe(el)}`)

  // Contrast, only where the text sits on a solid, opaque background (gradients and photos need a human).
  const rgba = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number)
  const luminance = ([r, g, b]: number[]) => {
    const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!)
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const checked = new Set<Element>()
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement
    if (!el || checked.has(el) || !node.textContent?.trim()) continue
    checked.add(el)
    if (
      el.closest("script, style, svg, .visually-hidden, [hidden], [aria-hidden=true], [disabled], [aria-disabled=true]")
    )
      continue
    const box = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    if (!box.width || !box.height || style.visibility === "hidden") continue

    let background: number[] | null = null
    for (let a: Element | null = el; a; a = a.parentElement) {
      const s = getComputedStyle(a)
      if (s.backgroundImage !== "none") break
      const bg = rgba(s.backgroundColor)
      if ((bg[3] ?? 1) === 0) continue
      if ((bg[3] ?? 1) === 1) background = bg
      break
    }
    if (!background) continue
    const fg = rgba(style.color)
    const alpha = fg[3] ?? 1
    const blended = [0, 1, 2].map((i) => fg[i]! * alpha + background![i]! * (1 - alpha))
    const [hi, lo] = [luminance(blended), luminance(background)].sort((x, y) => y - x)
    const ratio = (hi! + 0.05) / (lo! + 0.05)
    const size = parseFloat(style.fontSize)
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
    if (ratio < (large ? 3 : 4.5))
      issues.push(
        `contrast ${ratio.toFixed(2)}:1 ${describe(el)} (${style.color} on rgb(${background.slice(0, 3).join(", ")}))`,
      )
  }
  return [...new Set(issues)]
}
