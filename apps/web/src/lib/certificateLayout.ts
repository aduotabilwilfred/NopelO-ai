/** Pure layout helpers for the certificate PDF and share image. */

/** The largest font size, from `start` down to `min`, at which `text` fits in `maxWidth`. `widthAt(size)` measures the text. */
export function fitFontSize(widthAt: (size: number) => number, maxWidth: number, start: number, min: number): number {
  let size = start;
  while (size > min && widthAt(size) > maxWidth) size -= 1;
  return size;
}

/** Splits text into lines no wider than `maxWidth` (words kept whole; a single over-long word stays on its own line). */
export function wrapLines(text: string, widthOf: (s: string) => number, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && widthOf(next) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** A download name that is safe everywhere: ASCII letters, digits and dashes. */
export function pdfFileName(trackTitle: string): string {
  const slug = trackTitle.normalize("NFKD").replace(/[^\x20-\x7e]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return `nopelo-certificate-${slug || "track"}.pdf`;
}

export type CertificateWording = { line: string; detail: string };

const PART_NAMES = [["explainer", "explainer"], ["derivation", "derivation"], ["by_hand", "by-hand practice"], ["shape", "shape puzzle"], ["code", "graded code exercise"], ["quiz", "quiz"]] as const;

/** What the certificate says was done. It only names the parts that every concept in the track has. */
export function certificateWording(kind: "track" | "capstone", conceptSteps: string[][], concepts: number): CertificateWording {
  if (kind === "capstone") {
    return { line: "completed the capstone project", detail: `${concepts} graded steps, each built on their own code from the step before, finished on NopelO.` };
  }
  const parts = PART_NAMES.filter(([id]) => conceptSteps.length > 0 && conceptSteps.every((s) => s.includes(id))).map(([, name]) => name);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : (parts[0] ?? "");
  return { line: "completed every concept in the track", detail: `${concepts} concepts${list ? `, each with its ${list}` : ""}, finished on NopelO.` };
}

export function certificateDate(d: Date): string {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
