variable "domain" {
  description = "The apex domain, registered outside AWS; its nameservers are set at the registrar to this zone's."
  type        = string

  validation {
    condition     = can(regex("^([a-z0-9-]+[.])+[a-z]{2,}$", var.domain))
    error_message = "Use a lowercase apex domain such as example.dev."
  }
}

variable "subdomains" {
  description = "Names under the apex the certificate also covers (www, staging)."
  type        = set(string)
  default     = ["www", "staging"]
}
