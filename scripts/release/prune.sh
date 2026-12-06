#!/usr/bin/env bash
# Deletes old releases: keeps the newest 10 plus whatever prod, staging and prod-previous point at
# (scripts/release/prune.mjs decides; it's unit-tested). Never the placeholder.
# Needs SITE_BUCKET, KVS_ARN and AWS credentials (the release role).
set -euo pipefail
: "${SITE_BUCKET:?SITE_BUCKET is not set}"
here="$(dirname "$0")"
keep="${KEEP_RELEASES:-10}"

pinned=()
for key in prod staging prod-previous; do pinned+=("$(bash "$here/pointer.sh" get "$key")"); done

aws s3api list-objects-v2 --bucket "$SITE_BUCKET" --prefix releases/ \
  --query "Contents[?ends_with(Key, '/index.html')].[Key, LastModified]" --output json |
  node "$here/prune.mjs" "$keep" "${pinned[@]}" |
  while read -r id; do
    echo "Deleting releases/$id"
    aws s3 rm "s3://$SITE_BUCKET/releases/$id/" --recursive --only-show-errors
  done
