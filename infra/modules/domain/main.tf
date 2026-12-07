# The site's domain: a Route 53 hosted zone (the registrar delegates to its nameservers), CAA
# records, and the CloudFront certificate, validated by DNS records in this zone.
#
# Two applies the first time: the zone first (its nameservers go to the registrar), then the
# certificate, which can only validate once the delegation is live (infra/README.md → Custom domain).

data "aws_region" "current" {}

resource "aws_route53_zone" "site" {
  name    = var.domain
  comment = "The site's domain. Nameservers are set at the registrar."
}

# Only Amazon's CA (ACM) may issue certificates for the domain and every name under it.
resource "aws_route53_record" "caa" {
  zone_id = aws_route53_zone.site.zone_id
  name    = var.domain
  type    = "CAA"
  ttl     = 3600
  records = [
    "0 issue \"amazon.com\"",
    "0 issuewild \"amazon.com\"",
  ]
}

# One certificate for the apex and its subdomains: prod (apex, www) and staging share it.
resource "aws_acm_certificate" "site" {
  domain_name               = var.domain
  subject_alternative_names = sort([for s in var.subdomains : "${s}.${var.domain}"])
  validation_method         = "DNS"

  lifecycle {
    create_before_destroy = true

    precondition {
      condition     = data.aws_region.current.region == "us-east-1"
      error_message = "CloudFront only uses ACM certificates from us-east-1."
    }
  }
}

resource "aws_route53_record" "validation" {
  for_each = {
    for o in aws_acm_certificate.site.domain_validation_options : o.domain_name => {
      name   = o.resource_record_name
      type   = o.resource_record_type
      record = o.resource_record_value
    }
  }

  zone_id         = aws_route53_zone.site.zone_id
  name            = each.value.name
  type            = each.value.type
  ttl             = 300
  records         = [each.value.record]
  allow_overwrite = true
}

# Waits until ACM has issued the certificate (needs the delegation to be live).
resource "aws_acm_certificate_validation" "site" {
  certificate_arn         = aws_acm_certificate.site.arn
  validation_record_fqdns = [for r in aws_route53_record.validation : r.fqdn]
}
