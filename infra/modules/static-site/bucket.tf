# The site bucket. Private: only the two CloudFront distributions read it, through Origin Access
# Control. Every build lives under releases/<sha>/ and is uploaded once, never overwritten
# (the release pipeline skips a sha that's already there), so there's nothing to version.

# Why no versioning (AWS-0090, MEDIUM): objects are write-once per release path; a bad release
# is undone by moving the pointer back, not by restoring object versions.
# Why no access logging (AWS-0089, MEDIUM): it needs a second bucket and a portfolio has no use
# for per-request logs. CloudFront's standard metrics cover traffic.
resource "aws_s3_bucket" "site" {
  bucket = var.bucket_name
}

resource "aws_s3_bucket_ownership_controls" "site" {
  bucket = aws_s3_bucket.site.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket = aws_s3_bucket.site.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Why the ignore: SSE-S3 (AES-256) as specified. A customer-managed KMS key costs $1/month (the
# whole budget), and its decrypt calls on every CloudFront miss add more; the content is public.
#trivy:ignore:AWS-0132
resource "aws_s3_bucket_server_side_encryption_configuration" "site" {
  bucket = aws_s3_bucket.site.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "site" {
  bucket = aws_s3_bucket.site.id

  # A backstop for releases the pipeline's pruning missed. Expiry counts from upload, so a release
  # that's still live (prod or staging points at it) also expires if no newer one is uploaded for
  # this long: the pipeline must re-release before then (infra/modules/static-site/README.md).
  rule {
    id     = "expire-old-releases"
    status = "Enabled"

    filter {
      prefix = "releases/"
    }

    expiration {
      days = var.release_expiry_days
    }
  }

  rule {
    id     = "abort-incomplete-uploads"
    status = "Enabled"

    filter {}

    abort_incomplete_multipart_upload {
      days_after_initiation = 1
    }
  }
}

data "aws_iam_policy_document" "site" {
  # Read the releases, and only from these distributions (OAC signs each request; SourceArn pins
  # which distribution it came from).
  statement {
    sid       = "CloudFrontReadReleases"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/releases/*"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [for d in aws_cloudfront_distribution.site : d.arn]
    }
  }

  # Without ListBucket, S3 answers a missing key with 403, and a wrong URL would look like an
  # access problem. With it, real 404s stay 404. CloudFront itself never lists the bucket.
  statement {
    sid       = "CloudFrontSeeMissingAs404"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.site.arn]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [for d in aws_cloudfront_distribution.site : d.arn]
    }
  }

  statement {
    sid       = "DenyInsecureTransport"
    effect    = "Deny"
    actions   = ["s3:*"]
    resources = [aws_s3_bucket.site.arn, "${aws_s3_bucket.site.arn}/*"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }

    condition {
      test     = "Bool"
      variable = "aws:SecureTransport"
      values   = ["false"]
    }
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = data.aws_iam_policy_document.site.json

  # Applying a policy before public access is blocked can briefly race it; order them.
  depends_on = [aws_s3_bucket_public_access_block.site]
}
