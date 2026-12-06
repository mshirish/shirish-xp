// Runs before the body is parsed (a classic, blocking script in <head>), so the prerendered
// PlainSite in #root never flashes on screens that will show the desktop or the phone instead.
// It only sets attributes; src/styles/prerendered.css hides #root's prerendered content from them.
// An external file, not inline, so the Content-Security-Policy can be script-src 'self'.
// The phone test mirrors pickVersion in src/hooks/version.ts (keep the two in sync).
;(function () {
  var root = document.documentElement
  var view = new URLSearchParams(location.search).get("view")
  var touch = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 1024
  root.setAttribute("data-js", "")
  if (view === "phone" || (view !== "desktop" && view !== "plain" && touch)) root.setAttribute("data-phone", "")
})()
