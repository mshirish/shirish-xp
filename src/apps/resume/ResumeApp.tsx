import { useEffect, useId, useState } from "react"
import { DownloadIcon, NewTabIcon } from "../../assets/icons/ToolbarIcons"
import { format } from "../../data/format"
import { resumeVersions } from "../../data/resume"
import { site } from "../../data/site"
import {
  MenuBar,
  StatusBar,
  Toolbar,
  ToolbarButton,
  ToolbarLink,
  ToolbarSeparator,
  type MenuDef,
} from "../../os/window/explorer/ExplorerChrome"
import { useWindowsStore } from "../../store/windows"
import type { AppProps } from "../registry"
import { EMBED_PARAMS, findVersion, isPdfResponse, resumeUrl } from "../../features/resume/resumeFile"
import styles from "./ResumeApp.module.css"

const copy = site.resumePage
type FileState = "checking" | "ready" | "missing"

/**
 * My Resume: a PDF viewer. Pick a version (when there's more than one), download it or open it in
 * a new tab.
 * The file is checked first, so a missing PDF shows a message instead of the site's fallback page.
 */
export default function ResumeApp({ windowId, args }: AppProps<"resume">) {
  const closeWindow = useWindowsStore((s) => s.close)
  const selectId = useId()
  const [versionId, setVersionId] = useState(() => findVersion(args?.version).id)

  // A new `version` arg (e.g. from cmd) switches the shown version.
  const [seenArg, setSeenArg] = useState(args?.version)
  if (args?.version !== seenArg) {
    setSeenArg(args?.version)
    if (args?.version) setVersionId(findVersion(args.version).id)
  }

  const version = findVersion(versionId)
  const url = resumeUrl(version, import.meta.env.BASE_URL)
  const [checked, setChecked] = useState<{ url: string; ok: boolean } | null>(null)
  const state: FileState = checked?.url !== url ? "checking" : checked.ok ? "ready" : "missing"

  useEffect(() => {
    const ctrl = new AbortController()
    fetch(url, { method: "HEAD", signal: ctrl.signal })
      .then((res) => setChecked({ url, ok: isPdfResponse(res) }))
      .catch(() => {
        if (!ctrl.signal.aborted) setChecked({ url, ok: false })
      })
    return () => ctrl.abort()
  }, [url])

  const withVersion = (t: string) => format(t, { version: version.label })
  const status =
    state === "ready" ? withVersion(copy.status) : state === "missing" ? copy.missing.status : withVersion(copy.loading)
  const available = state !== "missing"
  const severalVersions = resumeVersions.length > 1

  const menus: MenuDef[] = [
    {
      label: "File",
      entries: [
        { label: copy.download, onSelect: () => clickLink(url, version.file), disabled: !available },
        { label: copy.openInNewTab, onSelect: () => window.open(url, "_blank", "noopener"), disabled: !available },
        { label: "Close", onSelect: () => closeWindow(windowId) },
      ],
    },
    {
      label: "View",
      entries: severalVersions
        ? resumeVersions.map((v) => ({
            label: `${v.label} resume`,
            onSelect: () => setVersionId(v.id),
            disabled: v.id === version.id,
          }))
        : [],
      disabled: !severalVersions,
    },
    { label: "Help", entries: [], disabled: true },
  ]

  return (
    <div className={styles.app}>
      <MenuBar menus={menus} />
      <Toolbar label="My Resume toolbar">
        {severalVersions && (
          <>
            <label htmlFor={selectId} className={styles.versionLabel}>
              {copy.versionLabel}
            </label>
            <select
              id={selectId}
              className={styles.versionSelect}
              value={version.id}
              onChange={(e) => setVersionId(findVersion(e.target.value).id)}
            >
              {resumeVersions.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
            <ToolbarSeparator />
          </>
        )}
        {available ? (
          <>
            <ToolbarLink icon={<DownloadIcon />} label={copy.download} href={url} download={version.file} />
            <ToolbarLink icon={<NewTabIcon />} label={copy.openInNewTab} href={url} newTab />
          </>
        ) : (
          <>
            <ToolbarButton icon={<DownloadIcon disabled />} label={copy.download} disabled />
            <ToolbarButton icon={<NewTabIcon disabled />} label={copy.openInNewTab} disabled />
          </>
        )}
      </Toolbar>

      <div className={styles.viewer}>
        {state === "ready" && (
          <iframe
            key={url}
            className={styles.pdf}
            src={url + EMBED_PARAMS}
            title={`${copy.frameTitle}: ${version.label}`}
          />
        )}
        {state === "missing" && (
          <div className={styles.missing}>
            <h3>{copy.missing.title}</h3>
            <p>
              {copy.missing.body} <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </div>
        )}
      </div>

      <StatusBar>{status}</StatusBar>
    </div>
  )
}

function clickLink(href: string, download: string) {
  const a = document.createElement("a")
  a.href = href
  a.download = download
  a.click()
}
