import { describe, expect, it } from "vitest"
import { externalizeStyles } from "./externalizeStyles"

describe("externalizeStyles", () => {
  it("moves style attributes into numbered rules, sharing identical ones", () => {
    const { html, css } = externalizeStyles(
      '<div style="color:red"><span class="a" style="font-family:&#x27;Geist&#x27;, sans-serif"></span><b style="color:red"></b></div>',
    )
    expect(html).toBe('<div data-ps="0"><span class="a" data-ps="1"></span><b data-ps="0"></b></div>')
    expect(css).toBe(`#root [data-ps="0"]{color:red}\n#root [data-ps="1"]{font-family:'Geist', sans-serif}\n`)
  })

  it("decodes every entity React escapes", () => {
    const { css } = externalizeStyles('<i style="content:&quot;&lt;&amp;&gt;&quot;"></i>')
    expect(css).toBe(`#root [data-ps="0"]{content:"<&>"}\n`)
  })

  it("leaves text that only looks like an attribute alone", () => {
    const text = "<p>write style=&quot;x&quot; here</p>"
    expect(externalizeStyles(text)).toEqual({ html: text, css: "" })
  })
})
