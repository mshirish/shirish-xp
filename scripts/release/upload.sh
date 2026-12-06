#!/usr/bin/env bash
# Uploads a release build to s3://$SITE_BUCKET/releases/<sha>/, once. A release path is immutable:
# if it's already complete (exists.sh: its version.json is there), nothing is written.
#   upload.sh <dist dir> <sha>
# Order: hashed assets, the other files, index.html, then version.json last, so a release counts
# as present only once everything else is up. Afterwards every local file must be in the bucket.
# Writes verified=true to $GITHUB_OUTPUT when the release is complete in S3 (uploaded or already
# there); the workflow moves a pointer only then.
set -euo pipefail
: "${SITE_BUCKET:?SITE_BUCKET is not set}"
here="$(dirname "$0")"
dist="${1:?usage: upload.sh <dist dir> <sha>}"
sha="${2:?usage: upload.sh <dist dir> <sha>}"
dest="s3://$SITE_BUCKET/releases/$sha"

fail() { echo "::error::$*" >&2; exit 1; }
verified() { [[ -n "${GITHUB_OUTPUT:-}" ]] && echo "verified=true" >> "$GITHUB_OUTPUT"; return 0; }

[[ "$sha" =~ ^[0-9A-Za-z-]{1,64}$ ]] || fail "Not a release id: '$sha'"

# --- the build: present, non-empty, and this sha's -------------------------------------------
[[ -d "$dist" ]] || fail "No build at '$dist' (did the artifact download?)"
local_count=$(find "$dist" -type f | wc -l | tr -d ' ')
((local_count > 0)) || fail "The build at '$dist' has no files"
[[ -f "$dist/index.html" ]] || fail "The build at '$dist' has no index.html"
[[ -f "$dist/version.json" ]] || fail "The build at '$dist' has no version.json"
built=$(sed -n 's/.*"sha" *: *"\([^"]*\)".*/\1/p' "$dist/version.json")
[[ "$built" == "$sha" ]] || fail "$dist/version.json is for '$built', not $sha"

# --- already there? Only a definite yes skips -----------------------------------------------
status=0
bash "$here/exists.sh" "$sha" || status=$?
case "$status" in
  0)
    echo "releases/$sha is already complete (its version.json is there); leaving it as it is."
    verified
    exit 0
    ;;
  1) echo "Uploading $local_count files to $dest/" ;;
  *) fail "Couldn't tell whether releases/$sha exists; not uploading" ;;
esac

# --- upload ------------------------------------------------------------------------------------
# Hashed file names: cache forever. Everything else: revalidate every time.
if [[ -d "$dist/assets" ]]; then
  aws s3 cp "$dist/assets" "$dest/assets" --recursive --no-progress \
    --cache-control "public, max-age=31536000, immutable"
fi
aws s3 cp "$dist" "$dest" --recursive --no-progress \
  --exclude "assets/*" --exclude "index.html" --exclude "version.json" \
  --cache-control "public, max-age=0, must-revalidate"
aws s3 cp "$dist/index.html" "$dest/index.html" --no-progress \
  --cache-control "public, max-age=0, must-revalidate" --content-type "text/html; charset=utf-8"
aws s3 cp "$dist/version.json" "$dest/version.json" --no-progress \
  --cache-control "public, max-age=0, must-revalidate" --content-type "application/json"

# --- verify: every local file is in the bucket, and the marker is there ------------------------
remote=$(aws s3api list-objects-v2 --bucket "$SITE_BUCKET" --prefix "releases/$sha/" \
  --query "Contents[].Key" --output json) || fail "Couldn't list releases/$sha/ after uploading"
missing=0
while IFS= read -r file; do
  rel="${file#"$dist"/}"
  if ! grep -qF "\"releases/$sha/$rel\"" <<<"$remote"; then
    echo "::error::Not in the bucket after upload: releases/$sha/$rel" >&2
    missing=$((missing + 1))
  fi
done < <(find "$dist" -type f)
((missing == 0)) || fail "$missing of $local_count files are missing from releases/$sha/"

status=0
bash "$here/exists.sh" "$sha" || status=$?
((status == 0)) || fail "releases/$sha/version.json isn't visible after uploading"

echo "Uploaded and verified releases/$sha ($local_count files)"
verified
