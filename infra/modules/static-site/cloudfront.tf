# Two distributions, prod and staging, over the same bucket and function code. Each one serves
# whatever release its KeyValueStore key points at.

locals {
  # One source for the headers: Terraform here, and vite preview (so e2e runs under the same CSP).
  headers = jsondecode(file("${path.module}/security-headers.json"))

  csp = join("; ", [for directive, value in local.headers.contentSecurityPolicy : "${directive} ${value}"])
  # The resume PDFs are shown in the Resume window's <iframe>; only they may be framed, by the site itself.
  framed_csp = join("; ", [
    for directive, value in merge(local.headers.contentSecurityPolicy, { "frame-ancestors" = local.headers.framedFrameAncestors }) :
    "${directive} ${value}"
  ])

  origin_id = "site-bucket"
}

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "${var.name}-site"
  description                       = "CloudFront signs every request to the site bucket."
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# Every release has its own paths (the function maps / to /releases/<sha>/index.html, and the
# cache key is the rewritten path), so nothing is ever stale at the edge: one cache policy for
# everything, and deploys need no invalidation. Browsers revalidate index.html because the
# pipeline uploads it with Cache-Control no-cache (README).
data "aws_cloudfront_cache_policy" "caching_optimized" {
  name = "Managed-CachingOptimized"
}

resource "aws_cloudfront_response_headers_policy" "site" {
  name    = "${var.name}-security-headers"
  comment = "HSTS, nosniff, referrer, no framing, permissions, CSP."

  security_headers_config {
    strict_transport_security {
      access_control_max_age_sec = local.headers.hstsMaxAgeSeconds
      include_subdomains         = true
      override                   = true
    }

    content_type_options {
      override = true
    }

    referrer_policy {
      referrer_policy = local.headers.referrerPolicy
      override        = true
    }

    frame_options {
      frame_option = local.headers.frameOptions
      override     = true
    }

    content_security_policy {
      content_security_policy = local.csp
      override                = true
    }
  }

  custom_headers_config {
    items {
      header   = "Permissions-Policy"
      value    = local.headers.permissionsPolicy
      override = true
    }
  }
}

# The same, except the site may frame these responses (the resume PDFs).
resource "aws_cloudfront_response_headers_policy" "framed" {
  name    = "${var.name}-security-headers-framed"
  comment = "As security-headers, but SAMEORIGIN framing: the Resume window embeds the PDFs."

  security_headers_config {
    strict_transport_security {
      access_control_max_age_sec = local.headers.hstsMaxAgeSeconds
      include_subdomains         = true
      override                   = true
    }

    content_type_options {
      override = true
    }

    referrer_policy {
      referrer_policy = local.headers.referrerPolicy
      override        = true
    }

    frame_options {
      frame_option = local.headers.framedFrameOptions
      override     = true
    }

    content_security_policy {
      content_security_policy = local.framed_csp
      override                = true
    }
  }

  custom_headers_config {
    items {
      header   = "Permissions-Policy"
      value    = local.headers.permissionsPolicy
      override = true
    }
  }
}

# Why the ignore: no WAF yet. A web ACL costs $5/month plus rules, five times the budget, for a
# static site with nothing to attack. Prompt D adds an optional one (enable_waf) for the contact
# API, meant for CloudFront's flat-rate Free plan, where WAF is included.
# Why no access logs (AWS-0010, MEDIUM): standard logging needs a log bucket and costs per line;
# CloudFront's free metrics are enough for a portfolio.
# With custom_domain, each stage answers on its own names with the ACM certificate (TLS 1.2+);
# without, on its *.cloudfront.net domain only. The cloudfront.net domains keep working either way.
#trivy:ignore:AWS-0011
resource "aws_cloudfront_distribution" "site" {
  for_each = var.stages

  comment         = "${var.name} ${each.key}"
  aliases         = try(var.custom_domain.aliases[each.key], [])
  enabled         = true
  is_ipv6_enabled = true
  http_version    = "http2and3"
  price_class     = var.price_class
  # No default_root_object and no custom error responses: the function maps / to index.html,
  # the site routes by #hash (nothing to rewrite for an SPA), and a missing file stays a 404.

  origin {
    origin_id                = local.origin_id
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id           = local.origin_id
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.caching_optimized.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.site.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.release[each.key].arn
    }
  }

  # The resume PDFs, framed by the Resume window: at /resume/… (through the pointer) and, as a
  # release build addresses them, at /releases/<sha>/resume/….
  dynamic "ordered_cache_behavior" {
    for_each = local.headers.framedPathPatterns

    content {
      path_pattern               = ordered_cache_behavior.value
      target_origin_id           = local.origin_id
      viewer_protocol_policy     = "redirect-to-https"
      allowed_methods            = ["GET", "HEAD"]
      cached_methods             = ["GET", "HEAD"]
      compress                   = true
      cache_policy_id            = data.aws_cloudfront_cache_policy.caching_optimized.id
      response_headers_policy_id = aws_cloudfront_response_headers_policy.framed.id

      function_association {
        event_type   = "viewer-request"
        function_arn = aws_cloudfront_function.release[each.key].arn
      }
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = var.custom_domain == null
    acm_certificate_arn            = try(var.custom_domain.certificate_arn, null)
    ssl_support_method             = var.custom_domain == null ? null : "sni-only"
    minimum_protocol_version       = var.custom_domain == null ? "TLSv1" : "TLSv1.2_2021"
  }
}

# The stages' names in the hosted zone: A and AAAA aliases to their distribution.
locals {
  alias_records = var.custom_domain == null ? {} : merge([
    for stage, names in var.custom_domain.aliases : {
      for pair in setproduct(names, ["A", "AAAA"]) : "${pair[0]} ${pair[1]}" => {
        stage = stage
        name  = pair[0]
        type  = pair[1]
      }
    }
  ]...)
}

resource "aws_route53_record" "alias" {
  for_each = local.alias_records

  zone_id = var.custom_domain.zone_id
  name    = each.value.name
  type    = each.value.type

  alias {
    name                   = aws_cloudfront_distribution.site[each.value.stage].domain_name
    zone_id                = aws_cloudfront_distribution.site[each.value.stage].hosted_zone_id
    evaluate_target_health = false
  }
}
