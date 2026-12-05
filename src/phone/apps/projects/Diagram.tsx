import { useId } from "react"
import type { CloudView } from "../../../data/projects"
import {
  CHIP_PAD_Y,
  EDGE_LABEL_SIZE,
  LABEL_SIZE,
  LINE_GAP,
  PAD_X,
  PAD_Y,
  SUBLABEL_SIZE,
  chipCenterX,
  chipLines,
  chipSize,
  describe,
  gridLayout,
} from "../../../features/projects/diagramLayout"
import styles from "./ProjectsApp.module.css"

const MARGIN = 4

/**
 * An architecture view at its natural size, in a box that scrolls sideways (docs/phone.md:
 * "the architecture diagram is in a horizontal scroll box"). The layout is shared with the
 * desktop (features/projects/diagramLayout); the drawing and colours are the phone's.
 */
export function Diagram({ view }: { view: CloudView }) {
  const id = useId()
  const markerId = `${id}-arrow`
  const titleId = `${id}-title`
  const descId = `${id}-desc`
  const { boxes, routes, width, height } = gridLayout(view)
  const w = width + MARGIN * 2
  const h = height + MARGIN * 2

  return (
    // A focusable region, so keyboard users can scroll it too.
    <div className={styles.diagramScroll} tabIndex={0} role="region" aria-labelledby={titleId}>
      <svg
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        viewBox={`${-MARGIN} ${-MARGIN} ${w} ${h}`}
        width={w}
        height={h}
        className={styles.diagram}
      >
        <title id={titleId}>{view.title}</title>
        <desc id={descId}>{describe(view)}</desc>
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 8 4 L 0 8 z" fill="#4c566c" />
          </marker>
        </defs>

        {routes.map(({ edge, d }) => (
          <path
            key={`${edge.from}-${edge.to}`}
            d={d}
            fill="none"
            stroke="#4c566c"
            strokeWidth={1.5}
            strokeDasharray={edge.dashed ? "5 4" : undefined}
            markerEnd={`url(#${markerId})`}
            markerStart={edge.twoWay ? `url(#${markerId})` : undefined}
          />
        ))}

        {boxes.map((b) => (
          <g key={b.node.id}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={6} fill="#ffffff" stroke="#8a9bb4" />
            <text fontSize={LABEL_SIZE} fontWeight={700} fill="#1c2431">
              {b.labelLines.map((line, i) => (
                <tspan key={i} x={b.x + PAD_X} y={b.y + PAD_Y + LABEL_SIZE * 0.8 + i * (LABEL_SIZE + LINE_GAP)}>
                  {line}
                </tspan>
              ))}
            </text>
            {b.sublabelLines.length > 0 && (
              <text fontSize={SUBLABEL_SIZE} fill="#4c566c" fontFamily="Menlo, Consolas, monospace">
                {b.sublabelLines.map((line, i) => (
                  <tspan
                    key={i}
                    x={b.x + PAD_X}
                    y={
                      b.y +
                      PAD_Y +
                      b.labelLines.length * (LABEL_SIZE + LINE_GAP) +
                      4 +
                      SUBLABEL_SIZE * 0.8 +
                      i * (SUBLABEL_SIZE + LINE_GAP)
                    }
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            )}
          </g>
        ))}

        {routes.map((route) => {
          const { edge, labelAt } = route
          if (!edge.label) return null
          const lines = chipLines(edge.label, route.labelMaxWidth)
          const chip = chipSize(lines)
          const x = chipCenterX(route, chip.w)
          return (
            <g key={`${edge.from}-${edge.to}-label`}>
              <rect
                x={x - chip.w / 2}
                y={labelAt.y - chip.h / 2}
                width={chip.w}
                height={chip.h}
                rx={4}
                fill="#e6ebf2"
              />
              <text fontSize={EDGE_LABEL_SIZE} fill="#2c3646" textAnchor="middle">
                {lines.map((line, i) => (
                  <tspan
                    key={i}
                    x={x}
                    y={labelAt.y - chip.h / 2 + CHIP_PAD_Y + EDGE_LABEL_SIZE * 0.8 + i * (EDGE_LABEL_SIZE + 2)}
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
