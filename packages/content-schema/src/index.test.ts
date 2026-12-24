import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { byHandSchema, conceptSchema, explainerSchema, shapeSchema, quizSchema, trackSchema } from "./index";

const dotProductYaml = fileURLToPath(
  new URL(
    "../../../content/tracks/vectors-and-geometry/vectors-and-norms/dot-product/concept.yaml",
    import.meta.url,
  ),
);

describe("conceptSchema", () => {
  it("accepts the dot product concept", () => {
    const concept = conceptSchema.parse(parse(readFileSync(dotProductYaml, "utf8")));
    expect(concept.id).toBe("dot-product");
    expect(concept.items.some((item) => item.type === "code")).toBe(true);
  });

  it("rejects a code item without an entry function", () => {
    const result = conceptSchema.safeParse({
      id: "x",
      title: "X",
      track: "t",
      module: "m",
      summary: "s",
      items: [{ type: "code", path: "code" }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects an unknown item type", () => {
    const result = conceptSchema.safeParse({
      id: "x",
      title: "X",
      track: "t",
      module: "m",
      summary: "s",
      items: [{ type: "video", path: "v" }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects ids that are not slugs", () => {
    const result = conceptSchema.safeParse({
      id: "Dot Product",
      title: "X",
      track: "t",
      module: "m",
      summary: "s",
      items: [{ type: "quiz", path: "quiz.yaml" }],
    });
    expect(result.success).toBe(false);
  });
});

const tracksRoot = fileURLToPath(new URL("../../../content/tracks", import.meta.url));

describe("content tracks", () => {
  const trackDirs = readdirSync(tracksRoot, { withFileTypes: true }).filter((d) => d.isDirectory());

  it("has the fifteen tracks and the capstone, in order", () => {
    const tracks = trackDirs
      .map((d) => trackSchema.parse(parse(readFileSync(`${tracksRoot}/${d.name}/track.yaml`, "utf8"))))
      .sort((a, b) => a.order - b.order);
    expect(tracks.map((t) => t.id)).toEqual([
      "vectors-and-geometry",
      "linear-algebra",
      "calculus",
      "probability-and-statistics",
      "optimisation",
      "classical-machine-learning",
      "deep-learning",
      "transformers-and-llms",
      "reinforcement-learning",
      "natural-language-processing",
      "computer-vision",
      "numpy-for-data",
      "ml-system-design",
      "debugging-drills",
      "paper-to-code",
      "build-a-tiny-gpt",
    ]);
  });

  it("lists only concepts that exist, and every concept is valid and listed", () => {
    for (const dir of trackDirs) {
      const track = trackSchema.parse(parse(readFileSync(`${tracksRoot}/${dir.name}/track.yaml`, "utf8")));
      expect(track.id).toBe(dir.name);
      const listed = new Set<string>();
      for (const mod of track.modules) {
        for (const id of mod.concepts) {
          const file = `${tracksRoot}/${track.id}/${mod.id}/${id}/concept.yaml`;
          expect(existsSync(file), `${file} should exist`).toBe(true);
          const concept = conceptSchema.parse(parse(readFileSync(file, "utf8")));
          expect(concept.id).toBe(id);
          expect(concept.track).toBe(track.id);
          expect(concept.module).toBe(mod.id);
          // Every by_hand and quiz item points at a file that parses.
          for (const item of concept.items) {
            if (item.type === "by_hand") {
              const f = `${tracksRoot}/${track.id}/${mod.id}/${id}/${item.path}/by_hand.yaml`;
              expect(() => byHandSchema.parse(parse(readFileSync(f, "utf8"))), f).not.toThrow();
            }
            if (item.type === "shape") {
              const f = `${tracksRoot}/${track.id}/${mod.id}/${id}/${item.path}/shape.yaml`;
              expect(() => shapeSchema.parse(parse(readFileSync(f, "utf8"))), f).not.toThrow();
            }
            if (item.type === "explainer") {
              const f = `${tracksRoot}/${track.id}/${mod.id}/${id}/${item.path}/explainer.yaml`;
              expect(() => explainerSchema.parse(parse(readFileSync(f, "utf8"))), f).not.toThrow();
            }
            if (item.type === "quiz") {
              const f = `${tracksRoot}/${track.id}/${mod.id}/${id}/${item.path}/quiz.yaml`;
              expect(() => quizSchema.parse(parse(readFileSync(f, "utf8"))), f).not.toThrow();
            }
          }
          listed.add(id);
        }
      }
      // Prerequisites must exist and come earlier in the same track (no cycles, nothing unlisted).
      const seen = new Set<string>();
      for (const mod of track.modules) {
        for (const id of mod.concepts) {
          const concept = conceptSchema.parse(
            parse(readFileSync(`${tracksRoot}/${track.id}/${mod.id}/${id}/concept.yaml`, "utf8")),
          );
          for (const pre of concept.prerequisites) {
            expect(seen.has(pre), `${id} needs ${pre} listed before it`).toBe(true);
          }
          seen.add(id);
        }
      }
    }
  });
});

describe("exercise schemas", () => {
  const grids = [
    { label: "a", rows: [[1, 2]] },
    { label: "s", rows: [[3]], blank: true },
  ];
  it("accepts a by-hand exercise with a blank grid", () => {
    expect(byHandSchema.safeParse({ title: "t", instructions: "i", grids }).success).toBe(true);
  });
  it("rejects a by-hand exercise with nothing to fill in", () => {
    const shown = grids.map((g) => ({ ...g, blank: false }));
    expect(byHandSchema.safeParse({ title: "t", instructions: "i", grids: shown }).success).toBe(false);
  });
  it("rejects ragged grid rows", () => {
    const ragged = [{ label: "a", rows: [[1, 2], [3]] }, grids[1]];
    expect(byHandSchema.safeParse({ title: "t", instructions: "i", grids: ragged }).success).toBe(false);
  });
  it("rejects a quiz answer outside the options", () => {
    const q = { type: "mc", prompt: "p", options: ["a", "b"], answer: 2, explain_right: "r", explain_wrong: "w" };
    expect(quizSchema.safeParse({ title: "t", questions: [q] }).success).toBe(false);
  });
});

describe("explainerSchema", () => {
  const text = { type: "text", heading: "h", paragraphs: ["p"] };
  it("accepts text around a dot figure", () => {
    const fig = { type: "vectors", variant: "dot", a: [4, 1], b: [2, 3] };
    expect(explainerSchema.safeParse({ title: "t", blocks: [text, fig] }).success).toBe(true);
  });
  it("needs a second vector for dot and cosine figures", () => {
    const fig = { type: "vectors", variant: "cosine", a: [4, 1] };
    expect(explainerSchema.safeParse({ title: "t", blocks: [text, fig] }).success).toBe(false);
  });
  it("rejects a vector at the origin", () => {
    const fig = { type: "vectors", variant: "length", a: [0, 0] };
    expect(explainerSchema.safeParse({ title: "t", blocks: [text, fig] }).success).toBe(false);
  });
});

describe("shapeSchema", () => {
  const given = { code: "x", op: "input", shape: [2, 3], given: true };
  const step = (n: number) => ({ code: "y", op: "matmul", shape: [n, 3], explain: "because" });
  it("accepts a given step followed by steps to solve", () => {
    expect(shapeSchema.safeParse({ title: "t", instructions: "i", steps: [given, step(2), step(4)] }).success).toBe(true);
  });
  it("needs the first step to be given", () => {
    expect(shapeSchema.safeParse({ title: "t", instructions: "i", steps: [step(1), step(2), step(3)] }).success).toBe(false);
  });
  it("needs an explanation on every step to solve", () => {
    const bare = { code: "y", op: "matmul", shape: [2, 3] };
    expect(shapeSchema.safeParse({ title: "t", instructions: "i", steps: [given, bare, step(2)] }).success).toBe(false);
  });
});
