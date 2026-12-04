/**
 * The phone Calculator's logic (docs/phone.md → Apps), as one pure function: `press(state, key)`.
 *
 * Behaves like a classic pocket calculator:
 * - operations chain left to right: 2 + 3 × 4 = 20;
 * - pressing an operator twice in a row just switches it;
 * - `=` with no second number reuses the first (5 + = → 10), and `=` again repeats the last step;
 * - `%` divides the number on screen by 100;
 * - results are rounded to 10 significant digits, so 0.1 + 0.2 shows 0.3;
 * - dividing by zero shows "Error" until a digit or C/AC starts again;
 * - C clears the number being typed (the pending operation stays); AC clears everything.
 */

export type Operator = "+" | "−" | "×" | "÷"
export type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"
export type Key = Digit | "." | Operator | "=" | "%" | "±" | "C" | "AC" | "⌫"

export interface CalcState {
  /** What the screen shows. */
  display: string
  /** The left-hand number of the pending operation. */
  acc: number | null
  op: Operator | null
  /** True while a number is being typed (the next digit appends to it). */
  entering: boolean
  /** The last `=` step, so pressing `=` again repeats it. */
  repeat: { op: Operator; operand: number } | null
  error: boolean
}

export const ERROR = "Error"
/** Digits a typed number can hold (a sign and a point don't count). */
export const MAX_DIGITS = 12

export const initialState: CalcState = {
  display: "0",
  acc: null,
  op: null,
  entering: false,
  repeat: null,
  error: false,
}

const OPERATORS: readonly Key[] = ["+", "−", "×", "÷"]
const isOperator = (key: Key): key is Operator => OPERATORS.includes(key)
const isDigit = (key: Key): key is Digit => /^[0-9]$/.test(key)

/** A number as the screen shows it: at most 10 significant digits, no float noise, no "-0". */
export function formatNumber(n: number): string {
  const rounded = Number(n.toPrecision(10))
  if (rounded === 0) return "0"
  const abs = Math.abs(rounded)
  if (abs >= 1e10 || abs < 1e-6) return rounded.toExponential().replace("e+", "e")
  return String(rounded)
}

function compute(a: number, op: Operator, b: number): number | null {
  switch (op) {
    case "+":
      return a + b
    case "−":
      return a - b
    case "×":
      return a * b
    case "÷":
      return b === 0 ? null : a / b
  }
}

const value = (display: string) => Number.parseFloat(display) || 0
const errorState: CalcState = { ...initialState, display: ERROR, error: true }

/** The result of a step, or the error state if it can't be computed. */
function settle(result: number | null, rest: Partial<CalcState>): CalcState {
  if (result === null || !Number.isFinite(result)) return errorState
  return { ...initialState, ...rest, display: formatNumber(result) }
}

/** The calculator after pressing `key`. Never throws; unknown situations leave the state as is. */
export function press(state: CalcState, key: Key): CalcState {
  if (key === "AC") return initialState
  if (state.error) {
    if (key === "C") return initialState
    if (isDigit(key) || key === ".") return press(initialState, key)
    return state
  }

  if (isDigit(key)) {
    if (!state.entering) return { ...state, display: key, entering: true, repeat: state.op ? state.repeat : null }
    if (state.display === "0") return { ...state, display: key }
    if (state.display === "-0") return { ...state, display: `-${key}` }
    if (state.display.replace(/[^0-9]/g, "").length >= MAX_DIGITS) return state
    return { ...state, display: state.display + key }
  }

  if (key === ".") {
    if (!state.entering) return { ...state, display: "0.", entering: true, repeat: state.op ? state.repeat : null }
    if (state.display.includes(".")) return state
    return { ...state, display: `${state.display}.` }
  }

  if (isOperator(key)) {
    // A second number was typed: work out the pending step, then chain the new operator onto it.
    if (state.op && state.entering) {
      return withAcc(settle(compute(state.acc ?? 0, state.op, value(state.display)), { op: key }))
    }
    if (state.op) return { ...state, op: key }
    return { ...state, acc: value(state.display), op: key, entering: false, repeat: null }
  }

  if (key === "=") {
    if (state.op) {
      const operand = value(state.display)
      return settle(compute(state.acc ?? 0, state.op, operand), { repeat: { op: state.op, operand } })
    }
    if (state.repeat) {
      const { op, operand } = state.repeat
      return settle(compute(value(state.display), op, operand), { repeat: state.repeat })
    }
    return { ...state, entering: false }
  }

  if (key === "%") return { ...state, display: formatNumber(value(state.display) / 100), entering: false }

  if (key === "±") {
    const display = state.display.startsWith("-") ? state.display.slice(1) : `-${state.display}`
    return { ...state, display: display === "-0" && !state.entering ? "0" : display }
  }

  if (key === "C") return { ...state, display: "0", entering: false }

  if (key === "⌫") {
    if (!state.entering) return state
    const display = state.display.slice(0, -1)
    return { ...state, display: display === "" || display === "-" ? "0" : display }
  }

  return state
}

/** After a chained step, the result becomes the left-hand number of the next operation. */
function withAcc(state: CalcState): CalcState {
  return state.error ? state : { ...state, acc: value(state.display) }
}

/** The clear key's label: C while there's a typed number to clear, otherwise AC. */
export function clearLabel(state: CalcState): "C" | "AC" {
  return state.entering && state.display !== "0" ? "C" : "AC"
}

/** The calculator key for a keyboard key, or null. */
export function keyFromKeyboard(key: string): Key | null {
  if (/^[0-9]$/.test(key)) return key as Digit
  switch (key) {
    case ".":
    case ",":
      return "."
    case "+":
      return "+"
    case "-":
      return "−"
    case "*":
    case "x":
    case "X":
      return "×"
    case "/":
      return "÷"
    case "=":
    case "Enter":
      return "="
    case "%":
      return "%"
    case "Escape":
      return "AC"
    case "Delete":
      return "C"
    case "Backspace":
      return "⌫"
    default:
      return null
  }
}
