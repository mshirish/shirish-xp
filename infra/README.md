# Shirish XP — infrastructure

Terraform for the portfolio's AWS stack, in `us-east-1`. Built prompt by prompt from
[`docs/process/infra-prompts.md`](../docs/process/infra-prompts.md); this README grows with it.

> **Status:** Prompts A, B and C. The state bucket (`bootstrap/`), the cost budget, the static site and GitHub's OIDC
> roles (`envs/prod`) exist as code, with the release, rollback and infra workflows. `contact-api` (Prompt D) is next.

## Architecture (target)

```mermaid
flowchart LR
  visitor([Visitor]) --> cfprod["CloudFront prod<br/>HTTPS · security headers · (WAF on flat-rate plan)"]
  tester([Tester]) --> cfstg[CloudFront staging]

  cfprod -- "/*" --> fn["CloudFront Function<br/>reads KeyValueStore → /releases/&lt;sha&gt;/…"]
  cfstg -- "/*" --> fn
  fn --> s3[("S3 site bucket<br/>private · OAC · releases/&lt;sha&gt;/")]
  kvs[("KeyValueStore<br/>prod · staging")] -.-> fn

  cfprod -- "/api/contact" --> api["API Gateway HTTP API<br/>throttled"]
  api --> lambda["Lambda alias live<br/>Python 3.12 · arm64"]
  lambda --> ses[SES] --> inbox([mshirish2002@gmail.com])

  subgraph pipeline [GitHub Actions · OIDC, no keys]
    pr[PR: checks + terraform plan] --> build[main: build once → releases/&lt;sha&gt;/]
    build --> stg[staging pointer + smoke] --> approve{{approval}} --> prod[prod pointer + smoke<br/>auto-rollback on failure]
  end
  prod -.-> kvs
  stg -.-> kvs

  state[("Terraform state<br/>S3 · native lockfile")]
  alarms["CloudWatch alarm (Lambda errors)<br/>AWS Budgets $1 actual · $5 forecast"] --> inbox
```

## Layout

| Path | What | State |
|---|---|---|
| `bootstrap/` | The S3 bucket that holds Terraform state: versioned, SSE-S3, public access blocked, TLS only, old versions expire after 30 days, `prevent_destroy`. | Local (`bootstrap/terraform.tfstate`, git-ignored; keep a backup) |
| `envs/prod/` | Production: the budgets, domain, static-site and github-oidc modules. | S3 backend `prod/terraform.tfstate`, `use_lockfile = true` |
| `modules/budgets/` | Monthly cost budget; emails at $1 actual and $5 forecast. | — |
| `modules/domain/` | Route 53 hosted zone for `shirishmaharjan.dev`, CAA (only amazon.com may issue), the ACM certificate (apex, www, staging) and its DNS validation records. | — |
| `modules/static-site/` | Site bucket, CloudFront ×2 (prod, staging), release KeyValueStore and viewer-request function, security headers. See [its README](modules/static-site/README.md). | — |
| `modules/github-oidc/` | GitHub OIDC provider, the release, plan and apply roles, and the permission boundary on every project role. See [its README](modules/github-oidc/README.md). | — |
| `modules/contact-api/` | Contact Lambda, HTTP API, SES, alarm (Prompt D). | — |

Every resource carries `project = shirish-xp`, `env` and `managed-by = terraform` through the provider's `default_tags`.

## Prerequisites

1. **AWS account on the Paid plan** (Billing console). The Free plan closes after 6 months, and only Paid accounts can use CloudFront's flat-rate plan.
2. **IAM Identity Center** enabled, with an admin user for you. No long-lived access keys.
3. **Tools:** Terraform ≥ 1.10 (CI uses 1.17.0), AWS CLI v2, [tflint](https://github.com/terraform-linters/tflint) and [trivy](https://github.com/aquasecurity/trivy) (both optional locally; CI runs them).
4. **An SSO profile named `shirish-xp`:**

   ```sh
   aws configure sso --profile shirish-xp   # SSO region + start URL from Identity Center, region us-east-1
   aws sso login --profile shirish-xp
   aws sts get-caller-identity --profile shirish-xp   # note the Account id
   ```

## Bootstrap (once)

Creates the state bucket. Pick a globally unique name; the account id keeps it unique:
`shirish-xp-tfstate-<account id>`.

```sh
cd infra/bootstrap
terraform init
terraform plan  -var="state_bucket_name=shirish-xp-tfstate-<account id>" -out=bootstrap.tfplan
terraform apply bootstrap.tfplan
terraform output state_bucket
```

`terraform.tfstate` stays in `infra/bootstrap/` (git-ignored). Back it up (e.g. copy it into the bucket it created).
The bucket has `prevent_destroy`, so `terraform destroy` refuses until you remove that line on purpose.

## Production

```sh
cd infra/envs/prod
cp terraform.tfvars.example terraform.tfvars        # git-ignored; set alert_emails
terraform init -backend-config="bucket=shirish-xp-tfstate-<account id>" -backend-config="profile=shirish-xp"
terraform plan -out=prod.tfplan
terraform apply prod.tfplan
terraform output   # site_bucket, release_kvs_arn, prod_url, staging_url, distribution ids
```

Until the first release, both URLs serve the "deploying soon" placeholder.

## Custom domain

`shirishmaharjan.dev` is registered outside AWS and delegated to the Route 53 hosted zone in `modules/domain`:

| Name | Serves |
|---|---|
| `shirishmaharjan.dev` | prod |
| `www.shirishmaharjan.dev` | `301` to the apex, keeping the path and query (the viewer-request function, before the KeyValueStore read) |
| `staging.shirishmaharjan.dev` | staging |

- **Certificate:** one ACM certificate in us-east-1 (CloudFront only takes certificates from there), DNS-validated by records Terraform writes in the zone. ACM renews it on its own as long as those records stay.
- **TLS:** the distributions accept TLS 1.2+ (`TLSv1.2_2021`), SNI.
- **Records:** A and AAAA aliases point every name at its distribution. The `*.cloudfront.net` domains keep working.
- **CAA** allows only `amazon.com` to issue, wildcards included.
- **HSTS:** the header stays (one year, includeSubDomains). `.dev` is on the browsers' HSTS preload list as a whole TLD, so no preload submission is needed.
- **Cost:** the hosted zone is $0.50/month plus $0.40 per million queries. Alias queries to CloudFront are free, and so is the certificate.

**First setup: two applies**, both local with your admin SSO session. The boundary and role changes can't come from CI.

1. **Hosted zone and roles:** a targeted apply creates the zone and the CAA record and updates the boundary and the plan and apply roles. `terraform output name_servers` gives four nameservers; set them at the registrar.
2. Wait until `dig NS shirishmaharjan.dev +short` shows the four `awsdns` servers.
3. **The rest:** a full apply. It creates the certificate and its validation records, waits for ACM to issue it (minutes once DNS has switched), then adds the aliases, the certificate and TLS 1.2 to both distributions, updates the two functions (the www redirect) and creates six alias records.
4. **GitHub variables:** set `PROD_URL`, `STAGING_URL` and `WWW_URL` to the new names. The next release builds with the new site URL (canonical, Open Graph, QR code) and smoke-tests the redirect.

## Checks (infra.yml runs these when `infra/**` changes)

```sh
cd infra
terraform fmt -check -recursive
terraform -chdir=envs/prod init -backend=false && terraform -chdir=envs/prod validate
tflint --init --config "$PWD/.tflint.hcl" && tflint --recursive --config "$PWD/.tflint.hcl"
trivy config --severity HIGH,CRITICAL --exit-code 1 --skip-files "**/*.tfplan" .
```

Trivy ignores are inline `#trivy:ignore:<id>` comments, each with the reason on the line above:

- AWS-0132, state and site buckets: SSE-S3 instead of a customer-managed KMS key. A KMS key costs $1/month, the whole budget, for no gain.
- AWS-0011, distributions: no WAF yet ($5/month and up). Prompt D adds an optional one for the flat-rate plan.
- AWS-0345, `s3:*` in the permission boundary only: a boundary is a ceiling, not a grant, and its denies narrow it. The roles themselves need no ignore: the apply role lists each action, scoped to this project's resources, and keeps `"*"` only where AWS has no resource-level permission (`sts:GetCallerIdentity`, `cloudfront:ListCachePolicies`, `iam:ListOpenIDConnectProviders`).

The CloudFront function is generated: after changing `modules/static-site/function/handler.js` or `releaseUri.js`, run `npm run cf-function` (npm test fails until you do).

## Release pipeline

```mermaid
flowchart TD
  push([push to main]) --> ci["CI (ci.yml)<br/>lint · format · types · unit · build · bundle size<br/>npm audit · e2e (incl. release-base build) · Lighthouse ≥ 90"]
  ci -- green --> build["build<br/>VITE_BUILD_SHA=&lt;sha&gt; → base /releases/&lt;sha&gt;/<br/>artifact: site"]
  build --> stg["staging (environment staging)<br/>upload releases/&lt;sha&gt;/ once · KVS staging=&lt;sha&gt;<br/>wait for /version.json · smoke"]
  stg --> approve{{"your approval<br/>(environment production)"}}
  approve --> prod["production<br/>record prod · KVS prod=&lt;sha&gt; · wait · smoke"]
  prod -- smoke fails --> back["KVS prod=previous · fail · open issue"]
  prod -- passes --> done["prod-previous=old · release note (GitHub release prod-&lt;short&gt;)<br/>prune to last 10 + pointed-at"]

  pr([pull request touching infra/]) --> checks["Infra checks<br/>fmt · validate · tflint · trivy"] --> plan["Terraform plan<br/>(plan role, -lock=false) → one PR comment"]
  main([push to main touching infra/]) --> checks2[Infra checks] --> plan2["Terraform plan → artifact"] -- changes --> apply{{"your approval<br/>(environment infrastructure)"}} --> applied["Terraform apply of that plan<br/>(apply role)"]
```

- **Build once, deploy many.** The artifact built for the commit is what staging and prod serve. Prod gets no rebuild, just a pointer move.
- **Zero downtime.** A release is one `PutKey` in the KeyValueStore. Every release keeps its own paths, so the edge never mixes releases and nothing is invalidated. Tabs opened on the old release keep loading their own chunks.
- **Upload, then verify, then point** (`scripts/release/upload.sh`, `exists.sh`, `pointer.sh`). The staging job uploads the artifact to `releases/<sha>/`: hashed assets with a year's cache, everything else revalidating, `version.json` last. A release counts as present only when its `version.json` is in the bucket. The upload is skipped only on a definite yes, and any other answer from the check fails the job. It also fails on an empty build or one for another sha, and when any local file is missing from the bucket afterwards. The staging pointer moves only after that verification. `pointer.sh set` also refuses any release whose `version.json` isn't there, so no stage or rollback can point at a missing release. `npm run test:release` runs these scripts against a fake `aws` CLI (CI runs it).
- **Two releases never overlap** (concurrency group `release`, shared with Rollback).
- **Smoke suite** (`npm run smoke`, `smoke/`, `BASE_URL=<url>`):
  - `/version.json` is the expected sha;
  - the security headers are present;
  - a missing file is a 404;
  - login and My Projects open with no CSP violation.
- **Infra and app ship separately.** If one commit changes both, the release may run before the apply. Land infra changes the app depends on first.

## GitHub settings

**Environments** (Settings → Environments):

| Environment | Protection | Used by |
|---|---|---|
| `staging` | none | release.yml `staging` (release role) |
| `production` | required reviewer: you | release.yml `production`, rollback.yml (release role) |
| `infrastructure` | required reviewer: you; deployment branches: `main` only | infra.yml `apply` (apply role) |

**Repository variables** (Settings → Secrets and variables → Actions → Variables). None of them are secret, and there are no secrets at all:

| Variable | Value (from `terraform output` in `envs/prod`) |
|---|---|
| `AWS_REGION` | `us-east-1` |
| `RELEASE_ROLE_ARN` | `release_role_arn` |
| `PLAN_ROLE_ARN` | `plan_role_arn` |
| `APPLY_ROLE_ARN` | `apply_role_arn` |
| `SITE_BUCKET` | `site_bucket` |
| `KVS_ARN` | `release_kvs_arn` |
| `STAGING_URL` | `staging_url`: `https://staging.shirishmaharjan.dev` (no trailing slash) |
| `PROD_URL` | `prod_url`: `https://shirishmaharjan.dev` (no trailing slash); also the site URL baked into the build (QR code, canonical, Open Graph) |
| `WWW_URL` | `www_url`: `https://www.shirishmaharjan.dev`. The prod smoke test checks it answers 301 to `PROD_URL`; unset skips that test. |
| `CONTACT_FUNCTION` | `shirish-xp-contact` (used from Prompt D) |
| `STATE_BUCKET` | the bootstrap bucket, e.g. `shirish-xp-tfstate-<account id>` |
| `ALERT_EMAILS` | JSON list for Terraform, e.g. `["mshirish2002@gmail.com"]` |

**Branch protection for `main`.** Require a pull request, and these status checks: `check`, `lighthouse` (CI), `Infra checks`, `Terraform plan` (Infra). Infra jobs that skip because `infra/` didn't change count as passed.

## Roles

Summary; reasons in [modules/github-oidc/README.md](modules/github-oidc/README.md).

- **release** (`staging`, `production` environments): upload and prune `releases/*`, move the KeyValueStore pointers, release the contact Lambda's alias. Nothing else.
- **plan** (pull requests, main): read-only, plus reading the state.
- **apply** (`infrastructure` environment): what Terraform manages, capped by the `shirish-xp-boundary` permission boundary. IAM writes only on `shirish-xp-*` roles and policies, which must keep the boundary. The state bucket's policy is off limits.

## Rolling back

- **Actions → Rollback → Run workflow**, sha `previous` (the default) or a full commit sha that's still in `releases/` (the last 10 are kept). It needs your approval (environment `production`). Then it points prod at that release, records the one it left as `prod-previous`, waits and runs the smoke test. Running `previous` again rolls forward.
- **Automatic:** a release whose prod smoke test fails points prod back at once and opens an issue with the logs link.
- **By hand, without GitHub** (admin session):

  ```sh
  export KVS_ARN=$(terraform -chdir=infra/envs/prod output -raw release_kvs_arn)
  bash scripts/release/pointer.sh get prod-previous
  bash scripts/release/pointer.sh set prod <sha>
  ```
