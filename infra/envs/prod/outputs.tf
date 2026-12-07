output "budget_name" {
  description = "The monthly cost budget (Billing → Budgets)."
  value       = module.budgets.budget_name
}

output "site_bucket" {
  description = "Site bucket; releases go to s3://<bucket>/releases/<sha>/ (GitHub variable SITE_BUCKET)."
  value       = module.static_site.bucket_name
}

output "release_kvs_arn" {
  description = "Release KeyValueStore ARN (GitHub variable KVS_ARN)."
  value       = module.static_site.key_value_store_arn
}

output "prod_distribution_id" {
  description = "CloudFront distribution id, prod."
  value       = module.static_site.distributions["prod"].id
}

output "name_servers" {
  description = "The hosted zone's nameservers: set these four at the registrar."
  value       = module.domain.name_servers
}

output "prod_url" {
  description = "The prod site (GitHub variable PROD_URL)."
  value       = "https://${local.domain}"
}

output "www_url" {
  description = "Redirects to prod with a 301 (GitHub variable WWW_URL, checked by the prod smoke test)."
  value       = "https://www.${local.domain}"
}

output "prod_cloudfront_url" {
  description = "The prod distribution's own domain (still works; useful before DNS switches)."
  value       = "https://${module.static_site.distributions["prod"].domain}"
}

output "staging_distribution_id" {
  description = "CloudFront distribution id, staging."
  value       = module.static_site.distributions["staging"].id
}

output "staging_url" {
  description = "The staging site (GitHub variable STAGING_URL)."
  value       = "https://staging.${local.domain}"
}

output "release_role_arn" {
  description = "GitHub variable RELEASE_ROLE_ARN."
  value       = module.github_oidc.release_role_arn
}

output "plan_role_arn" {
  description = "GitHub variable PLAN_ROLE_ARN."
  value       = module.github_oidc.plan_role_arn
}

output "apply_role_arn" {
  description = "GitHub variable APPLY_ROLE_ARN."
  value       = module.github_oidc.apply_role_arn
}
