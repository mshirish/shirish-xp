# The release pointer: a KeyValueStore holds which release each stage serves, and a viewer-request
# function per distribution rewrites every path into that release (/ → /releases/<sha>/index.html).
# Releasing or rolling back is one PutKey; edges pick it up within seconds.

locals {
  # A tiny page served until the first real release (and the KeyValueStore's initial value).
  placeholder_release = "placeholder"
  placeholder_files = {
    "index.html"      = "text/html; charset=utf-8"
    "placeholder.css" = "text/css; charset=utf-8"
  }
}

resource "aws_cloudfront_key_value_store" "releases" {
  name    = "${var.name}-releases"
  comment = "Release each stage serves: key = stage, value = release id (git sha)."
}

# Terraform creates the keys; the release pipeline owns their values from then on.
resource "aws_cloudfrontkeyvaluestore_key" "release" {
  for_each = var.stages

  key_value_store_arn = aws_cloudfront_key_value_store.releases.arn
  key                 = each.key
  value               = local.placeholder_release

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_s3_object" "placeholder" {
  for_each = local.placeholder_files

  bucket        = aws_s3_bucket.site.id
  key           = "releases/${local.placeholder_release}/${each.key}"
  source        = "${path.module}/placeholder/${each.key}"
  source_hash   = filemd5("${path.module}/placeholder/${each.key}")
  content_type  = each.value
  cache_control = "no-cache"
}

# One function per stage: the same code (function/viewer-request.js, built and unit-tested from
# function/releaseUri.js), with the stage's key filled in. A function can't tell distributions
# apart without their ids, and those would make a dependency cycle.
resource "aws_cloudfront_function" "release" {
  for_each = var.stages

  name    = "${var.name}-${each.key}-release"
  comment = "Rewrites viewer paths into the ${each.key} release from the KeyValueStore."
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = replace(file("${path.module}/function/viewer-request.js"), "__RELEASE_KEY__", each.key)

  key_value_store_associations = [aws_cloudfront_key_value_store.releases.arn]
}
