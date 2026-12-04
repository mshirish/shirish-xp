import type { ContactPayload } from "./validate"

export const MOCK_DELAY_MS = 800

export interface SendOptions {
  /** API endpoint. Empty or undefined uses the mock sender. */
  url?: string
  fetch?: typeof fetch
  signal?: AbortSignal
}

export class SendError extends Error {
  readonly status: number | null
  constructor(message: string, status: number | null = null) {
    super(message)
    this.name = "SendError"
    this.status = status
  }
}

/**
 * Dev and tests only: with this localStorage key set to "500", the mock sender fails like the
 * API returning HTTP 500, so the error path can be tried. A site built with the API URL never
 * uses the mock, so this never affects real visitors.
 */
export const MOCK_FAILURE_KEY = "shirish:contact-mock"

function mockShouldFail(): boolean {
  try {
    return globalThis.localStorage?.getItem(MOCK_FAILURE_KEY) === "500"
  } catch {
    return false
  }
}

/**
 * POSTs the message as JSON. Without a URL (local dev) it resolves after
 * MOCK_DELAY_MS instead, so the form can be tried without the API.
 * Rejects with SendError on a network failure or a non-2xx response.
 */
export async function sendMessage(payload: ContactPayload, options: SendOptions = {}): Promise<void> {
  const url = options.url?.trim()
  if (!url) {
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
    throw new SendError(err instanceof Error ? err.message : "Network error")
  }
  if (!res.ok) throw new SendError(`HTTP ${res.status}`, res.status)
}

/** The configured API URL, or undefined in dev. */
export const contactApiUrl: string | undefined = import.meta.env.VITE_CONTACT_API_URL
