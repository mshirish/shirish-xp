/**
 * The phone Calculator's logic (docs/phone.md → Apps), as one pure function: `press(state, key)`.
 *
 * Behaves like a phone calculator:
 * - standard order of operations: × and ÷ before + and −, so 2 + 3 × 4 = 14;
 * - pressing an operator twice in a row just switches it;
 * - `=` with no second number reuses the one on screen (5 + = → 10), and `=` again repeats
 *   the last step (2 + 3 × 4 = = → 56);
 * - `%` after + or − is a percentage of the first number (200 + 10 % = 220); after × or ÷,
 *   or on its own, it divides by 100 (50 × 10 % = 5);
 * - results are rounded to 10 significant digits, so 0.1 + 0.2 shows 0.3;
 * - dividing by zero shows "Error" until a digit or C/AC starts again;
 * - C clears the number being typed (pending operations stay); AC clears everything.
 */

export type Operator = "+" | "−" | "×" | "÷"
export type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"
export type Key = Digit | "." | Operator | "=" | "%" | "±" | "C" | "AC" | "⌫"

/** A number waiting for the operator's right-hand side. */
interface Pending {
  value: number
  op: Operator
}

export interface CalcState {
  /** What the screen shows. */
  display: string
  /**
   * Operations waiting for their second number, lowest priority first. At most two: a + or −
   * waiting underneath a × or ÷ (2 + 3 × …).
   */
  pending: readonly Pending[]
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
  pending: [],
  entering: false,
  repeat: null,
  error: false,
}

const OPERATORS: readonly Key[] = ["+", "−", "×", "÷"]
const isOperator = (key: Key): key is Operator => OPERATORS.includes(key)
const isDigit = (key: Key): key is Digit => /^[0-9]$/.test(key)
const priority = (op: Operator) => (op === "×" || op === "÷" ? 2 : 1)

/** A number as the screen shows it: at most 10 significant digits, no float noise, no "-0". */
export function formatNumber(n: number): string {
  const rounded = Number(n.toPrecision(10))
  if (rounded === 0) return "0"
  const abs = Math.abs(rounded)
  if (abs >= 1e10 || abs < 1e-6) return rounded.toExponential().replace("e+", "e")
  return String(rounded)
}

function compute(a: number, op: Operator, b: number): number | null {
  const result = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : b === 0 ? null : a / b
  return result === null || !Number.isFinite(result) ? null : result
}

const value = (display: string) => Number.parseFloat(display) || 0
const errorState: CalcState = { ...initialState, display: ERROR, error: true }

/**
 * Works out pending operations onto `n`, from the top, while they have at least `min` priority.
 * Returns what's left pending and the result, or null on an error (÷ 0).
 */
function reduce(pending: readonly Pending[], n: number, min: number): { pending: Pending[]; n: number } | null {
  const rest = [...pending]
  let result = n
  while (rest.length && priority(rest.at(-1)!.op) >= min) {
    const top = rest.pop()!
    const next = compute(top.value, top.op, result)
    if (next === null) return null
    result = next
  }
  return { pending: rest, n: result }
}

/** The operator waiting for its second number (the one to highlight), if any. */
export function pendingOperator(state: CalcState): Operator | null {
  return state.pending.at(-1)?.op ?? null
}

/** The calculator after pressing `key`. Never throws; unknown situations leave the state as is. */
export function press(state: CalcState, key: Key): CalcState {
  if (key === "AC") return initialState
  if (state.error) {
    if (key === "C") return initialState
    if (isDigit(key) || key === ".") return press(initialState, key)
    return state
  }

  if (isDigit(key) || key === ".") {
    if (!state.entering) {
      const display = key === "." ? "0." : key
      // A digit right after a result starts over; `=` won't repeat the old step any more.
      return { ...state, display, entering: true, repeat: state.pending.length ? state.repeat : null }
    }
    if (key === ".") return state.display.includes(".") ? state : { ...state, display: `${state.display}.` }
    if (state.display === "0") return { ...state, display: key }
    if (state.display === "-0") return { ...state, display: `-${key}` }
    if (state.display.replace(/[^0-9]/g, "").length >= MAX_DIGITS) return state
    return { ...state, display: state.display + key }
  }

  if (isOperator(key)) {
    let pending = state.pending
    let n = value(state.display)
    // Two operators in a row: take the last one back and use this one instead.
    if (!state.entering && pending.length) {
      n = pending.at(-1)!.value
      pending = pending.slice(0, -1)
    }
    // Work out anything that goes first (same or higher priority), then wait for the next number.
    const done = reduce(pending, n, priority(key))
    if (!done) return errorState
    return {
      ...state,
      display: formatNumber(done.n),
      pending: [...done.pending, { value: done.n, op: key }],
      entering: false,
      repeat: null,
    }
  }

  if (key === "=") {
    const operand = value(state.display)
    const top = state.pending.at(-1)
    if (top) {
      const done = reduce(state.pending, operand, 0)
      if (!done) return errorState
      return { ...initialState, display: formatNumber(done.n), repeat: { op: top.op, operand } }
    }
    if (state.repeat) {
      const result = compute(operand, state.repeat.op, state.repeat.operand)
      if (result === null) return errorState
      return { ...initialState, display: formatNumber(result), repeat: state.repeat }
    }
    return { ...state, entering: false }
  }

  if (key === "%") {
    const n = value(state.display)
    const top = state.pending.at(-1)
    // After + or −, a percentage of the first number; otherwise hundredths.
    const percent = top && priority(top.op) === 1 ? (top.value * n) / 100 : n / 100
    return { ...state, display: formatNumber(percent), entering: false }
  }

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
