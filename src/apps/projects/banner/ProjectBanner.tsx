import type { CSSProperties, ReactNode } from "react"
import type { BannerText, Project } from "../../../data/projects"
import { BrandMark } from "../../../os/brand/BrandMark"
import { Wordmark } from "../../../os/brand/Wordmark"
import { BannerLogo } from "../../../assets/projects/logos"
import styles from "./ProjectBanner.module.css"
import { cx } from "../../../os/cx"

/** Sizes in the data are px at a 480px-wide banner; `--u` scales them, never above 1px. */
const u = (px: number) => `calc(${px} * var(--u))`

const textStyle = (t: BannerText, size: number): CSSProperties => ({
  fontFamily: t.fontFamily,
  fontWeight: t.fontWeight,
  color: t.color,
  fontSize: u(size),
  letterSpacing: t.letterSpacing ? u(t.letterSpacing) : undefined,
})

/**
 * A project's 16:9 banner, drawn in code: logo and name (or, for this site, the BrandMark and
 * Wordmark), an optional accent rule and one line.
 * Decorative (aria-hidden): the project's name is always in real text next to it.
 * `children` sit on top (card badges, the video, a play button).
 */
export function ProjectBanner({
  project,
  className,
  children,
}: {
  project: Project
  className?: string
  children?: ReactNode
}) {
  const { banner } = project
  return (
    <div className={cx(styles.frame, className)}>
      <div className={styles.banner} style={{ background: banner.background }} aria-hidden="true">
        <div className={styles.content}>
          <div className={styles.title}>
            {"brand" in banner ? (
              <>
                <BrandMark size={52} className={styles.brandMark} />
                <Wordmark size={u(44)} />
              </>
            ) : (
              <>
                {banner.logo && <BannerLogo logo={banner.logo} />}
                <span style={textStyle(banner.name, 44)}>{project.name}</span>
              </>
            )}
          </div>
          {banner.rule && (
            <span
              className={styles.rule}
              style={{
                width: u(banner.rule.width),
                height: `max(1px, ${u(banner.rule.height)})`,
                borderRadius: banner.rule.radius ? u(banner.rule.radius) : undefined,
                background: banner.rule.color,
              }}
            />
          )}
          <span className={styles.line} style={textStyle(banner.line, 17)}>
            {banner.line.text}
          </span>
        </div>
      </div>
      {children}
    </div>
  )
}
