/**
 * The cross-promotion (desktop balloon line, phone banner) shows once per browser session, and
 * never when a `?view=` override chose the version (someone previewing or testing on purpose).
 */

export type PromoId = "desktop" | "phone"

/** sessionStorage key per version: each promotes the other once per session. */
export const promoKey = (id: PromoId) => `shirish-xp:promo:${id}`

type SessionStore = Pick<Storage, "getItem" | "setItem">

/** Claims made while sessionStorage is unavailable (private mode, blocked storage). */
const memory = new Set<string>()

/**
 * True the first time it's called for `id` in this browser session (and records that); false
 * after that, and always false with a `?view=` override in `search`.
 */
export function claimPromo(id: PromoId, search: string, storage: SessionStore | undefined = sessionStore()): boolean {
  if (new URLSearchParams(search).has("view")) return false
  const key = promoKey(id)
  try {
    if (!storage) throw new Error("no sessionStorage")
    if (storage.getItem(key)) return false
    storage.setItem(key, "1")
    return true
  } catch {
    // Storage blocked: fall back to once per page load.
    if (memory.has(key)) return false
    memory.add(key)
    return true
  }
}

function sessionStore(): SessionStore | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.sessionStorage
  } catch {
    return undefined
  }
}
