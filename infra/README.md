# Shirish XP — infrastructure

Terraform for the portfolio's AWS stack, in `us-east-1`. Built prompt by prompt from
[`docs/process/infra-prompts.md`](../docs/process/infra-prompts.md); this README grows with it.

> **Status:** Prompts A, B and C (checkpoint 1). The state bucket (`bootstrap/`), the cost budget, the static site and
> GitHub's OIDC roles (`envs/prod`) exist as code. The workflows (Prompt C, checkpoint 2) and `contact-api` are next.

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
| `envs/prod/` | Production: the budgets, static-site and github-oidc modules. | S3 backend `prod/terraform.tfstate`, `use_lockfile = true` |
| `modules/budgets/` | Monthly cost budget; emails at $1 actual and $5 forecast. | — |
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

## Checks (CI runs these when `infra/**` changes)

```sh
cd infra
terraform fmt -check -recursive
terraform -chdir=envs/prod init -backend=false && terraform -chdir=envs/prod validate
tflint --init --config "$PWD/.tflint.hcl" && tflint --recursive --config "$PWD/.tflint.hcl"
trivy config --severity HIGH,CRITICAL --exit-code 1 .
```

Trivy ignores are inline `#trivy:ignore:<id>` comments, each with the reason on the line above:

- AWS-0132, state and site buckets: SSE-S3 instead of a customer-managed KMS key. A KMS key costs $1/month, the whole budget, for no gain.
- AWS-0011, distributions: no WAF yet ($5/month and up). Prompt D adds an optional one for the flat-rate plan.
- AWS-0057, IAM wildcards: the boundary (a ceiling, narrowed by its denies), the plan role (read actions without resource-level scoping), the apply role (Terraform's write actions; capped by the boundary).

The CloudFront function is generated: after changing `modules/static-site/function/handler.js` or `releaseUri.js`, run `npm run cf-function` (npm test fails until you do).
