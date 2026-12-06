import "@fontsource/libre-franklin/latin-900-italic.css"
import "./styles/global.css"
import { useState } from "react"
import { BootScreen } from "./os/boot/BootScreen"
import { Desktop } from "./os/desktop/Desktop"
import { LoginScreen } from "./os/login/LoginScreen"
import { ShutdownScreen } from "./os/shutdown/ShutdownScreen"
import { useOsStore } from "./store/os"
import { useWindowsStore } from "./store/windows"

interface AppProps {
  /** Switched to from the phone mid-visit (not the first version of this page load). */
  resumed?: boolean
}

/**
 * The desktop (Shirish XP) shell, lazy-loaded by Root.
 * Phase machine: boot → login → desktop → shutdown. State lives in store/os.ts.
 * Switched to mid-visit, it starts at login with no windows open (as a deep link skips boot);
 * after logging in, the desktop opens the hash route Root carried across.
 */
export default function App({ resumed = false }: AppProps) {
  useState(() => {
    if (!resumed) return
    useWindowsStore.getState().closeAll()
    useOsStore.setState({ phase: "login" })
  })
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
