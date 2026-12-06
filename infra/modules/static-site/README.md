# static-site

The site's hosting: one private S3 bucket of immutable releases, a release pointer (CloudFront KeyValueStore + viewer-request function), and one CloudFront distribution per stage (`prod`, `staging`).

```
viewer ─► CloudFront <stage> ─► function: kvs.get("<stage>") → /releases/<sha><path> ─► S3 (private, OAC)
```

## What it creates

| Resource | Notes |
|---|---|
| S3 bucket | Private: public access blocked, `BucketOwnerEnforced`, SSE-S3, TLS only. Content only under `releases/<sha>/`, uploaded once and never overwritten. |
| Bucket policy | `s3:GetObject` on `releases/*` and `s3:ListBucket` for `cloudfront.amazonaws.com`, only when `AWS:SourceArn` is one of the two distributions. ListBucket makes a missing key a 404 instead of a 403. |
| Lifecycle | `releases/` objects expire 120 days after upload; incomplete multipart uploads after 1 day. |
| KeyValueStore `shirish-xp-releases` | Keys `prod` and `staging`, created with the value `placeholder`. Terraform ignores later values: the release pipeline owns them. |
| `releases/placeholder/` | A "deploying soon" page served until the first release. |
| Functions `shirish-xp-<stage>-release` | cloudfront-js-2.0, viewer-request. Same code, each with its stage's key. |
| Distributions ×2 | OAC to S3, the function on every behaviour, HTTP/2 + HTTP/3, compression, IPv6, `PriceClass_100`, the default `*.cloudfront.net` certificate, HTTP → HTTPS. |
| Response headers policies ×2 | Security headers (below); the second one only for `/resume/*`. |

## The release pointer

`function/viewer-request.js` is what CloudFront runs. It's **generated**: `npm run cf-function` joins `function/handler.js` (the KeyValueStore read) with `function/releaseUri.js` (the path logic, a pure function). `function/viewer-request.test.ts` (Vitest, part of `npm test`) tests the logic, runs the generated handler against a stand-in KeyValueStore, and fails if the committed file is out of date.

- `/` → `/releases/<sha>/index.html`; any path ending in `/` gets `index.html`; everything else → `/releases/<sha><path>`.
- Paths already under `/releases/` pass through unchanged. That lets a build address its own files (see "Contract for the release pipeline").
- A missing key or a malformed value (not `[0-9A-Za-z-]{1,64}`) → `503`, never a guess.
- One function per stage, not one shared function: telling the distributions apart inside the function would need their ids, and those would make a dependency cycle.

## Caching: one policy, no invalidations

Both behaviours use the managed **CachingOptimized** policy. That's safe because the function runs before the cache lookup, so the cache key is the rewritten path, `/releases/<sha>/…`. Every release has its own keys, so the edge never holds a stale copy of the current release. Moving the pointer makes `/` resolve to a new key at once, so **deploys and rollbacks need no invalidation**. Query strings and cookies aren't part of the key or forwarded (the site routes by `#hash`, and `?view=` is read in the browser).

The browser cache is separate and depends on the `Cache-Control` each object is uploaded with.

## Security headers

Defined once in `security-headers.json`. Terraform builds the CloudFront policies from it, and `vite.config.ts` sends the same headers from `vite preview`, so every e2e test runs under the production CSP (`e2e/csp.spec.ts` and `e2e/phone-csp.spec.ts` fail on any violation). HSTS (1 year, includeSubDomains), `nosniff`, `strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and:

```
default-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; style-src 'self';
script-src 'self'; connect-src 'self' https://dev-pilot-blush.vercel.app; frame-ancestors 'none';
base-uri 'self'; form-action 'self'
```

Additions to the base policy, and why:

- **`connect-src https://dev-pilot-blush.vercel.app`**: DevPilot's `warmupUrl` (a no-cors request that wakes its free-tier backend). `src/features/projects/csp.test.ts` fails if a project's warm-up origin is missing.
- **`/resume/*` may be framed by the site** (`frame-ancestors 'self'`, `X-Frame-Options: SAMEORIGIN`): the Resume window shows the PDF in an `<iframe>`, which `DENY` would block. Only that path gets the relaxed policy (its own cache behaviour); the rest stays `DENY`.

To keep it this strict, the page itself changed:

- `index.html` has no inline `<script>` or `<style>`: `public/no-flash.js` and `src/styles/prerendered.css` replace them.
- Sounds aren't inlined as `data:` URLs (`?no-inline`).
- The prerendered PlainSite's `style=""` attributes become a stylesheet (`src/plain/externalizeStyles.ts`).

## Contract for the release pipeline (Prompt C)

- Upload each build once to `releases/<sha>/` and skip it if it's already there. Never write anywhere else, and never touch `releases/placeholder/`.
- `Cache-Control` on upload:
  - `assets/*`: `public, max-age=31536000, immutable` (hashed names).
  - Everything else (`index.html`, `no-flash.js`, `favicon.svg`, `og.png`, `resume/*`, `version.json`): `public, max-age=0, must-revalidate`.
- **Build with `--base /releases/<sha>/`** so `index.html` loads that build's own hashed assets and lazy chunks straight from `/releases/<sha>/…` (passed through by the function). Without it, a tab opened before a release asks for its old chunks after the pointer moves, and gets 404s. Unhashed root files (`/resume/…`, `/og.png`) still follow the pointer.
- Releasing = `PutKey <stage> <sha>` on the KeyValueStore (needs the current ETag from `DescribeKeyValueStore`). Pruning keeps the last 10 releases plus whatever `prod` and `staging` point at.
- **Release at least every ~100 days.** The 120-day lifecycle rule counts from upload, so it also expires the release prod still serves if nothing newer was uploaded. A scheduled re-release of the current prod sha (a new upload under a new id) would cover quiet periods.
