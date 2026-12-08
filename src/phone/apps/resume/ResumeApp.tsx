import { phoneAppsById } from "../../../apps/appData"
import { resumeVersions } from "../../../data/resume"
import { format } from "../../../data/format"
import { site } from "../../../data/site"
import { resumeUrl } from "../../../features/resume/resumeFile"
import { NavStack } from "../../nav/NavStack"
import { Screen } from "../../nav/Screen"
import { Cell, GroupedList } from "../../ui/GroupedList"
import type { PhoneAppProps } from "../index"

const copy = site.resumePage

/**
 * Résumé on the phone. With one version: a single row that opens the PDF in a new tab, where
 * phones show PDFs natively (with their own save and share). With several: a group per version
 * (the default first) with Open and Download. No embedding.
 */
export default function ResumeApp({ app }: PhoneAppProps) {
  const [only] = resumeVersions
  return (
    <NavStack
      app={app}
      renderScreen={() => (
        <Screen title={phoneAppsById.resume.label}>
          {resumeVersions.length === 1 && only ? (
            <GroupedList>
              <Cell
                title={format(copy.phoneRow, { version: only.label })}
                leading={<PdfGlyph />}
                href={resumeUrl(only, import.meta.env.BASE_URL)}
                chevron
              />
            </GroupedList>
          ) : (
            resumeVersions.map((version) => {
              const url = resumeUrl(version, import.meta.env.BASE_URL)
              // Both groups have the same two rows; the hidden suffix tells them apart when heard.
              const which = <span className="visually-hidden">({version.label})</span>
              return (
                <GroupedList key={version.id} header={version.label}>
                  <Cell
                    title={
                      <>
                        {copy.openInNewTab}
                        {which}
                      </>
                    }
                    leading={<PdfGlyph />}
                    href={url}
                    chevron
                  />
                  <Cell
                    title={
                      <>
                        {copy.download}
                        {which}
                      </>
                    }
                    leading={<DownloadGlyph />}
                    href={url}
                    download
                  />
                </GroupedList>
              )
            })
          )}
        </Screen>
      )}
    />
  )
}

function PdfGlyph() {
  return (
    <svg width="28" height="32" viewBox="0 0 28 32">
      <path d="M2 2h16l8 8v20H2z" fill="#fff" stroke="#b5b5b5" strokeWidth="1.5" />
      <path d="M18 2v8h8" fill="#e8e8e8" stroke="#b5b5b5" strokeWidth="1.5" />
      <rect x="2" y="17" width="18" height="9" rx="1.5" fill="#d9534f" />
      <text x="11" y="24.2" textAnchor="middle" fontSize="7" fontWeight="700" fill="#fff" fontFamily="Arial">
        PDF
      </text>
    </svg>
  )
}

function DownloadGlyph() {
  return (
    <svg width="28" height="32" viewBox="0 0 28 32">
      <circle cx="14" cy="16" r="12" fill="#2f72da" />
      <path d="M14 9v11M9 15.5l5 5 5-5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}
