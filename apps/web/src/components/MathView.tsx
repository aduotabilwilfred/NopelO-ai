import type { ReactNode } from "react";
import type { Node } from "@/lib/mathExpr";

/** Typeset maths from a parsed expression: stacked fractions, superscripts, roots, Greek letters. */
const SERIF = '"Times New Roman", "STIX Two Text", Georgia, serif';

function wrap(n: Node, key: string): ReactNode {
  return n.t === "bin" && (n.op === "+" || n.op === "-") ? <>(<Inner n={n} k={key} />)</> : <Inner n={n} k={key} />;
}

function Inner({ n, k }: { n: Node; k: string }): ReactNode {
  switch (n.t) {
    case "num": return <span>{n.v}</span>;
    case "var": return <i>{n.name === "pi" ? "π" : n.name}</i>;
    case "neg": return <span>−{wrap(n.a, k + "n")}</span>;
    case "call":
      if (n.fn === "sqrt") return <span style={{ whiteSpace: "nowrap" }}>√<span style={{ borderTop: "1.5px solid currentColor", padding: "0 2px" }}><Inner n={n.a} k={k + "s"} /></span></span>;
      if (n.fn === "sigma") return <span>σ({<Inner n={n.a} k={k + "g"} />})</span>;
      return <span>{n.fn}({<Inner n={n.a} k={k + "c"} />})</span>;
    case "bin":
      if (n.op === "/") {
        return (
          <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "middle", margin: "0 3px", lineHeight: 1.25 }}>
            <span style={{ padding: "0 4px", borderBottom: "1.5px solid currentColor" }}><Inner n={n.a} k={k + "a"} /></span>
            <span style={{ padding: "0 4px" }}><Inner n={n.b} k={k + "b"} /></span>
          </span>
        );
      }
      if (n.op === "^") {
        return (
          <span>
            {n.a.t === "bin" || n.a.t === "neg" ? <>(<Inner n={n.a} k={k + "p"} />)</> : <Inner n={n.a} k={k + "p"} />}
            <sup style={{ fontSize: "0.7em", lineHeight: 0 }}><Inner n={n.b} k={k + "q"} /></sup>
          </span>
        );
      }
      if (n.op === "*") {
        const showDot = n.b.t === "num" || n.b.t === "neg" || (n.b.t === "bin" && n.b.op === "/") || (n.a.t === "bin" && n.a.op === "/");
        return (
          <span>
            {n.a.t === "bin" && (n.a.op === "+" || n.a.op === "-") ? <>(<Inner n={n.a} k={k + "l"} />)</> : <Inner n={n.a} k={k + "l"} />}
            {showDot ? "·" : null}
            {(n.b.t === "bin" && (n.b.op === "+" || n.b.op === "-")) || n.b.t === "neg" ? <>(<Inner n={n.b} k={k + "r"} />)</> : <Inner n={n.b} k={k + "r"} />}
          </span>
        );
      }
      return <span><Inner n={n.a} k={k + "l"} /> {n.op === "-" ? "−" : "+"} <Inner n={n.b} k={k + "r"} /></span>;
  }
}

export function MathView({ node, label, size = 22 }: { node: Node; label?: string; size?: number }) {
  return (
    <span style={{ fontFamily: SERIF, fontSize: size, display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      {label ? <span>{label}</span> : null}
      {wrap(node, "m")}
    </span>
  );
}
