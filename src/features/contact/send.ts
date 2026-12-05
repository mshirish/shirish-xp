import type { ContactPayload } from "./validate"

export const MOCK_DELAY_MS = 800

export interface SendOptions {
  /** API endpoint. Without one, development uses the mock sender and production refuses. */
  url?: string
  /** Development build (the mock is allowed). Defaults to `import.meta.env.DEV`. */
  dev?: boolean
  fetch?: typeof fetch
  signal?: AbortSignal
}

export class SendError extends Error {
  readonly status: number | null
  /** "unconfigured": a production build without the API URL; nothing was sent. */
  readonly reason: "http" | "network" | "unconfigured"
  constructor(message: string, status: number | null = null, reason: SendError["reason"] = "http") {
    super(message)
    this.name = "SendError"
    this.status = status
    this.reason = reason
  }
}

/**
 * Development only: with this localStorage key set to "500", the mock sender fails like the API
 * returning HTTP 500, so the error path can be tried by hand. Production builds ignore it.
 */
export const MOCK_FAILURE_KEY = "shirish:contact-mock"

function mockShouldFail(): boolean {
  // Static check: a production build compiles this to `return false` and drops the flag.
  if (!import.meta.env.DEV) return false
  try {
    return globalThis.localStorage?.getItem(MOCK_FAILURE_KEY) === "500"
  } catch {
    return false
  }
}

/**
 * True when the contact form can actually send: an API URL is configured, or this is a
 * development build (which uses the mock). A production build without the URL can't, and the
 * contact screens say so instead of pretending.
 */
export function contactFormAvailable({ url = contactApiUrl, dev = import.meta.env.DEV } = {}): boolean {
  return Boolean(url?.trim()) || dev
}

/**
 * POSTs the message as JSON. Without a URL, a development build resolves after MOCK_DELAY_MS
 * (the mock), and a production build rejects without sending anything.
 * Rejects with SendError on a network failure or a non-2xx response.
 */
export async function sendMessage(payload: ContactPayload, options: SendOptions = {}): Promise<void> {
  const url = options.url?.trim()
  if (!url) {
    if (!(options.dev ?? import.meta.env.DEV)) {
      throw new SendError("The contact API isn't configured", null, "unconfigured")
    }
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS))
    if (mockShouldFail()) throw new SendError("HTTP 500 (mock)", 500)
    return
  }
  const doFetch = options.fetch ?? fetch
  let res: Response
  try {
    res = await doFetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: options.signal,
    })
  } catch (err) {
    throw new SendError(err instanceof Error ? err.message : "Network error", null, "network")
  }
  if (!res.ok) throw new SendError(`HTTP ${res.status}`, res.status)
}

/** The configured API URL; undefined in development, and in a misconfigured production build. */
export const contactApiUrl: string | undefined = import.meta.env.VITE_CONTACT_API_URL
