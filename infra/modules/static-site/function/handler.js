import cf from "cloudfront"

// Viewer-request function (cloudfront-js-2.0) for one stage's distribution (CloudFront allows one
// per event type, so it does both jobs): a www. name answers 301 to the apex; anything else reads
// the stage's release from the KeyValueStore and points the request at that release's files in S3.
// Terraform fills in the key ("prod" or "staging") per distribution.
const RELEASE_KEY = "__RELEASE_KEY__"
const kvs = cf.kvs()

// oxlint-disable-next-line no-unused-vars -- CloudFront calls it.
async function handler(event) {
  const request = event.request
  const location = apexRedirect(request.headers.host && request.headers.host.value, request.uri, request.querystring)
  if (location !== null) {
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: { location: { value: location }, "cache-control": { value: "public, max-age=3600" } },
    }
  }
  const release = await kvs.get(RELEASE_KEY).catch(() => "")
  const uri = releaseUri(request.uri, release)
  if (uri === null) return { statusCode: 503, statusDescription: "Service Unavailable" }
  request.uri = uri
  return request
}
