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
 * POSTs the message as JSON. Without a URL (local dev) it resolves after
 * MOCK_DELAY_MS instead, so the form can be tried without the API.
 * Rejects with SendError on a network failure or a non-2xx response.
 */
export async function sendMessage(payload: ContactPayload, options: SendOptions = {}): Promise<void> {
  const url = options.url?.trim()
  if (!url) {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS))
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
