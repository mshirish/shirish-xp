import { useId } from "react"
import type { CloudView } from "../../../data/projects"
import { cx } from "../../../os/cx"
import styles from "../ProjectPage.module.css"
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
  columnLayout,
  describe,
  gridLayout,
} from "../../../features/projects/diagramLayout"

function Diagram({ view, layout, className = "" }: { view: CloudView; layout: "grid" | "column"; className?: string }) {
  const id = useId()
  const markerId = `${id}-arrow`
  const titleId = `${id}-title`
  const descId = `${id}-desc`
  const { boxes, routes, width, height } = layout === "grid" ? gridLayout(view) : columnLayout(view)
  const margin = 4

  return (
    <svg
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      viewBox={`${-margin} ${-margin} ${width + margin * 2} ${height + margin * 2}`}
      // Never scale above 1:1, so text stays at its designed size in a wide window
      style={{ maxWidth: width + margin * 2 }}
      className={cx(styles.diagramSvg, className)}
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
          <path d="M 0 0 L 8 4 L 0 8 z" className={styles.arrowHead} />
        </marker>
      </defs>

      {routes.map(({ edge, d }) => (
        <path
          key={`${edge.from}-${edge.to}`}
          d={d}
          fill="none"
          strokeWidth={1.5}
          strokeDasharray={edge.dashed ? "5 4" : undefined}
          markerEnd={`url(#${markerId})`}
          markerStart={edge.twoWay ? `url(#${markerId})` : undefined}
          className={styles.edge}
        />
      ))}

      {boxes.map((b) => (
        <g key={b.node.id}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={3} strokeWidth={1} className={styles.nodeBox} />
          <text className={styles.nodeLabel} fontSize={LABEL_SIZE} fontWeight={600}>
            {b.labelLines.map((line, i) => (
              <tspan key={i} x={b.x + PAD_X} y={b.y + PAD_Y + LABEL_SIZE * 0.8 + i * (LABEL_SIZE + LINE_GAP)}>
                {line}
              </tspan>
            ))}
          </text>
          {b.sublabelLines.length > 0 && (
            <text className={styles.nodeSublabel} fontSize={SUBLABEL_SIZE}>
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
        const cx = chipCenterX(route, chip.w)
        return (
          <g key={`${edge.from}-${edge.to}-label`}>
            <rect
              x={cx - chip.w / 2}
              y={labelAt.y - chip.h / 2}
              width={chip.w}
              height={chip.h}
              rx={4}
              className={styles.chipBox}
            />
            <text className={styles.nodeSublabel} fontSize={EDGE_LABEL_SIZE} textAnchor="middle">
              {lines.map((line, i) => (
                <tspan
                  key={i}
                  x={cx}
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
  )
}

/** A CloudView as an SVG grid, or a single column when the window is narrow (container query). */
export function ArchitectureDiagram({ view }: { view: CloudView }) {
  return (
    <div className={styles.diagram}>
      <Diagram view={view} layout="grid" className={styles.diagramWide} />
      <Diagram view={view} layout="column" className={styles.diagramNarrow} />
    </div>
  )
}
