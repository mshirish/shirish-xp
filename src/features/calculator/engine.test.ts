import { describe, expect, it } from "vitest"
import {
  clearLabel,
  ERROR,
  formatNumber,
  initialState,
  keyFromKeyboard,
  MAX_DIGITS,
  pendingOperator,
  press,
  type CalcState,
  type Key,
} from "./engine"

/** Presses keys written as one string per key, e.g. run("1", "+", "2", "="). */
const run = (...keys: Key[]): CalcState => keys.reduce(press, initialState)
const screen = (...keys: Key[]) => run(...keys).display

describe("typing numbers", () => {
  it("starts at 0 and replaces the leading zero", () => {
    expect(initialState.display).toBe("0")
    expect(screen("0", "0", "7")).toBe("7")
    expect(screen("4", "2")).toBe("42")
  })

  it("takes one decimal point, and a leading point gets a zero", () => {
    expect(screen(".", "5")).toBe("0.5")
    expect(screen("1", ".", ".", "2", ".", "3")).toBe("1.23")
    expect(screen("0", ".", "0", "1")).toBe("0.01")
  })

  it(`stops at ${MAX_DIGITS} digits`, () => {
    const keys = Array.from({ length: MAX_DIGITS + 3 }, () => "9" as const)
    expect(screen(...keys)).toBe("9".repeat(MAX_DIGITS))
  })

  it("deletes the last digit with backspace, back to 0", () => {
    expect(screen("1", "2", "3", "⌫")).toBe("12")
    expect(screen("7", "⌫", "⌫")).toBe("0")
    expect(screen("5", "±", "⌫")).toBe("0")
  })
})

describe("arithmetic", () => {
  it("does the four operations", () => {
    expect(screen("7", "+", "5", "=")).toBe("12")
    expect(screen("7", "−", "9", "=")).toBe("-2")
    expect(screen("6", "×", "7", "=")).toBe("42")
    expect(screen("9", "÷", "4", "=")).toBe("2.25")
  })

  it("adds decimals without float noise", () => {
    expect(screen(".", "1", "+", ".", "2", "=")).toBe("0.3")
    expect(screen("1", ".", "1", "×", "3", "=")).toBe("3.3")
    expect(screen("1", "÷", "3", "=")).toBe("0.3333333333")
    expect(screen("2", "÷", "3", "=")).toBe("0.6666666667")
  })

  it("does × and ÷ before + and −", () => {
    expect(screen("2", "+", "3", "×", "4", "=")).toBe("14")
    expect(screen("2", "0", "−", "8", "÷", "4", "=")).toBe("18")
    expect(screen("2", "×", "3", "+", "4", "×", "5", "=")).toBe("26")
    expect(screen("1", "+", "2", "×", "3", "×", "4", "=")).toBe("25")
  })

  it("works same-priority operations left to right", () => {
    expect(screen("1", "0", "−", "4", "−", "3", "=")).toBe("3")
    expect(screen("8", "÷", "4", "×", "3", "=")).toBe("6")
  })

  it("shows the running result as far as it can be worked out", () => {
    // 2 + 3 × … can't be worked out yet: the 3 stays.
    expect(screen("2", "+", "3", "×")).toBe("3")
    expect(screen("2", "×", "3", "+")).toBe("6")
    expect(screen("2", "+", "3", "×", "4", "−")).toBe("14")
  })

  it("switches the operator when two are pressed in a row", () => {
    expect(screen("8", "+", "×", "2", "=")).toBe("16")
    // Switching × to − works out the pending + first: 2 + 3 − 1.
    expect(screen("2", "+", "3", "×", "−", "1", "=")).toBe("4")
  })

  it("keeps the highlighted operator: the one waiting for its second number", () => {
    expect(pendingOperator(run("2", "+", "3", "×"))).toBe("×")
    expect(pendingOperator(run("2", "+", "3", "×", "4"))).toBe("×")
    expect(pendingOperator(run("2", "+", "3", "×", "4", "−"))).toBe("−")
    expect(pendingOperator(run("2", "+", "3", "="))).toBeNull()
    expect(pendingOperator(initialState)).toBeNull()
  })

  it("reuses the first number when = comes before a second one", () => {
    expect(screen("5", "+", "=")).toBe("10")
  })

  it("repeats the last step on each extra =", () => {
    expect(screen("2", "+", "3", "=", "=")).toBe("8")
    expect(screen("2", "×", "3", "=", "=", "=")).toBe("54")
    // With precedence, the last step is the one typed last: × 4.
    expect(screen("2", "+", "3", "×", "4", "=", "=")).toBe("56")
  })

  it("starts a new calculation when a digit follows a result", () => {
    expect(screen("2", "+", "3", "=", "4")).toBe("4")
    expect(screen("2", "+", "3", "=", "4", "=")).toBe("4")
  })

  it("carries a result into the next operation", () => {
    expect(screen("2", "+", "3", "=", "×", "1", "0", "=")).toBe("50")
  })
})

describe("% and ±", () => {
  it("on its own, divides by 100", () => {
    expect(screen("5", "0", "%")).toBe("0.5")
    expect(screen("2", "+", "3", "=", "%")).toBe("0.05")
  })

  it("after + or −, is a percentage of the first number", () => {
    expect(screen("2", "0", "0", "+", "1", "0", "%")).toBe("20")
    expect(screen("2", "0", "0", "+", "1", "0", "%", "=")).toBe("220")
    expect(screen("2", "0", "0", "−", "1", "0", "%", "=")).toBe("180")
    expect(screen("8", "0", "+", "2", "5", "%", "=")).toBe("100")
  })

  it("after × or ÷, divides by 100", () => {
    expect(screen("5", "0", "×", "1", "0", "%", "=")).toBe("5")
    expect(screen("5", "0", "÷", "5", "0", "%", "=")).toBe("100")
  })

  it("uses the operator waiting for it: × in 10 + 50 × 10 %", () => {
    expect(screen("1", "0", "+", "5", "0", "×", "1", "0", "%", "=")).toBe("15")
  })

  it("starts a new number after %", () => {
    expect(screen("5", "%", "3")).toBe("3")
  })

  it("flips the sign of the number on screen", () => {
    expect(screen("4", "±")).toBe("-4")
    expect(screen("4", "±", "±")).toBe("4")
    expect(screen("4", "±", "2")).toBe("-42")
    expect(screen("3", "+", "2", "=", "±")).toBe("-5")
    expect(screen("0", ".", "5", "±")).toBe("-0.5")
  })

  it("leaves a plain 0 alone, but lets a typed -0 become a negative number", () => {
    expect(screen("±")).toBe("0")
    expect(screen("0", "±", "7")).toBe("-7")
  })
})

describe("divide by zero", () => {
  it("shows Error", () => {
    expect(screen("8", "÷", "0", "=")).toBe(ERROR)
    expect(run("8", "÷", "0", "=").error).toBe(true)
  })

  it("errors when chaining through a zero too", () => {
    expect(screen("8", "÷", "0", "+")).toBe(ERROR)
    expect(screen("1", "+", "8", "÷", "0", "=")).toBe(ERROR)
    expect(screen("1", "+", "8", "÷", "0", "×")).toBe(ERROR)
  })

  it("ignores operators while showing Error", () => {
    expect(screen("8", "÷", "0", "=", "+", "2", "=")).toBe("2")
    expect(screen("8", "÷", "0", "=", "%", "±", "=")).toBe(ERROR)
  })

  it("recovers on a digit, a point, C or AC", () => {
    expect(screen("1", "÷", "0", "=", "7")).toBe("7")
    expect(screen("1", "÷", "0", "=", ".")).toBe("0.")
    expect(run("1", "÷", "0", "=", "C")).toEqual(initialState)
    expect(run("1", "÷", "0", "=", "AC")).toEqual(initialState)
  })
})

describe("C and AC", () => {
  it("C clears the typed number but keeps the pending operation", () => {
    expect(screen("9", "+", "5", "C")).toBe("0")
    expect(screen("9", "+", "5", "C", "2", "=")).toBe("11")
  })

  it("AC clears everything", () => {
    expect(run("9", "+", "5", "AC")).toEqual(initialState)
    expect(screen("9", "+", "5", "AC", "2", "=")).toBe("2")
  })

  it("labels the clear key C while a number is being typed, else AC", () => {
    expect(clearLabel(initialState)).toBe("AC")
    expect(clearLabel(run("5"))).toBe("C")
    expect(clearLabel(run("5", "C"))).toBe("AC")
    expect(clearLabel(run("5", "+"))).toBe("AC")
    expect(clearLabel(run("5", "+", "2", "="))).toBe("AC")
  })
})

describe("formatNumber", () => {
  it("rounds to 10 significant digits and drops -0", () => {
    expect(formatNumber(0.1 + 0.2)).toBe("0.3")
    expect(formatNumber(123.456789012345)).toBe("123.456789")
    expect(formatNumber(-0)).toBe("0")
  })

  it("uses an exponent for very large and very small numbers", () => {
    expect(formatNumber(12_345_678_901_234)).toBe("1.23456789e13")
    expect(formatNumber(0.0000001)).toBe("1e-7")
    expect(formatNumber(9_999_999_999)).toBe("9999999999")
  })

  it("keeps big results from multiplying", () => {
    expect(screen("9", "9", "9", "9", "9", "9", "×", "9", "9", "9", "9", "9", "9", "=")).toBe("9.99998e11")
  })
})

describe("keyboard", () => {
  it("maps digits, operators, Enter, Escape and Backspace", () => {
    expect(keyFromKeyboard("7")).toBe("7")
    expect(keyFromKeyboard("+")).toBe("+")
    expect(keyFromKeyboard("-")).toBe("−")
    expect(keyFromKeyboard("*")).toBe("×")
    expect(keyFromKeyboard("x")).toBe("×")
    expect(keyFromKeyboard("/")).toBe("÷")
    expect(keyFromKeyboard("Enter")).toBe("=")
    expect(keyFromKeyboard("=")).toBe("=")
    expect(keyFromKeyboard(",")).toBe(".")
    expect(keyFromKeyboard("%")).toBe("%")
    expect(keyFromKeyboard("Escape")).toBe("AC")
    expect(keyFromKeyboard("Delete")).toBe("C")
    expect(keyFromKeyboard("Backspace")).toBe("⌫")
    expect(keyFromKeyboard("a")).toBeNull()
    expect(keyFromKeyboard("Tab")).toBeNull()
  })
})
