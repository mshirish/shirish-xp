import type { CSSProperties, ReactNode } from "react"
import { BannerLogo } from "../../../assets/projects/logos"
import type { BannerText, Project } from "../../../data/projects"
import { site } from "../../../data/site"
import { cx } from "../../ui/cx"
import styles from "./Banner.module.css"
import "./fonts"

/** Sizes in the data are px at a 480px-wide banner; `--u` scales them to the banner's width. */
const u = (px: number) => `calc(${px} * var(--u))`

const textStyle = (t: BannerText, size: number): CSSProperties => ({
  fontFamily: t.fontFamily,
  fontWeight: t.fontWeight,
  color: t.color,
  fontSize: u(size),
  letterSpacing: t.letterSpacing ? u(t.letterSpacing) : undefined,
})

interface BannerProps {
  project: Project
  /** The list row's thumbnail: the name only, larger, no tagline. */
  mini?: boolean
  className?: string
  /** On top of the banner (the video, its play button). */
  children?: ReactNode
}

/**
 * A project's 16:9 banner on the phone, drawn from the same `banner` data as the desktop's, in
 * the phone's own markup. This site's banner is its name as text ("Shirish" + "xp"), without the
 * desktop's brand components. Decorative: the name is always real text nearby.
 */
export function Banner({ project, mini = false, className, children }: BannerProps) {
  const { banner } = project
  const nameSize = mini ? 72 : 44
  return (
    <div className={cx(styles.frame, mini && styles.mini, className)}>
      <div className={styles.banner} style={{ background: banner.background }} aria-hidden="true">
        <div className={styles.title}>
          {"brand" in banner ? (
            <span className={styles.brand} style={{ fontSize: u(nameSize) }}>
              {site.shortName}
              <sup className={styles.xp}>xp</sup>
            </span>
          ) : (
            <>
              {banner.logo && <BannerLogo logo={banner.logo} />}
              <span style={textStyle(banner.name, nameSize)}>{project.name}</span>
            </>
          )}
        </div>
        {!mini && banner.rule && (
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
        {!mini && (
          <span className={styles.line} style={textStyle(banner.line, 17)}>
            {banner.line.text}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}
