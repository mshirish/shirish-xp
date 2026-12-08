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
| Lifecycle | Incomplete multipart uploads are cleaned up after 1 day. No age-based expiry on `releases/` (see Pruning). |
| KeyValueStore `shirish-xp-releases` | Keys `prod` and `staging`, created with the value `placeholder`. Terraform ignores later values: the release pipeline owns them. |
| `releases/placeholder/` | A "deploying soon" page served until the first release. |
| Functions `shirish-xp-<stage>-release` | cloudfront-js-2.0, viewer-request. Same code, each with its stage's key. |
| Distributions ×2 | OAC to S3, the function on every behaviour, HTTP/2 + HTTP/3, compression, IPv6, `PriceClass_100`, HTTP → HTTPS. With `custom_domain`: the stage's names as aliases, the ACM certificate (SNI, TLS 1.2+); without: the default `*.cloudfront.net` certificate. |
| Route 53 alias records | With `custom_domain`: A and AAAA for each name, pointing at its stage's distribution. |
| Response headers policies ×2 | Security headers (below); the second one only for the resume PDFs (`/resume/*`, `/releases/*/resume/*`). |

## The release pointer

`function/viewer-request.js` is what CloudFront runs. It's **generated**: `npm run cf-function` joins `function/handler.js` (the KeyValueStore read) with `function/redirect.js` (www → apex) and `function/releaseUri.js` (the path logic), both pure functions. CloudFront allows one function per event type, so this one does both. `function/viewer-request.test.ts` (Vitest, part of `npm test`) tests the logic, runs the generated handler against a stand-in KeyValueStore, and fails if the committed file is out of date.

- A `www.` host → `301` to the same path and query on the name without `www.`, over https (cached an hour). Checked first, so it costs no KeyValueStore read.
- `/` → `/releases/<sha>/index.html`; any path ending in `/` gets `index.html`; everything else → `/releases/<sha><path>`.
- Paths already under `/releases/` pass through unchanged. That lets a build address its own files (see "Contract for the release pipeline").
- A missing key or a malformed value (not `[0-9A-Za-z-]{1,64}`) → `503`, never a guess.
- **cloudfront-js-2.0 isn't Node.** Publishing accepts code the runtime then rejects on every request (a 503 for the whole site): `for…of` is one example. The unit tests check the generated code for it. After any apply that changes the functions, run them in CloudFront's own runtime: `bash infra/modules/static-site/function/test-function.sh` (read-only `test-function` on the LIVE stage: apex `/` and `/version.json`, www → apex with a query, staging `/`).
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
- **The resume PDFs may be framed by the site** (`frame-ancestors 'self'`, `X-Frame-Options: SAMEORIGIN`): the Resume window shows the PDF in an `<iframe>`, which `DENY` would block. A release build links it at `/releases/<sha>/resume/…` and PlainSite at `/resume/…`, so both patterns get the relaxed policy (their own cache behaviours); everything else stays `DENY`.

To keep it this strict, the page itself changed:

- `index.html` has no inline `<script>` or `<style>`: `public/no-flash.js` and `src/styles/prerendered.css` replace them.
- Sounds aren't inlined as `data:` URLs (`?no-inline`).
- The prerendered PlainSite's `style=""` attributes become a stylesheet (`src/plain/externalizeStyles.ts`).

## Release builds: base `/releases/<sha>/`

`vite.config.ts` sets the base to `/releases/<sha>/` when `VITE_BUILD_SHA` is set (release.yml sets it). The build's `index.html`, served at `/` through the pointer, then loads its own scripts, styles, fonts, images, videos and lazy chunks straight from `/releases/<sha>/…`, which the function passes through unchanged. A tab opened before a release keeps working after the pointer moves on, until that release is pruned. Unhashed root paths (`/version.json`, PlainSite's `/resume/…` links) still follow the pointer, so they always give the current release.

e2e proves it. `npm run build:e2e-release` builds with `--base /releases/e2e-release/`, and `vite preview` serves it the way CloudFront does: every path goes through `releaseUri`, the function's own logic, and a request header stands in for the pointer moving. The `release-base` and `release-base-phone` Playwright projects run `release-base.spec.ts` and the CSP, PlainSite, smoke and resume/contact specs against it. They check that:
- every asset comes from the release path;
- `/version.json` resolves;
- the prerender's links carry the base;
- a lazy chunk still loads after the pointer moves;
- both PDF paths may be framed.

## Pruning

Only the release pipeline deletes releases. It keeps the last 10 plus whatever `prod` and `staging` point at, and never `releases/placeholder/`. There's no age-based lifecycle rule: expiry counts from upload, so it would eventually delete the release prod still serves if nothing newer shipped. An old release is a few MB, so keeping some costs cents.

## Contract for the release pipeline (Prompt C)

- Build once with `VITE_BUILD_SHA=<sha>` and `VITE_BUILD_DATE=<YYYY-MM-DD>` (base `/releases/<sha>/`, plus `version.json` and the `ver` line).
- Upload it once to `releases/<sha>/` and skip it if it's already there. Never write anywhere else.
- `Cache-Control` on upload:
  - `assets/*`: `public, max-age=31536000, immutable` (hashed names).
  - Everything else (`index.html`, `no-flash.js`, `favicon.svg`, `og.png`, `resume/*`, `version.json`): `public, max-age=0, must-revalidate`.
- Releasing = `PutKey <stage> <sha>` on the KeyValueStore (it needs the current ETag from `DescribeKeyValueStore`). Then poll `<stage URL>/version.json` until it shows the sha.
