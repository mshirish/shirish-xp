/** Joins class names, skipping falsy ones. (The phone keeps its own copy: it never imports src/os.) */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ")
}
