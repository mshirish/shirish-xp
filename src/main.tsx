import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource/libre-franklin/latin-900-italic.css"
import "./styles/global.css"
import App from "./App"

const root = document.getElementById("root")
if (!root) throw new Error("#root is missing from index.html")

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
