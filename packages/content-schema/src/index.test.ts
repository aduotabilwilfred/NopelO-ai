import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { conceptSchema } from "./index";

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
