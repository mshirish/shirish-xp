# Production. Modules are added prompt by prompt (docs/process/infra-prompts.md):
#   static-site (B), github-oidc (C), contact-api (D).

data "aws_caller_identity" "current" {}

locals {
  state_bucket_name = var.state_bucket_name != "" ? var.state_bucket_name : "shirish-xp-tfstate-${data.aws_caller_identity.current.account_id}"
}

module "budgets" {
  source = "../../modules/budgets"

  alert_emails       = var.alert_emails
  actual_alert_usd   = 1
  forecast_alert_usd = 5
}

# The site bucket, the release KeyValueStore and function, and the prod and staging distributions.
module "static_site" {
  source = "../../modules/static-site"

  # Bucket names are global; the account id keeps this one unique.
  bucket_name = "shirish-xp-site-${data.aws_caller_identity.current.account_id}"
  stages      = ["prod", "staging"]
}

# GitHub Actions' way in (OIDC, no keys): the release, plan and apply roles and their boundary.
module "github_oidc" {
  source = "../../modules/github-oidc"

  github_repository = "mshirish/shirish-xp"
  # The repository uses GitHub's immutable OIDC subjects (repo:<owner>@<id>/<repo>@<id>:…):
  # gh api repos/mshirish/shirish-xp/actions/oidc/customization/sub
  github_owner_id      = "104812313"
  github_repository_id = "1475038679"
  site_bucket_arn      = module.static_site.bucket_arn
  release_kvs_arn      = module.static_site.key_value_store_arn
  state_bucket_name    = local.state_bucket_name
}
