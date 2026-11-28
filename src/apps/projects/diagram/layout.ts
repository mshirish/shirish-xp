import type { CloudView, DiagramEdge, DiagramNode } from "../../../data/projects"

/*
 * Architecture diagram layout, ported from the previous portfolio's ArchitectureDiagram.
 * Sizes are viewBox units. Text is measured by an average glyph width, close enough to
 * wrap system sans-serif labels and monospace sublabels.
 */
export const LABEL_SIZE = 15
export const SUBLABEL_SIZE = 12
export const EDGE_LABEL_SIZE = 11
const LABEL_CHAR = LABEL_SIZE * 0.56
const MONO_CHAR = 0.6
export const LINE_GAP = 4
export const PAD_X = 12
export const PAD_Y = 12
const CHIP_PAD_X = 5
export const CHIP_PAD_Y = 3

interface Grid {
  nodeWidth: number
  colGap: number
  rowGap: number
}

const GRID: Grid = { nodeWidth: 184, colGap: 80, rowGap: 56 }
const COLUMN: Grid = { nodeWidth: 232, colGap: 0, rowGap: 48 }
const LANE_GAP = 16

export interface Box {
  node: DiagramNode
  x: number
  y: number
  w: number
  h: number
  labelLines: string[]
  sublabelLines: string[]
}

export interface Route {
  edge: DiagramEdge
  d: string
  labelAt: { x: number; y: number }
  /** Keeps the label chip from starting left of this x (lane chips stay clear of the nodes) */
  labelMinX?: number
  /** Widest the label chip may be (horizontal edges keep room for the arrowhead) */
  labelMaxWidth?: number
}

export interface Layout {
  boxes: Box[]
  routes: Route[]
  width: number
  height: number
}

/** Greedy wrap on " · " separators first, then on spaces. */
export function wrap(text: string, maxChars: number): string[] {
  const joiner = text.includes(" · ") ? " · " : " "
  const lines: string[] = []
  let line = ""
  for (const part of text.split(joiner)) {
    const candidate = line ? `${line}${joiner}${part}` : part
    if (candidate.length > maxChars && line) {
      lines.push(line)
      line = part
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines
}

function measure(node: DiagramNode, w: number) {
  const labelLines = wrap(node.label, Math.floor((w - PAD_X * 2) / LABEL_CHAR))
  const sublabelLines = node.sublabel
    ? wrap(node.sublabel, Math.floor((w - PAD_X * 2) / (SUBLABEL_SIZE * MONO_CHAR)))
    : []
  const h =
    PAD_Y * 2 +
    labelLines.length * (LABEL_SIZE + LINE_GAP) +
    (sublabelLines.length ? 4 + sublabelLines.length * (SUBLABEL_SIZE + LINE_GAP) : 0) -
    LINE_GAP
  return { labelLines, sublabelLines, h }
}

const center = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 })

/** Point where the ray from the box centre towards (dx, dy) leaves the box. */
function exitPoint(b: Box, dx: number, dy: number) {
  const c = center(b)
  const tx = dx === 0 ? Infinity : b.w / 2 / Math.abs(dx)
  const ty = dy === 0 ? Infinity : b.h / 2 / Math.abs(dy)
  const t = Math.min(tx, ty)
  return { x: c.x + dx * t, y: c.y + dy * t }
}

export function chipLines(label: string, maxWidth?: number) {
  const lines = label.length > 12 ? wrap(label, 12) : [label]
  if (maxWidth === undefined || chipSize(lines).w <= maxWidth) return lines
  // Too wide for its gap: wrap word by word, keeping a "·" with the word before it.
  const maxChars = Math.max(1, Math.floor((maxWidth - CHIP_PAD_X * 2) / (EDGE_LABEL_SIZE * MONO_CHAR)))
  const words = label.split(" ").reduce<string[]>((acc, word) => {
    if (word === "·" && acc.length) acc[acc.length - 1] += " ·"
    else acc.push(word)
    return acc
  }, [])
  const tight: string[] = []
  for (const word of words) {
    const last = tight[tight.length - 1]
    if (last !== undefined && `${last} ${word}`.length <= maxChars) tight[tight.length - 1] = `${last} ${word}`
    else tight.push(word)
  }
  return tight
}

export function chipSize(lines: string[]) {
  const longest = Math.max(...lines.map((l) => l.length))
  return {
    w: longest * EDGE_LABEL_SIZE * MONO_CHAR + CHIP_PAD_X * 2,
    h: lines.length * (EDGE_LABEL_SIZE + 2) + CHIP_PAD_Y * 2 - 2,
  }
}

/** Centre x of an edge's label chip, honouring the route's labelMinX. */
export function chipCenterX(route: Route, chipWidth: number) {
  return Math.max(route.labelAt.x, (route.labelMinX ?? -Infinity) + chipWidth / 2)
}

/** Nodes on their (col, row) grid; edges are straight lines between box borders. */
export function gridLayout(view: CloudView): Layout {
  const { nodeWidth: w, colGap, rowGap } = GRID
  const measured = view.nodes.map((node) => ({ node, ...measure(node, w) }))
  const rows = Math.max(...view.nodes.map((n) => n.row)) + 1
  const cols = Math.max(...view.nodes.map((n) => n.col)) + 1
  const rowHeights = Array.from({ length: rows }, (_, r) =>
    Math.max(0, ...measured.filter((m) => m.node.row === r).map((m) => m.h)),
  )
  const rowTops = rowHeights.map((_, r) => rowHeights.slice(0, r).reduce((sum, h) => sum + h + rowGap, 0))
  const boxes: Box[] = measured.map(({ node, labelLines, sublabelLines, h }) => ({
    node,
    labelLines,
    sublabelLines,
    w,
    h,
    x: node.col * (w + colGap),
    // Centre each node vertically within its row
    y: rowTops[node.row]! + (rowHeights[node.row]! - h) / 2,
  }))
  const byId = new Map(boxes.map((b) => [b.node.id, b]))

  const routes: Route[] = view.edges.map((edge) => {
    const a = byId.get(edge.from)!
    const b = byId.get(edge.to)!
    const ca = center(a)
    const cb = center(b)
    const dx = cb.x - ca.x
    const dy = cb.y - ca.y
    const len = Math.hypot(dx, dy)
    const ux = dx / len
    const uy = dy / len
    const start = exitPoint(a, ux, uy)
    const end = exitPoint(b, -ux, -uy)
    return {
      edge,
      d: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
      labelAt: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
      // Same row: the chip sits in the column gap, so leave room for the arrowhead.
      labelMaxWidth: a.node.row === b.node.row ? Math.abs(end.x - start.x) - 16 : undefined,
    }
  })

  const width = cols * w + (cols - 1) * colGap
  const height = rowTops[rows - 1]! + rowHeights[rows - 1]!
  return { boxes, routes, width, height }
}

/**
 * Single column for narrow windows. Nodes are ordered by row, then column. Edges between
 * neighbours run straight down the middle; longer edges take their own lane on the right.
 */
export function columnLayout(view: CloudView): Layout {
  const { nodeWidth: w, rowGap } = COLUMN
  const ordered = [...view.nodes].sort((a, b) => a.row - b.row || a.col - b.col)
  let y = 0
  const boxes: Box[] = ordered.map((node) => {
    const m = measure(node, w)
    const box = { node, ...m, w, x: 0, y }
    y += m.h + rowGap
    return box
  })
  const index = new Map(boxes.map((b, i) => [b.node.id, i]))
  let lanes = 0

  const routes: Route[] = view.edges.map((edge) => {
    const ia = index.get(edge.from)!
    const ib = index.get(edge.to)!
    const a = boxes[ia]!
    const b = boxes[ib]!
    if (Math.abs(ia - ib) === 1) {
      const down = ib > ia
      const x = w / 2
      const y1 = down ? a.y + a.h : a.y
      const y2 = down ? b.y : b.y + b.h
      return { edge, d: `M ${x} ${y1} L ${x} ${y2}`, labelAt: { x, y: (y1 + y2) / 2 } }
    }
    const laneX = w + LANE_GAP * (++lanes + 1)
    const y1 = a.y + a.h / 2
    const y2 = b.y + b.h / 2
    return {
      edge,
      d: `M ${w} ${y1} L ${laneX} ${y1} L ${laneX} ${y2} L ${w} ${y2}`,
      labelAt: { x: laneX, y: (y1 + y2) / 2 },
      labelMinX: w + 6,
    }
  })

  const chipRight = Math.max(
    0,
    ...routes.map((r) => {
      if (!r.edge.label) return 0
      const chip = chipSize(chipLines(r.edge.label))
      return chipCenterX(r, chip.w) + chip.w / 2
    }),
  )
  const width = Math.max(w + (lanes ? LANE_GAP * (lanes + 1) : 0), chipRight)
  const height = y - rowGap
  return { boxes, routes, width, height }
}

/** Plain-text version of the diagram for screen readers. */
export function describe(view: CloudView) {
  const name = new Map(view.nodes.map((n) => [n.id, n.label]))
  const parts = view.edges.map((e) => {
    const link = e.twoWay
      ? `${name.get(e.from)} and ${name.get(e.to)} talk to each other`
      : `${name.get(e.from)} connects to ${name.get(e.to)}`
    return e.label ? `${link} (${e.label})` : link
  })
  return `${view.title}: ${parts.join("; ")}.`
}
