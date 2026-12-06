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
