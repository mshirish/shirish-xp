/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Contact API endpoint (POST JSON). Unset in dev: Contact Me uses a mock sender. */
  readonly VITE_CONTACT_API_URL?: string
  /** The public site URL (no trailing slash). Unset in dev: no QR code, the phone shows the current origin. */
  readonly VITE_SITE_URL?: string
  /** The commit a release was built from (release.yml). Also makes the base /releases/<sha>/. Unset locally. */
  readonly VITE_BUILD_SHA?: string
  /** The release's build date, YYYY-MM-DD (release.yml). Unset locally. */
  readonly VITE_BUILD_DATE?: string
}

/** The site URL as a QR code SVG, made at build time by vite.config.ts; "" without VITE_SITE_URL. */
declare module "virtual:site-qr" {
  const svg: string
  export default svg
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
