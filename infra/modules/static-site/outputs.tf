output "bucket_name" {
  description = "The site bucket. Releases go to s3://<bucket>/releases/<sha>/."
  value       = aws_s3_bucket.site.bucket
}

output "bucket_arn" {
  description = "The site bucket's ARN (for the release role's policy)."
  value       = aws_s3_bucket.site.arn
}

output "key_value_store_arn" {
  description = "The release KeyValueStore: key = stage, value = the release it serves."
  value       = aws_cloudfront_key_value_store.releases.arn
}

output "distributions" {
  description = "Per stage: the distribution's id, ARN and domain (https://<domain>)."
  value = {
    for stage, d in aws_cloudfront_distribution.site : stage => {
      id     = d.id
      arn    = d.arn
      domain = d.domain_name
    }
  }
}
