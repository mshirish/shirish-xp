#!/usr/bin/env bash
# The release pointer in the CloudFront KeyValueStore (infra/modules/static-site).
#   pointer.sh get <key>          prints the release id, or nothing if the key doesn't exist
#   pointer.sh set <key> <id>     points the key at a release
# Keys: prod, staging (served), prod-previous (where "previous" rolls back to).
# Needs KVS_ARN and AWS credentials (the release role).
set -euo pipefail
: "${KVS_ARN:?KVS_ARN is not set}"

case "${1:-}" in
  get)
    aws cloudfront-keyvaluestore get-key --kvs-arn "$KVS_ARN" --key "$2" --query Value --output text 2>/dev/null || true
    ;;
  set)
    [[ "$3" =~ ^[0-9A-Za-z-]{1,64}$ ]] || { echo "Not a release id: $3" >&2; exit 1; }
    # Writes need the store's current ETag (optimistic locking): one writer at a time.
    etag=$(aws cloudfront-keyvaluestore describe-key-value-store --kvs-arn "$KVS_ARN" --query ETag --output text)
    aws cloudfront-keyvaluestore put-key --kvs-arn "$KVS_ARN" --key "$2" --value "$3" --if-match "$etag" >/dev/null
    echo "$2 → $3"
    ;;
  *)
    echo "usage: pointer.sh get <key> | set <key> <release id>" >&2
    exit 2
    ;;
esac
