#!/usr/bin/env bash
# Is releases/<id>/ completely uploaded? upload.sh puts its version.json last, so that's the marker.
#   exists.sh <id>     exit 0: yes · 1: no · 2: couldn't tell (callers must fail on 2)
# Needs SITE_BUCKET and AWS credentials (s3:ListBucket on releases/*, the release role).
set -uo pipefail
: "${SITE_BUCKET:?SITE_BUCKET is not set}"
id="${1:-}"
[[ "$id" =~ ^[0-9A-Za-z-]{1,64}$ ]] || { echo "::error::Not a release id: '$id'" >&2; exit 2; }
key="releases/$id/version.json"

# --no-paginate matters: with auto-pagination the CLI drops KeyCount from the merged result and a
# --query on it answers "None", which once read as "already uploaded" and skipped a release.
# The prefix is the exact key, so the answer is 0 or 1; anything else is an error.
count=$(aws s3api list-objects-v2 --bucket "$SITE_BUCKET" --prefix "$key" --no-paginate \
  --query "length(Contents[?Key=='$key'] || \`[]\`)" --output text) ||
  { echo "::error::Couldn't list s3://$SITE_BUCKET/$key" >&2; exit 2; }

case "$count" in
  1) exit 0 ;;
  0) exit 1 ;;
  *) echo "::error::Unexpected answer when looking for s3://$SITE_BUCKET/$key: '$count'" >&2; exit 2 ;;
esac
