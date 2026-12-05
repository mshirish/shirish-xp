import "@fontsource/libre-franklin/latin-900-italic.css"
import "./styles/global.css"
import { BootScreen } from "./os/boot/BootScreen"
import { Desktop } from "./os/desktop/Desktop"
import { LoginScreen } from "./os/login/LoginScreen"
import { ShutdownScreen } from "./os/shutdown/ShutdownScreen"
import { useOsStore } from "./store/os"

/**
 * The desktop (Shirish XP) shell, lazy-loaded by Root.
 * Phase machine: boot → login → desktop → shutdown. State lives in store/os.ts.
 */
export default function App() {
  const phase = useOsStore((s) => s.phase)

  switch (phase) {
    case "boot":
      return <BootScreen />
    case "login":
      return <LoginScreen />
    case "desktop":
      return <Desktop />
    case "shutdown":
      return <ShutdownScreen />
  }
}
