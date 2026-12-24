import { describe, expect, it } from "vitest";
import { capstoneGate, carryForward, downloadableFile, functionsIn } from "./capstoneMath";

const stub = 'def b(x):\n    """Second."""\n    # your code here\n\n\ndef c(x):\n    """Third."""\n    # your code here\n';

describe("functionsIn", () => {
  it("finds top-level functions only", () => {
    expect(functionsIn("import numpy as np\n\n\ndef a(x):\n    def inner():\n        pass\n    return x\n\n\ndef b():\n    pass\n").map((f) => f.name)).toEqual(["a", "b"]);
  });
});

describe("carryForward", () => {
  const mine = "import numpy as np\n\n\ndef a(x):\n    return x  # mine\n";
  it("keeps the learner's code first, then a heading and the new stubs", () => {
    const out = carryForward(mine, stub, "Step 2: More");
    expect(out.startsWith(mine.trimEnd())).toBe(true);
    expect(out).toContain("# ---- Step 2: More ----\ndef b(x):");
    expect(functionsIn(out).map((f) => f.name)).toEqual(["a", "b", "c"]);
  });
  it("never adds a stub over a function that is already written", () => {
    const out = carryForward(`${mine}\n\ndef b(x):\n    return 2\n`, stub, "Step 2");
    expect(out.match(/^def b\(/gm)).toHaveLength(1);
    expect(out).toContain("return 2");
    expect(out).toContain("def c(x)");
  });
  it("adds nothing when everything is there", () => {
    const all = `${mine}\ndef b(x):\n    return 2\n\ndef c(x):\n    return 3\n`;
    expect(carryForward(all, stub, "Step 2")).toBe(all);
  });
  it("copes with Windows line endings", () => {
    expect(carryForward("def b(x):\r\n    return 2\r\n\r\ndef c(x):\r\n    return 3\r\n", stub, "Step 2")).not.toContain("your code here");
  });
});

describe("capstoneGate", () => {
  const steps = [{ id: "one", title: "One" }, { id: "two", title: "Two" }, { id: "three", title: "Three" }];
  it("opens the first step to everyone", () => expect(capstoneGate(steps, new Set(), "one")).toEqual({ index: 0, needs: null }));
  it("opens a step once the ones before are passed", () => expect(capstoneGate(steps, new Set(["one", "two"]), "three")?.needs).toBeNull());
  it("names the earliest step still missing", () => expect(capstoneGate(steps, new Set(["two"]), "three")?.needs?.id).toBe("one"));
  it("is null for an unknown step", () => expect(capstoneGate(steps, new Set(), "nope")).toBeNull());
});

describe("downloadableFile", () => {
  it("adds the run block only when finished, and only once", () => {
    expect(downloadableFile("x = 1", false)).toBe("x = 1\n");
    const done = downloadableFile("x = 1", true);
    expect(done).toContain('if __name__ == "__main__":');
    expect(downloadableFile(done, true).match(/__main__/g)).toHaveLength(1);
  });
});
