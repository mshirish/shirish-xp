import { describe as suite, expect, it } from "vitest"
import type { CloudView } from "../../data/projects"
import { columnLayout, describe, gridLayout, wrap } from "./diagramLayout"

const view: CloudView = {
  id: "t",
  tabLabel: "T",
  title: "Test",
  caption: "",
  nodes: [
    { id: "a", label: "Browser", col: 0, row: 0 },
    { id: "b", label: "API", sublabel: "Node · Hono · disk cache", col: 1, row: 0 },
    { id: "c", label: "Database", col: 1, row: 1 },
  ],
  edges: [
    { from: "a", to: "b", label: "HTTPS" },
    { from: "b", to: "c", twoWay: true },
    { from: "a", to: "c" },
  ],
}

suite("diagram layout", () => {
  it("wraps on · separators before spaces", () => {
    expect(wrap("Docker · gunicorn · Django · WhiteNoise", 20)).toEqual(["Docker · gunicorn", "Django · WhiteNoise"])
    expect(wrap("Application Load Balancer", 12)).toEqual(["Application", "Load", "Balancer"])
  })

  it("grid: places nodes by column and row and routes every edge", () => {
    const { boxes, routes, width, height } = gridLayout(view)
    const b = boxes.find((x) => x.node.id === "b")!
    const c = boxes.find((x) => x.node.id === "c")!
    expect(b.x).toBe(c.x)
    expect(c.y).toBeGreaterThan(b.y + b.h)
    expect(routes).toHaveLength(3)
    expect(width).toBe(184 * 2 + 80)
    expect(height).toBeGreaterThan(0)
  })

  it("column: stacks nodes and gives non-neighbour edges a lane to the right", () => {
    const { boxes, routes, width } = columnLayout(view)
    expect(boxes.map((x) => x.node.id)).toEqual(["a", "b", "c"])
    expect(boxes.every((x) => x.x === 0)).toBe(true)
    const lane = routes.find((r) => r.edge.from === "a" && r.edge.to === "c")!
    expect(lane.d.split("L")).toHaveLength(4)
    expect(width).toBeGreaterThan(232)
  })

  it("describes the edges in words", () => {
    expect(describe(view)).toBe(
      "Test: Browser connects to API (HTTPS); API and Database talk to each other; Browser connects to Database.",
    )
  })
})
