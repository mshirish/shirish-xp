#!/usr/bin/env bash
# Uploads a release build to s3://$SITE_BUCKET/releases/<sha>/, once. A release path is
# immutable: if its index.html is already there, nothing is written.
#   upload.sh <dist dir> <sha>
# index.html goes last: a release counts as present (here and for pruning) only once complete.
set -euo pipefail
: "${SITE_BUCKET:?SITE_BUCKET is not set}"
dist="$1"
sha="$2"
dest="s3://$SITE_BUCKET/releases/$sha"

present=$(aws s3api list-objects-v2 --bucket "$SITE_BUCKET" --prefix "releases/$sha/index.html" --query KeyCount --output text)
if [[ "$present" != "0" ]]; then
  echo "releases/$sha is already uploaded; leaving it as it is."
  exit 0
fi

# Hashed file names: cache forever. Everything else: revalidate every time.
aws s3 cp "$dist/assets" "$dest/assets" --recursive --no-progress \
  --cache-control "public, max-age=31536000, immutable"
aws s3 cp "$dist" "$dest" --recursive --no-progress --exclude "assets/*" --exclude "index.html" \
  --cache-control "public, max-age=0, must-revalidate"
aws s3 cp "$dist/index.html" "$dest/index.html" --no-progress \
  --cache-control "public, max-age=0, must-revalidate" --content-type "text/html; charset=utf-8"
echo "Uploaded releases/$sha"
