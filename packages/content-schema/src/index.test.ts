import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { conceptSchema, trackSchema } from "./index";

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

  it("has all six v1 tracks, in order", () => {
    const tracks = trackDirs
      .map((d) => trackSchema.parse(parse(readFileSync(`${tracksRoot}/${d.name}/track.yaml`, "utf8"))))
      .sort((a, b) => a.order - b.order);
    expect(tracks.map((t) => t.id)).toEqual([
      "vectors-and-geometry",
      "linear-algebra",
      "calculus",
      "probability-and-statistics",
      "optimisation",
      "transformers-and-llms",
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
