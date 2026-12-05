import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./styles/base.css"
import { Root } from "./Root"

const root = document.getElementById("root")
if (!root) throw new Error("#root is missing from index.html")

// #root holds the prerendered PlainSite (scripts/prerender.mjs). createRoot replaces it with
// the version Root picks: the desktop, the phone, or the same PlainSite.
createRoot(root).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
