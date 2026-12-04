/**
 * Fills `{key}` placeholders in copy from `src/data`, e.g.
 * `format("Opening {version} resume…", { version: "Full Stack" })`. Unknown keys stay as written.
 */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key]
    return value === undefined ? match : String(value)
  })
}

/** The `one` or `other` copy for a count, with `{count}` filled: "1 term", "12 terms". */
export function plural(count: number, forms: { one: string; other: string }): string {
  return format(count === 1 ? forms.one : forms.other, { count })
}
