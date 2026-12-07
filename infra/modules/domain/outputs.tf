output "zone_id" {
  description = "The hosted zone's id."
  value       = aws_route53_zone.site.zone_id
}

output "zone_arn" {
  description = "The hosted zone's ARN (the apply role's record changes are scoped to it)."
  value       = aws_route53_zone.site.arn
}

output "name_servers" {
  description = "Set these four at the registrar."
  value       = aws_route53_zone.site.name_servers
}

output "certificate_arn" {
  description = "The issued certificate (after validation), for the CloudFront distributions."
  value       = aws_acm_certificate_validation.site.certificate_arn
}
