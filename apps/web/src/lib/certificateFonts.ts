import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

let cache: { regular: Buffer; bold: Buffer } | null = null;

/** Inter, shipped in the repo, so any name prints correctly in the PDF and the share image. */
export async function certificateFonts(): Promise<{ regular: Buffer; bold: Buffer }> {
  if (!cache) {
    const dir = path.join(process.cwd(), "assets", "fonts");
    cache = { regular: await readFile(path.join(dir, "Inter-Regular.ttf")), bold: await readFile(path.join(dir, "Inter-Bold.ttf")) };
  }
  return cache;
}
