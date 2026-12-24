import { describe, expect, it } from "vitest";
import { certificateDate, certificateWording, fitFontSize, pdfFileName, wrapLines } from "./certificateLayout";

describe("fitFontSize", () => {
  const width = (size: number) => size * 10;
  it("keeps the start size when it fits", () => expect(fitFontSize(width, 500, 40, 12)).toBe(40));
  it("shrinks until it fits", () => expect(fitFontSize(width, 300, 40, 12)).toBe(30));
  it("never goes below the minimum", () => expect(fitFontSize(width, 10, 40, 12)).toBe(12));
});

describe("wrapLines", () => {
  const w = (s: string) => s.length;
  it("breaks between words", () => expect(wrapLines("Probability and statistics for machine learning", w, 20)).toEqual(["Probability and", "statistics for", "machine learning"]));
  it("keeps one short line whole", () => expect(wrapLines("Calculus for ML", w, 40)).toEqual(["Calculus for ML"]));
  it("leaves an over-long word alone", () => expect(wrapLines("Supercalifragilistic day", w, 10)).toEqual(["Supercalifragilistic", "day"]));
  it("returns nothing for blank text", () => expect(wrapLines("   ", w, 10)).toEqual([]));
});

describe("pdfFileName", () => {
  it("makes an ASCII slug", () => expect(pdfFileName("Transformers and LLMs")).toBe("nopelo-certificate-transformers-and-llms.pdf"));
  it("drops accents and symbols and falls back when nothing is left", () => {
    expect(pdfFileName("Café / Ọ")).toBe("nopelo-certificate-cafe-o.pdf");
    expect(pdfFileName("日本語")).toBe("nopelo-certificate-track.pdf");
  });
});

describe("certificateDate", () => {
  it("is the UTC day, in words", () => expect(certificateDate(new Date("2026-03-01T23:30:00Z"))).toBe("1 March 2026"));
});

describe("certificateWording", () => {
  it("names only the parts every concept has", () => {
    expect(certificateWording("track", [["explainer", "by_hand", "code", "quiz"], ["explainer", "code", "quiz"]], 2).detail).toBe("2 concepts, each with its explainer, graded code exercise and quiz, finished on NopelO.");
    expect(certificateWording("track", [["explainer", "by_hand", "code", "quiz"]], 24).detail).toContain("by-hand practice");
  });
  it("still reads well when the track is gone", () => expect(certificateWording("track", [], 5).detail).toBe("5 concepts, finished on NopelO."));
  it("calls a capstone a project", () => expect(certificateWording("capstone", [["code"]], 12).line).toBe("completed the capstone project"));
});
