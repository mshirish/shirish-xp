import cf from "cloudfront"

// Viewer-request function (cloudfront-js-2.0) for one stage's distribution. Reads the stage's
// release from the KeyValueStore and points the request at that release's files in S3.
// Terraform fills in the key ("prod" or "staging") per distribution.
const RELEASE_KEY = "__RELEASE_KEY__"
const kvs = cf.kvs()

// oxlint-disable-next-line no-unused-vars -- CloudFront calls it.
async function handler(event) {
  const request = event.request
  const release = await kvs.get(RELEASE_KEY).catch(() => "")
  const uri = releaseUri(request.uri, release)
  if (uri === null) return { statusCode: 503, statusDescription: "Service Unavailable" }
  request.uri = uri
  return request
}
