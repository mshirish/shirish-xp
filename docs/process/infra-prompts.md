# AWS infrastructure — prompt playbook

Replaces Prompts 10 and 11 in claude-code-prompts.md. Run on a branch `feat/aws`, one fresh Claude Code session per prompt (`/clear` between). Claude Code writes Terraform and workflows and gives you commands; **you run every `terraform apply` and AWS console step yourself.**

## Target architecture

```
Visitor ─► CloudFront prod (HTTPS, cache policies, security headers[, WAF if flat-rate plan])
              ├─ /*            ─► CloudFront Function reads KeyValueStore "prod" → /releases/<sha>/… ─► S3 (private, OAC)
              └─ /api/contact  ─► API Gateway HTTP API (throttled) ─► Lambda alias "live" (Python 3.12, arm64) ─► SES ─► mshirish2002@gmail.com
Tester    ─► CloudFront staging (same bucket, same function, KeyValueStore "staging")

Release pipeline (GitHub Actions, OIDC, no keys):
PR: checks + terraform plan comment
main: build once → s3://<bucket>/releases/<sha>/ (immutable) → staging pointer → smoke → approval → prod pointer → smoke → auto-rollback on failure
Rollback workflow: set the prod pointer to any earlier sha (seconds, no rebuild)
Infra: plan on PR → apply in CI after approval ("infrastructure" environment)
Terraform state ─► S3 backend, native lockfile (Terraform ≥ 1.10)
CloudWatch alarm (Lambda errors) + AWS Budgets ($1, $5) ─► email
```

Region: `us-east-1` (CloudFront certificates must live there; SES is available).

## Before Prompt A (by hand)

1. AWS account: upgrade from the Free plan to the **Paid plan** (Billing console). The Free plan account closes after 6 months, and only Paid accounts can attach CloudFront's flat-rate Free plan.
2. Sign-in without long-lived keys: enable IAM Identity Center, create an admin user for yourself, then on your PC run `aws configure sso` (profile name `shirish-xp`) and `aws sso login --profile shirish-xp`.
3. Install Terraform ≥ 1.10, AWS CLI v2, tflint and trivy. Check: `terraform -version`, `aws --version`.
4. `git switch main && git pull && git switch -c feat/aws`

---

## Prompt A — Terraform foundation

```
Read CLAUDE.md and docs/process/infra-prompts.md (the target architecture). Use infra/ as laid out below. Never run terraform apply or any AWS command that changes resources; give me the commands.

Layout:
infra/bootstrap/ (state bucket, local state)
infra/modules/{static-site,contact-api,github-oidc,budgets}/
infra/envs/prod/ (backend.tf, providers.tf, main.tf, variables.tf, outputs.tf, terraform.tfvars.example)
infra/README.md

1. bootstrap: an S3 state bucket (name from a variable), versioning, SSE-S3, block public access, TLS-only bucket policy, noncurrent versions expire after 30 days, prevent_destroy.
2. envs/prod: S3 backend with use_lockfile = true; aws provider pinned (~> 6.x or the current major) with default_tags { project = "shirish-xp", env = "prod", managed-by = "terraform" }; required_version >= 1.10; profile from a variable (default "shirish-xp").
3. budgets module: monthly cost budget with email alerts at $1 actual and $5 forecast. Wire it into prod.
4. CI: an "infra" job in ci.yml (only when infra/** changes): terraform fmt -check -recursive, init -backend=false + validate for envs/prod, tflint, trivy config (fail on HIGH/CRITICAL; any ignore needs a comment saying why).
5. infra/README.md skeleton: the architecture diagram (Mermaid), prerequisites, and the bootstrap commands.

Stop with: the exact commands for me (aws sso login, bootstrap init/apply, prod init with the backend), what each will create, and the commit commands.
```

---

## Prompt B — static site

```
Read CLAUDE.md and docs/process/infra-prompts.md. Build infra/modules/static-site and wire it into envs/prod. Don't apply.

1. S3: private site bucket, block public access, bucket-owner-enforced, SSE-S3. Content lives only under releases/<sha>/ and is never overwritten. Bucket policy allows only the two CloudFront distributions via OAC (SourceArn condition).
2. Release pointer: a CloudFront KeyValueStore with keys "prod" and "staging" (initial value: a placeholder release that serves a simple "deploying soon" page), and a CloudFront Function (cloudfront-js-2.0, viewer-request) that reads the key for its distribution and rewrites the URI to /releases/<sha><uri> ("/" → "/releases/<sha>/index.html"). Keep the function tiny and unit-test its logic (extract it as a pure function tested with Vitest, imported into the function file at build).
3. CloudFront, two distributions from one module instance per stage ("prod" and "staging"): OAC to S3, the function on the default behaviour, HTTP/2 and HTTP/3, compression, price class 100, IPv6. No SPA rewrite rules (the site uses hash routes); real 404s stay 404.
   - Cache: because every release has its own paths, the default behaviour uses the managed CachingOptimized policy for everything (deploys need no invalidation). Document why.
   - Response headers policy: HSTS (1 year, includeSubDomains), X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, X-Frame-Options DENY, Permissions-Policy (camera, microphone, geolocation off), and a Content-Security-Policy. To keep the CSP strict and simple, first move the inline <script> and <style> in index.html into external files served from 'self' (keep the no-flash behaviour of the prerendered PlainSite), then use: default-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'. If something needs more, add only that and explain why.
4. S3 lifecycle: expire releases/ objects older than 120 days (the pipeline also prunes to the last 10 releases, keeping whatever prod and staging point at).
5. Outputs: bucket name, KeyValueStore ARN, and for each stage the distribution id and domain.
6. Make sure the site still works locally and in e2e after the inline script/style move.

Stop with: the terraform plan/apply commands for me, what to look for in the plan, and the commit commands.
```

---

## Prompt C — release pipeline (zero downtime, staging → approval → prod, rollback)

```
Read CLAUDE.md and docs/process/infra-prompts.md (target architecture and release pipeline). Build infra/modules/github-oidc and the workflows. Don't apply.

CHECKPOINT 1 — identities (OIDC, no keys)
1. OIDC provider for token.actions.githubusercontent.com (audience sts.amazonaws.com).
2. Roles, each trusted only for its exact GitHub subject:
   - release role (environments "staging" and "production" of repo mshirish/shirish-xp): s3:PutObject/ListBucket on releases/*, s3:DeleteObject only for pruning old releases, cloudfront-keyvaluestore:DescribeKeyValueStore/GetKey/PutKey on the release KeyValueStore, lambda:PublishVersion/UpdateAlias/GetAlias on the contact function. Nothing else.
   - plan role (pull_request): read-only for what terraform plan needs, plus state bucket read; plans run with -lock=false.
   - apply role (environment "infrastructure", main only): what Terraform manages, limited by a permission boundary that denies IAM changes outside this project's roles/policies and denies touching the state bucket's policy.

CHECKPOINT 2 — workflows
3. ci.yml (PRs and main): the existing checks plus a bundle-size check against the budget, Lighthouse CI on the built site (performance and accessibility ≥ 90), and npm audit (prod deps). Required status checks for main (I'll set branch protection; give me the list).
4. release.yml (push to main after CI is green):
   a. build once with VITE_CONTACT_API_URL=/api/contact and VITE_BUILD_SHA / VITE_BUILD_DATE; upload dist/ to s3://<bucket>/releases/<sha>/ (skip if already there), and keep the artifact for the run.
   b. staging job (environment "staging"): set KeyValueStore "staging" = <sha>; wait until the staging URL serves it (poll a /version.json written by the build); run the smoke suite against staging.
   c. production job (environment "production" with me as required reviewer): record the current prod sha, set "prod" = <sha>, wait for it, run the smoke suite against prod. If it fails, set "prod" back to the recorded sha, fail the run and open a GitHub issue with the logs link.
   d. create a GitHub Deployment + release note (git log since the previous prod sha), then prune releases to the last 10 (never the ones prod or staging point at).
   e. concurrency group "release" so two releases never overlap.
5. rollback.yml (workflow_dispatch, input sha or "previous"): environment "production"; sets "prod" to that sha after checking releases/<sha>/ exists, then the smoke suite.
6. infra.yml: on PRs touching infra/**, fmt/validate/tflint/trivy + terraform plan posted as one updated PR comment; on main, terraform apply of the saved plan in environment "infrastructure" (required reviewer: me).
7. The app shows its version: /version.json at build time, and the desktop cmd `ver` prints "Shirish XP [Version <date> (<short sha>)]". Unit-test the formatting.
8. Contact safety: CI fails a production build if VITE_CONTACT_API_URL is empty.

Document in infra/README.md: the pipeline diagram (Mermaid), each role and why its permissions are what they are, the GitHub environments and variables (AWS_REGION, RELEASE_ROLE_ARN, PLAN_ROLE_ARN, APPLY_ROLE_ARN, SITE_BUCKET, KVS_ARN, STAGING_URL, PROD_URL, CONTACT_FUNCTION), and how to roll back.

Stop at each checkpoint with: apply commands, which GitHub settings to create (environments, reviewers, variables, branch protection), how to trigger and verify the first release and a test rollback, and the commit commands.
```

---

## Prompt D — contact API

```
Read CLAUDE.md, docs/process/infra-prompts.md and src/features/contact (the client rules the API must match). Build services/contact and infra/modules/contact-api. Don't apply.

1. services/contact/handler.py (Python 3.12):
   - Validate exactly like features/contact: email format, subject ≤ 150, message ≤ 5000, required fields.
   - Honeypot filled → 200 with nothing sent. Origin header must equal SITE_URL (403 otherwise); SITE_URL defaults to https://shirishmaharjan.dev, and staging's alias deploys with https://staging.shirishmaharjan.dev.
   - Send with SES from my verified address to me, Reply-To set to the visitor, subject prefixed "[Portfolio]".
   - JSON errors 400/403/429/500. Never log the message body or the visitor's email.
   - pytest tests with moto for SES and every error path; a CI job runs them.
2. Terraform module:
   - SES email identity for mshirish2002@gmail.com (sandbox is fine).
   - Lambda: arm64, 128 MB, 10 s timeout, packaged with archive_file. Role allows ses:SendEmail on that identity only, plus logs. Log retention 14 days. Reserved concurrency 2 if the account quota allows (explain if not). Published versions with an alias "live"; Terraform creates the alias but ignores later changes to its version, so the release pipeline owns it.
   - HTTP API with a single POST /api/contact route integrated with the "live" alias, stage throttling (burst 5, rate 2/s), access logs.
   - Release pipeline: when services/contact/** changes, release.yml builds the zip, publishes a new version, points "live" at it, runs a contact smoke test (a dry-run request with a header the handler accepts only from the pipeline, which validates without sending), and moves "live" back if it fails.
   - CloudWatch alarm: Lambda Errors ≥ 1 in 5 minutes → SNS topic → my email.
3. static-site: add an /api/* behaviour to the API Gateway origin: CachingDisabled, AllViewerExceptHostHeader, POST allowed. Same origin, so no CORS.
4. WAF: a variable enable_waf (default false). When true, attach a web ACL with a rate-based rule on /api/* (100 requests per 5 minutes per IP). Note in the README that this is meant for the flat-rate Free plan, where WAF costs nothing.
5. Front end: when the contact URL is relative (/api/contact), the desktop and phone send to it as-is.

Stop with: apply commands, the SES and SNS confirmation emails I'll need to click, a curl test against the live endpoint, and the commit commands.
```

---

## Prompt E — finish and document

```
Read CLAUDE.md and docs/process/infra-prompts.md. The infrastructure is applied and the site is live at the CloudFront URL.

1. Smoke tests: a Playwright config that runs a small suite against BASE_URL (load, unlock/login, open Projects, play a video, send a contact message to the real API once, manually triggered only). Add an npm script.
2. Checks: security headers (curl -I), cache headers on index.html and an /assets file, Lighthouse desktop and mobile (performance and accessibility ≥ 90). Fix what fails.
3. infra/README.md, complete:
   - the diagram, and a "Decisions" list (one line each: OAC over a public bucket, same-origin API, OIDC over keys, native S3 locking, plan-in-CI/apply-by-hand, WAF only on the flat-rate plan);
   - a cost table, and a runbook (normal release, approving production, rollback workflow, Lambda alias rollback, infra change via PR, no keys to rotate, destroy).
   - Decisions also include: immutable releases + KeyValueStore pointer (atomic switch, instant rollback, no invalidations), build once/deploy many, staging → approval → prod, auto-rollback on failed smoke tests, Lambda alias releases, GitOps for infra with approval.
   - Do one real rollback drill (roll back, verify, roll forward) and record it in the README with the timings.
4. Update the Shirish XP project entry: demoUrl (label "You're using it"), architecture views (static site; contact API) with captions and decisions, and confirm every "What I built" line is now true.
5. Update CLAUDE.md → Infrastructure and docs/process/progress.md.

Then the commit commands and the steps to merge feat/aws into main.
```

---

## Later — custom domain (when you buy it)

Register at a cheap registrar (e.g. Cloudflare, ~$11/year). Then one prompt: ACM certificate in us-east-1 with DNS validation, CloudFront aliases (apex + www → apex redirect via a CloudFront Function), DNS records (Route 53 hosted zone, included in the flat-rate plan; or Cloudflare DNS in DNS-only mode), SITE_URL and the Origin check updated, and HSTS preload considered.
