import { describe, expect, it } from "vitest";
import { equivalent, evaluate, parseExpr } from "./mathExpr";

const val = (s: string, x = 0.5) => evaluate(parseExpr(s), { x });

describe("parseExpr", () => {
  it("handles precedence, powers and unary minus", () => {
    expect(val("2+3*x", 2)).toBe(8);
    expect(val("-x^2", 3)).toBe(-9);
    expect(val("2^3^2")).toBe(512);
    expect(val("e^-x", 0)).toBe(1);
    expect(val("x**2", 3)).toBe(9);
  });
  it("reads implicit multiplication", () => {
    expect(val("2x", 4)).toBe(8);
    expect(val("x(1-x)", 3)).toBe(-6);
    expect(val("(x+1)(x-1)", 3)).toBe(8);
  });
  it("evaluates functions and constants", () => {
    expect(val("exp(0)")).toBe(1);
    expect(val("sigma(0)")).toBeCloseTo(0.5);
    expect(val("σ(0)")).toBeCloseTo(0.5);
    expect(val("sqrt(x)", 9)).toBe(3);
    expect(val("pi")).toBeCloseTo(Math.PI);
  });
  it("gives friendly errors", () => {
    expect(() => parseExpr("(1+x")).toThrow(/not closed/);
    expect(() => parseExpr("1+x)")).toThrow(/closing bracket/);
    expect(() => parseExpr("foo(x)")).toThrow(/Unknown symbol/);
    expect(() => parseExpr("sin x")).toThrow(/brackets/);
    expect(() => parseExpr("")).toThrow();
    expect(() => parseExpr("1 + $")).toThrow(/Could not read/);
    expect(() => parseExpr("(".repeat(100) + "x" + ")".repeat(100))).toThrow(/deeply|too long/);
  });
});

describe("equivalent", () => {
  const sig = "e^(-x)/(1+e^(-x))^2";
  it("accepts any equal form", () => {
    expect(equivalent("e^(-x)/(1+e^(-x))^2", sig).status).toBe("equivalent");
    expect(equivalent("sigma(x)*(1-sigma(x))", sig).status).toBe("equivalent");
    expect(equivalent("1/(1+e^(-x)) * e^(-x)/(1+e^(-x))", sig).status).toBe("equivalent");
  });
  it("rejects different expressions", () => {
    const r = equivalent("e^(-x)/(1+e^(-x))", sig);
    expect(r.status).toBe("different");
  });
  it("never calls unreadable input wrong", () => {
    expect(equivalent("e^(-x)/(1+e^(-x)^2", sig)).toMatchObject({ status: "unreadable" });
    expect(equivalent("y+1", "x+1")).toMatchObject({ status: "unreadable" });
  });
  it("copes with expected lines that are undefined for some x", () => {
    expect(equivalent("ln(x)*2", "ln(x^2)").status).toBe("equivalent"); // equal wherever ln(x) is defined
    expect(equivalent("sqrt(x)^2", "x").status).toBe("equivalent");
  });
});
