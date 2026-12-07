# Production. Modules are added prompt by prompt (docs/process/infra-prompts.md):
#   static-site (B), github-oidc (C), contact-api (D), domain (custom domain).

data "aws_caller_identity" "current" {}

locals {
  state_bucket_name = var.state_bucket_name != "" ? var.state_bucket_name : "shirish-xp-tfstate-${data.aws_caller_identity.current.account_id}"

  # Registered outside AWS; the registrar delegates to the hosted zone's nameservers.
  domain = "shirishmaharjan.dev"
  # Each stage's names. www answers with a 301 to the apex (the viewer-request function).
  site_names = {
    prod    = [local.domain, "www.${local.domain}"]
    staging = ["staging.${local.domain}"]
  }
}

# The hosted zone, CAA records and the certificate (apex, www, staging). The first time this is
# two applies: the zone, then (once the registrar points at it) the rest. infra/README.md → Custom domain.
module "domain" {
  source = "../../modules/domain"

  domain     = local.domain
  subdomains = ["www", "staging"]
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

  custom_domain = {
    zone_id         = module.domain.zone_id
    certificate_arn = module.domain.certificate_arn
    aliases         = local.site_names
  }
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
  domain               = local.domain
  hosted_zone_arn      = module.domain.zone_arn
}
