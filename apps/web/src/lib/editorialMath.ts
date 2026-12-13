export type EditorialBlock = { kind: "h" | "p" | "code"; text: string };

/** Tiny Markdown subset for editorials: "## heading", paragraphs separated by blank lines, and ``` fenced code. */
export function parseEditorial(md: string): EditorialBlock[] {
  const out: EditorialBlock[] = [];
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  let para: string[] = [];
  let code: string[] | null = null;
  const flush = () => {
    if (para.length) out.push({ kind: "p", text: para.join(" ").trim() });
    para = [];
  };
  for (const line of lines) {
    if (line.startsWith("```")) {
      if (code) {
        out.push({ kind: "code", text: code.join("\n") });
        code = null;
      } else {
        flush();
        code = [];
      }
      continue;
    }
    if (code) {
      code.push(line);
      continue;
    }
    if (line.startsWith("## ")) {
      flush();
      out.push({ kind: "h", text: line.slice(3).trim() });
    } else if (line.trim() === "") flush();
    else para.push(line.trim());
  }
  flush();
  if (code) out.push({ kind: "code", text: code.join("\n") });
  return out.filter((b) => b.text.length > 0);
}
