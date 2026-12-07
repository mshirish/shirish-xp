variable "name" {
  description = "Prefix for CloudFront names (functions, policies, KeyValueStore, OAC)."
  type        = string
  default     = "shirish-xp"
}

variable "bucket_name" {
  description = "The site bucket. Globally unique; envs/prod passes shirish-xp-site-<account id>."
  type        = string
}

variable "stages" {
  description = "One CloudFront distribution and one KeyValueStore key per stage. The release pipeline points each at a release."
  type        = set(string)
  default     = ["prod", "staging"]

  validation {
    condition     = length(var.stages) > 0 && alltrue([for s in var.stages : can(regex("^[a-z][a-z0-9-]{0,20}$", s))])
    error_message = "Stages are short lowercase names such as prod and staging."
  }
}

variable "price_class" {
  description = "CloudFront price class. PriceClass_100: North America and Europe edges, the cheapest."
  type        = string
  default     = "PriceClass_100"
}

variable "custom_domain" {
  description = "The site's own domain (modules/domain): the hosted zone, the issued us-east-1 certificate, and each stage's names. Null keeps the *.cloudfront.net domains only."
  type = object({
    zone_id         = string
    certificate_arn = string
    aliases         = map(list(string))
  })
  default = null

  validation {
    condition     = var.custom_domain == null || alltrue([for stage in keys(try(var.custom_domain.aliases, {})) : contains(var.stages, stage)])
    error_message = "custom_domain.aliases keys must be stages."
  }
}
