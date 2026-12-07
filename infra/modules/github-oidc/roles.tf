# What each role may do. Every role also carries the boundary (boundary.tf).

# --- release: the release pipeline (staging and production jobs) and the rollback workflow ------
# Uploads a build to releases/<sha>/, moves the KeyValueStore pointers, prunes old releases, and
# (Prompt D) releases the contact Lambda by publishing a version and moving its "live" alias.
# Nothing else: it can't change CloudFront, IAM, or anything outside releases/.
data "aws_iam_policy_document" "release" {
  statement {
    sid       = "ListReleases"
    actions   = ["s3:ListBucket"]
    resources = [var.site_bucket_arn]

    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      values   = ["releases/*"]
    }
  }

  # Delete is only for pruning old releases; the pipeline never overwrites a release.
  statement {
    sid       = "UploadAndPruneReleases"
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${var.site_bucket_arn}/releases/*"]
  }

  # The placeholder page is Terraform's.
  statement {
    sid       = "LeaveThePlaceholder"
    effect    = "Deny"
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${var.site_bucket_arn}/releases/placeholder/*"]
  }

  statement {
    sid = "MoveReleasePointers"
    actions = [
      "cloudfront-keyvaluestore:DescribeKeyValueStore",
      "cloudfront-keyvaluestore:GetKey",
      "cloudfront-keyvaluestore:PutKey",
    ]
    resources = [var.release_kvs_arn]
  }

  statement {
    sid       = "ReleaseContactFunction"
    actions   = ["lambda:PublishVersion", "lambda:UpdateAlias", "lambda:GetAlias"]
    resources = [local.contact_function_arn, "${local.contact_function_arn}:*"]
  }
}

resource "aws_iam_role_policy" "release" {
  name   = "release"
  role   = aws_iam_role.github["release"].id
  policy = data.aws_iam_policy_document.release.json
}

# --- plan: terraform plan on pull requests and on main ------------------------------------------
# Reads what Terraform refreshes, and the state (plans run with -lock=false, so no lock writes).
# No writes anywhere. Pull requests run code from a branch, so this role must stay read-only.

# Describe/Get/List across the services Terraform manages is what a refresh needs, and these read
# actions mostly don't support resource-level scoping. S3 and Lambda reads are scoped to this
# project's names.
data "aws_iam_policy_document" "plan" {
  statement {
    sid = "ReadProjectServices"
    actions = [
      "acm:DescribeCertificate",
      "acm:GetCertificate",
      "acm:ListCertificates",
      "acm:ListTagsForCertificate",
      "apigateway:GET",
      "budgets:ListTagsForResource",
      "budgets:ViewBudget",
      "cloudfront-keyvaluestore:Describe*",
      "cloudfront-keyvaluestore:Get*",
      "cloudfront-keyvaluestore:List*",
      "cloudfront:Describe*",
      "cloudfront:Get*",
      "cloudfront:List*",
      "cloudwatch:Describe*",
      "cloudwatch:ListTagsForResource",
      "iam:Get*",
      "iam:List*",
      "lambda:GetAccountSettings",
      "lambda:List*",
      "logs:Describe*",
      "logs:ListTagsForResource",
      "logs:ListTagsLogGroup",
      "route53:Get*",
      "route53:List*",
      "ses:Get*",
      "ses:List*",
      "sns:Get*",
      "sns:List*",
      "sts:GetCallerIdentity",
      "wafv2:Get*",
      "wafv2:List*",
    ]
    resources = ["*"]
  }

  statement {
    sid       = "ReadProjectFunctions"
    actions   = ["lambda:Get*"]
    resources = [local.project_functions, "${local.project_functions}:*"]
  }

  # The site bucket's settings and Terraform's placeholder objects, and the state.
  statement {
    sid       = "ReadProjectBuckets"
    actions   = ["s3:Get*", "s3:List*"]
    resources = [local.project_buckets, "${local.project_buckets}/*"]
  }

  # The state, by name (in case the state bucket isn't named <name>-…).
  statement {
    sid       = "ReadState"
    actions   = ["s3:GetObject", "s3:ListBucket"]
    resources = [local.state_bucket_arn, "${local.state_bucket_arn}/*"]
  }
}

resource "aws_iam_role_policy" "plan" {
  name   = "plan"
  role   = aws_iam_role.github["plan"].id
  policy = data.aws_iam_policy_document.plan.json
}

# --- apply: terraform apply in the "infrastructure" environment ---------------------------------
# Exactly what Terraform calls for the resources envs/prod manages today (checked against
# CloudTrail), each scoped to this project's resources: S3 buckets and IAM names start with
# <name>-, CloudFront resources are this account's, DNS is the domain's zone and names, the
# state is the prod key only. The boundary
# caps it again. Prompt D's services (Lambda, API Gateway, SES, logs, …) aren't granted yet: Prompt D
# adds their actions with the resources, applied locally like this change.
data "aws_iam_policy_document" "apply" {
  statement {
    sid       = "WhoAmI"
    actions   = ["sts:GetCallerIdentity"]
    resources = ["*"] # GetCallerIdentity has no resource; AWS only accepts "*".
  }

  # The site bucket's settings (aws_s3_bucket reads every sub-resource on refresh).
  statement {
    sid = "ManageProjectBuckets"
    actions = [
      "s3:CreateBucket",
      "s3:DeleteBucket",
      "s3:DeleteBucketPolicy",
      "s3:GetAccelerateConfiguration",
      "s3:GetBucketAcl",
      "s3:GetBucketCORS",
      "s3:GetBucketLocation",
      "s3:GetBucketLogging",
      "s3:GetBucketObjectLockConfiguration",
      "s3:GetBucketOwnershipControls",
      "s3:GetBucketPolicy",
      "s3:GetBucketPublicAccessBlock",
      "s3:GetBucketRequestPayment",
      "s3:GetBucketTagging",
      "s3:GetBucketVersioning",
      "s3:GetBucketWebsite",
      "s3:GetEncryptionConfiguration",
      "s3:GetLifecycleConfiguration",
      "s3:GetReplicationConfiguration",
      "s3:ListBucket",
      "s3:ListTagsForResource",
      "s3:PutBucketOwnershipControls",
      "s3:PutBucketPolicy",
      "s3:PutBucketPublicAccessBlock",
      "s3:PutBucketTagging",
      "s3:PutEncryptionConfiguration",
      "s3:PutLifecycleConfiguration",
      "s3:TagResource",
      "s3:UntagResource",
    ]
    resources = [local.project_buckets]
  }

  # Terraform's own objects: the placeholder release. Releases are the release role's.
  statement {
    sid = "ManagePlaceholder"
    actions = [
      "s3:DeleteObject",
      "s3:GetObject",
      "s3:GetObjectTagging",
      "s3:PutObject",
      "s3:PutObjectTagging",
    ]
    resources = ["${local.project_buckets}/releases/placeholder/*"]
  }

  # The prod state and its lock file (by name: the state bucket needn't be named <name>-…).
  # Not narrowed by prefix: init also lists workspaces (env:/), and key names aren't secret.
  statement {
    sid       = "ListState"
    actions   = ["s3:ListBucket"]
    resources = [local.state_bucket_arn]
  }

  statement {
    sid       = "ReadWriteState"
    actions   = ["s3:GetObject", "s3:PutObject"]
    resources = ["${local.state_bucket_arn}/${var.state_key}"]
  }

  statement {
    sid       = "StateLock"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${local.state_bucket_arn}/${var.state_key}.tflock"]
  }

  # CloudFront ARNs carry ids, not names, so most are scoped to this account's resources of each
  # type; functions are named, so they're scoped to <name>-*.
  statement {
    sid = "ManageCloudFront"
    actions = [
      "cloudfront:CreateDistribution",
      "cloudfront:CreateKeyValueStore",
      "cloudfront:CreateOriginAccessControl",
      "cloudfront:CreateResponseHeadersPolicy",
      "cloudfront:DeleteDistribution",
      "cloudfront:DeleteKeyValueStore",
      "cloudfront:DeleteOriginAccessControl",
      "cloudfront:DeleteResponseHeadersPolicy",
      "cloudfront:DescribeKeyValueStore",
      "cloudfront:GetCachePolicy",
      "cloudfront:GetDistribution",
      "cloudfront:GetDistributionConfig",
      "cloudfront:GetOriginAccessControl",
      "cloudfront:GetOriginAccessControlConfig",
      "cloudfront:GetResponseHeadersPolicy",
      "cloudfront:GetResponseHeadersPolicyConfig",
      "cloudfront:ListTagsForResource",
      "cloudfront:TagResource",
      "cloudfront:UntagResource",
      "cloudfront:UpdateDistribution",
      "cloudfront:UpdateKeyValueStore",
      "cloudfront:UpdateOriginAccessControl",
      "cloudfront:UpdateResponseHeadersPolicy",
    ]
    resources = [
      "arn:${local.partition}:cloudfront::${local.account}:cache-policy/*",
      "arn:${local.partition}:cloudfront::${local.account}:distribution/*",
      "arn:${local.partition}:cloudfront::${local.account}:key-value-store/*",
      "arn:${local.partition}:cloudfront::${local.account}:origin-access-control/*",
      "arn:${local.partition}:cloudfront::${local.account}:response-headers-policy/*",
    ]
  }

  statement {
    sid = "ManageCloudFrontFunctions"
    actions = [
      "cloudfront:CreateFunction",
      "cloudfront:DeleteFunction",
      "cloudfront:DescribeFunction",
      "cloudfront:GetFunction",
      "cloudfront:PublishFunction",
      "cloudfront:UpdateFunction",
    ]
    resources = ["arn:${local.partition}:cloudfront::${local.account}:function/${var.name}-*"]
  }

  statement {
    sid       = "FindCachePolicy"
    actions   = ["cloudfront:ListCachePolicies"]
    resources = ["*"] # List actions in CloudFront don't support resource-level permissions.
  }

  # The release pointer keys (Terraform creates them; the release role moves them).
  statement {
    sid = "ManageReleaseKeys"
    actions = [
      "cloudfront-keyvaluestore:DeleteKey",
      "cloudfront-keyvaluestore:DescribeKeyValueStore",
      "cloudfront-keyvaluestore:GetKey",
      "cloudfront-keyvaluestore:ListKeys",
      "cloudfront-keyvaluestore:PutKey",
    ]
    resources = ["arn:${local.partition}:cloudfront::${local.account}:key-value-store/*"]
  }

  statement {
    sid = "ManageBudget"
    actions = [
      "budgets:ListTagsForResource",
      "budgets:ModifyBudget",
      "budgets:TagResource",
      "budgets:UntagResource",
      "budgets:ViewBudget",
    ]
    resources = ["arn:${local.partition}:budgets::${local.account}:budget/${var.name}-*"]
  }

  # This project's roles and policies and the GitHub OIDC provider. The boundary also requires
  # every role to keep it and forbids editing the boundary itself.
  statement {
    sid = "ManageProjectIam"
    actions = [
      "iam:AddClientIDToOpenIDConnectProvider",
      "iam:CreateOpenIDConnectProvider",
      "iam:CreatePolicy",
      "iam:CreatePolicyVersion",
      "iam:CreateRole",
      "iam:DeleteOpenIDConnectProvider",
      "iam:DeletePolicy",
      "iam:DeletePolicyVersion",
      "iam:DeleteRole",
      "iam:DeleteRolePolicy",
      "iam:GetOpenIDConnectProvider",
      "iam:GetPolicy",
      "iam:GetPolicyVersion",
      "iam:GetRole",
      "iam:GetRolePolicy",
      "iam:ListAttachedRolePolicies",
      "iam:ListInstanceProfilesForRole",
      "iam:ListOpenIDConnectProviderTags",
      "iam:ListPolicyTags",
      "iam:ListPolicyVersions",
      "iam:ListRolePolicies",
      "iam:ListRoleTags",
      "iam:PutRolePermissionsBoundary",
      "iam:PutRolePolicy",
      "iam:RemoveClientIDFromOpenIDConnectProvider",
      "iam:TagOpenIDConnectProvider",
      "iam:TagPolicy",
      "iam:TagRole",
      "iam:UntagOpenIDConnectProvider",
      "iam:UntagPolicy",
      "iam:UntagRole",
      "iam:UpdateAssumeRolePolicy",
      "iam:UpdateOpenIDConnectProviderThumbprint",
      "iam:UpdateRole",
      "iam:UpdateRoleDescription",
    ]
    resources = [
      "arn:${local.partition}:iam::${local.account}:role/${var.name}-*",
      "arn:${local.partition}:iam::${local.account}:policy/${var.name}-*",
      "arn:${local.partition}:iam::${local.account}:oidc-provider/${local.oidc_host}",
    ]
  }

  # --- the domain (modules/domain, static-site's alias records) --------------------------------
  # Hosted zone ARNs carry the zone id, which doesn't exist before the zone does, so creating one
  # can't be scoped by resource; everything else is on this zone only.
  statement {
    sid       = "CreateHostedZone"
    actions   = ["route53:CreateHostedZone"]
    resources = ["*"] # CreateHostedZone doesn't support resource-level permissions.
  }

  statement {
    sid = "ManageHostedZone"
    actions = [
      "route53:ChangeTagsForResource",
      "route53:DeleteHostedZone",
      "route53:GetHostedZone",
      "route53:ListResourceRecordSets",
      "route53:ListTagsForResource",
      "route53:UpdateHostedZoneComment",
    ]
    resources = [var.hosted_zone_arn]
  }

  # Record changes only in this zone, and only for the domain and names under it.
  statement {
    sid       = "ChangeDomainRecords"
    actions   = ["route53:ChangeResourceRecordSets"]
    resources = [var.hosted_zone_arn]

    condition {
      test     = "ForAllValues:StringLike"
      variable = "route53:ChangeResourceRecordSetsNormalizedRecordNames"
      values   = [var.domain, "*.${var.domain}"]
    }
  }

  statement {
    sid       = "WaitForDnsChanges"
    actions   = ["route53:GetChange"]
    resources = ["arn:${local.partition}:route53:::change/*"]
  }

  # Certificates only for the domain and names under it. A certificate's ARN is a random id, so
  # requesting one is scoped by the names it's for; the rest by this account's certificates.
  statement {
    sid       = "RequestDomainCertificate"
    actions   = ["acm:RequestCertificate"]
    resources = ["*"] # RequestCertificate has no resource before the certificate exists.

    condition {
      test     = "ForAllValues:StringLike"
      variable = "acm:DomainNames"
      values   = [var.domain, "*.${var.domain}"]
    }
  }

  statement {
    sid = "ManageCertificates"
    actions = [
      "acm:AddTagsToCertificate",
      "acm:DeleteCertificate",
      "acm:DescribeCertificate",
      "acm:GetCertificate",
      "acm:ListTagsForCertificate",
      "acm:RemoveTagsFromCertificate",
    ]
    resources = ["arn:${local.partition}:acm:${local.region}:${local.account}:certificate/*"]
  }

  statement {
    sid       = "ListCertificates"
    actions   = ["acm:ListCertificates"]
    resources = ["*"] # ListCertificates doesn't support resource-level permissions.
  }

  statement {
    sid       = "FindOidcProvider"
    actions   = ["iam:ListOpenIDConnectProviders"]
    resources = ["*"] # ListOpenIDConnectProviders doesn't support resource-level permissions.
  }
}

resource "aws_iam_role_policy" "apply" {
  name   = "apply"
  role   = aws_iam_role.github["apply"].id
  policy = data.aws_iam_policy_document.apply.json
}
