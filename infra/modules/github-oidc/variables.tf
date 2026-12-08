variable "name" {
  description = "Prefix of every IAM role and policy this project owns. The permission boundary allows IAM changes only to names with this prefix."
  type        = string
  default     = "shirish-xp"
}

variable "github_repository" {
  description = "owner/repo whose workflows may assume the roles."
  type        = string
  default     = "mshirish/shirish-xp"

  validation {
    condition     = can(regex("^[A-Za-z0-9-]+/[A-Za-z0-9._-]+$", var.github_repository))
    error_message = "Use owner/repo."
  }
}

variable "github_owner_id" {
  description = "Numeric id of the repository's owner (gh api repos/<owner>/<repo> -q .owner.id). Part of the immutable token subject."
  type        = string

  validation {
    condition     = can(regex("^[0-9]+$", var.github_owner_id))
    error_message = "Use the numeric owner id."
  }
}

variable "github_repository_id" {
  description = "Numeric id of the repository (gh api repos/<owner>/<repo> -q .id). Part of the immutable token subject."
  type        = string

  validation {
    condition     = can(regex("^[0-9]+$", var.github_repository_id))
    error_message = "Use the numeric repository id."
  }
}

variable "create_oidc_provider" {
  description = "Create the account's GitHub OIDC provider. Set false if the account already has one (there can be only one per URL); its ARN is then looked up."
  type        = bool
  default     = true
}

variable "site_bucket_arn" {
  description = "The site bucket (static-site module). The release role writes releases/* in it."
  type        = string
}

variable "release_kvs_arn" {
  description = "The release KeyValueStore (static-site module). The release role moves its pointers."
  type        = string
}

variable "state_bucket_name" {
  description = "The Terraform state bucket (bootstrap). Plans read it; the boundary protects its policy."
  type        = string
}

variable "contact_function_name" {
  description = "The contact Lambda (Prompt D). The release role publishes its versions and moves its \"live\" alias."
  type        = string
  default     = "shirish-xp-contact"
}

variable "state_key" {
  description = "The state object's key in the state bucket (envs/prod's backend key). The apply role reads and writes it and its .tflock file, nothing else there."
  type        = string
  default     = "prod/terraform.tfstate"
}

variable "domain" {
  description = "The site's apex domain (modules/domain). The apply role may request certificates and change DNS records only for it and names under it."
  type        = string
}

variable "hosted_zone_arn" {
  description = "The domain's Route 53 hosted zone (modules/domain). The apply role changes records only in it."
  type        = string
}
