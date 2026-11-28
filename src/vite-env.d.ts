/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Contact API endpoint (POST JSON). Unset in dev: Contact Me uses a mock sender. */
  readonly VITE_CONTACT_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
