/**
 * A small, safe maths expression language for derivation steps. Learners type plain text like `e^(-x)/(1+e^(-x))^2`;
 * we parse it, compare it with the expected line by sampling, and draw it as typeset maths. No eval, no libraries.
 */
export type Node =
  | { t: "num"; v: number }
  | { t: "var"; name: string }
  | { t: "neg"; a: Node }
  | { t: "bin"; op: "+" | "-" | "*" | "/" | "^"; a: Node; b: Node }
  | { t: "call"; fn: string; a: Node };

export class ParseError extends Error {}

const FUNCS = new Set(["exp", "ln", "log", "sqrt", "sin", "cos", "tan", "tanh", "abs", "sigma"]);
const CONSTS: Record<string, number> = { e: Math.E, pi: Math.PI };
const ALIAS: Record<string, string> = { σ: "sigma", π: "pi", "√": "sqrt" };
const MAX_LEN = 200;
const MAX_DEPTH = 40;

type Tok = { k: "num"; v: number } | { k: "id"; v: string } | { k: "op"; v: string };

function tokenise(src: string): Tok[] {
  const s = src.replace(/\s+/g, " ").trim();
  if (s.length === 0) throw new ParseError("Type an expression.");
  if (s.length > MAX_LEN) throw new ParseError("That is too long.");
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === " ") { i++; continue; }
    if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (!m) throw new ParseError(`Could not read “${c}”.`);
      out.push({ k: "num", v: Number(m[1]) });
      i += m[1].length;
      continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      const m = /^[a-zA-Z]+/.exec(s.slice(i))!;
      out.push({ k: "id", v: m[0].toLowerCase() === "e" ? "e" : m[0] });
      i += m[0].length;
      continue;
    }
    if (ALIAS[c]) { out.push({ k: "id", v: ALIAS[c] }); i++; continue; }
    if (c === "*" && s[i + 1] === "*") { out.push({ k: "op", v: "^" }); i += 2; continue; }
    if ("+-*/^(),".includes(c)) { out.push({ k: "op", v: c }); i++; continue; }
    if (c === "×" || c === "·") { out.push({ k: "op", v: "*" }); i++; continue; }
    if (c === "−" || c === "–") { out.push({ k: "op", v: "-" }); i++; continue; }
    if (c === "÷") { out.push({ k: "op", v: "/" }); i++; continue; }
    if (c === "²" || c === "³") { out.push({ k: "op", v: "^" }, { k: "num", v: c === "²" ? 2 : 3 }); i++; continue; }
    throw new ParseError(`Could not read “${c}”.`);
  }
  return out;
}

/** Parse an expression. `vars` lists the variable names allowed besides e and pi. Throws ParseError with a learner-friendly message. */
export function parseExpr(src: string, vars: readonly string[] = ["x"]): Node {
  const toks = tokenise(src);
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.k === "op" && (peek() as { v: string }).v === v;
  const startsPrimary = () => {
    const t = peek();
    return !!t && (t.k === "num" || t.k === "id" || (t.k === "op" && t.v === "("));
  };

  function expr(d: number): Node {
    if (d > MAX_DEPTH) throw new ParseError("That is nested too deeply.");
    let left = term(d);
    while (isOp("+") || isOp("-")) {
      const op = (toks[p++] as { v: "+" | "-" }).v;
      left = { t: "bin", op, a: left, b: term(d) };
    }
    return left;
  }
  function term(d: number): Node {
    let left = unary(d);
    for (;;) {
      if (isOp("*") || isOp("/")) {
        const op = (toks[p++] as { v: "*" | "/" }).v;
        left = { t: "bin", op, a: left, b: unary(d) };
      } else if (startsPrimary()) {
        left = { t: "bin", op: "*", a: left, b: unary(d) }; // implicit multiplication: 2x, x(1-x), (a)(b)
      } else break;
    }
    return left;
  }
  function unary(d: number): Node {
    if (isOp("-")) { p++; return { t: "neg", a: unary(d) }; }
    if (isOp("+")) { p++; return unary(d); }
    return power(d);
  }
  function power(d: number): Node {
    const base = primary(d);
    if (isOp("^")) {
      p++;
      return { t: "bin", op: "^", a: base, b: unary(d + 1) }; // right-associative; e^-x allowed
    }
    return base;
  }
  function primary(d: number): Node {
    const t = toks[p++];
    if (!t) throw new ParseError("The expression ends too early.");
    if (t.k === "num") return { t: "num", v: t.v };
    if (t.k === "op") {
      if (t.v === "(") {
        const inner = expr(d + 1);
        if (!isOp(")")) throw new ParseError("A bracket is not closed.");
        p++;
        return inner;
      }
      throw new ParseError(t.v === ")" ? "There is a closing bracket with no opening one." : `Did not expect “${t.v}” here.`);
    }
    const name = t.v;
    const lower = name.toLowerCase();
    if (FUNCS.has(lower)) {
      if (!isOp("(")) throw new ParseError(`Put brackets after ${lower}, like ${lower}(x).`);
      p++;
      const arg = expr(d + 1);
      if (!isOp(")")) throw new ParseError("A bracket is not closed.");
      p++;
      return { t: "call", fn: lower, a: arg };
    }
    if (lower === "e" || lower === "pi") return { t: "var", name: lower };
    if (vars.includes(name)) return { t: "var", name };
    // A run of letters like "xy" or "2xy" is read as a product of single-letter variables when each is allowed.
    if (name.length > 1 && [...name].every((ch) => vars.includes(ch) || ch === "e")) {
      return [...name].map((ch): Node => ({ t: "var", name: ch })).reduce((a, b): Node => ({ t: "bin", op: "*", a, b }));
    }
    throw new ParseError(`Unknown symbol “${name}”.`);
  }

  const tree = expr(0);
  if (p < toks.length) {
    const t = toks[p];
    throw new ParseError(t.k === "op" && t.v === ")" ? "There is a closing bracket with no opening one." : "Could not read the end of that expression.");
  }
  return tree;
}

export function evaluate(n: Node, env: Record<string, number>): number {
  switch (n.t) {
    case "num": return n.v;
    case "var": return n.name in CONSTS ? CONSTS[n.name] : env[n.name];
    case "neg": return -evaluate(n.a, env);
    case "bin": {
      const a = evaluate(n.a, env);
      const b = evaluate(n.b, env);
      switch (n.op) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": return a / b;
        case "^": return Math.pow(a, b);
      }
    }
    // falls through
    case "call": {
      const a = evaluate(n.a, env);
      switch (n.fn) {
        case "exp": return Math.exp(a);
        case "ln": case "log": return Math.log(a);
        case "sqrt": return Math.sqrt(a);
        case "sin": return Math.sin(a);
        case "cos": return Math.cos(a);
        case "tan": return Math.tan(a);
        case "tanh": return Math.tanh(a);
        case "abs": return Math.abs(a);
        case "sigma": return 1 / (1 + Math.exp(-a));
        default: return NaN;
      }
    }
  }
}

export type Equivalence = { status: "equivalent" } | { status: "different"; at: Record<string, number> } | { status: "unreadable"; reason: string };

/** A fixed set of sample points so the same answer always gets the same verdict. */
function samples(vars: readonly string[]): Record<string, number>[] {
  const base = [0.5, -0.7, 1.3, 2.1, -1.6, 0.9, 3.2, -2.4, 0.2, 1.7, -0.3, 2.8, 0.65, -1.1];
  return base.map((v, i) => Object.fromEntries(vars.map((name, j) => [name, base[(i + j * 5) % base.length] * (j % 2 ? 0.8 : 1) + j * 0.15])));
}

/** Does `given` (what the learner typed) equal `expected` for every x we try? Never says wrong for something it could not read. */
export function equivalent(given: string, expected: string, vars: readonly string[] = ["x"]): Equivalence {
  let a: Node;
  try {
    a = parseExpr(given, vars);
  } catch (e) {
    return { status: "unreadable", reason: e instanceof ParseError ? e.message : "Could not read that." };
  }
  const b = parseExpr(expected, vars);
  let valid = 0;
  for (const env of samples(vars)) {
    const x = evaluate(a, env);
    const y = evaluate(b, env);
    if (!Number.isFinite(y)) continue; // the expected line is undefined here: skip the point
    if (!Number.isFinite(x)) continue; // undefined for the learner's form here (e.g. a root of a negative): judged where both exist
    if (Math.abs(x - y) > 1e-7 * Math.max(1, Math.abs(x), Math.abs(y))) return { status: "different", at: env };
    valid++;
  }
  if (valid < 5) return { status: "unreadable", reason: "That expression is undefined at the points we check." };
  return { status: "equivalent" };
}
