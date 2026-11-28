import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource/libre-franklin/latin-900-italic.css"
import "./styles/global.css"
import { Root } from "./Root"

const root = document.getElementById("root")
if (!root) throw new Error("#root is missing from index.html")

// #root holds the prerendered PlainSite (scripts/prerender.mjs). createRoot replaces it:
// with the same PlainSite on a narrow screen, with the OS on a wide one.
createRoot(root).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
