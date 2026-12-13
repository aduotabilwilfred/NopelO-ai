export type DiffLine = { kind: "same" | "add" | "del"; text: string; oldNo: number | null; newNo: number | null };

/** Line diff by longest common subsequence. Fine for the few hundred lines a submission can have. */
export function diffLines(a: string, b: string): DiffLine[] {
  const x = a.split("\n");
  const y = b.split("\n");
  const n = x.length;
  const m = y.length;
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = x[i] === y[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (x[i] === y[j]) {
      out.push({ kind: "same", text: x[i], oldNo: i + 1, newNo: j + 1 });
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      out.push({ kind: "del", text: x[i], oldNo: i + 1, newNo: null });
      i++;
    } else {
      out.push({ kind: "add", text: y[j], oldNo: null, newNo: j + 1 });
      j++;
    }
  }
  while (i < n) out.push({ kind: "del", text: x[i], oldNo: ++i, newNo: null });
  while (j < m) out.push({ kind: "add", text: y[j], oldNo: null, newNo: ++j });
  return out;
}

/** Keeps changed lines and `context` unchanged lines around them; drops the rest. */
export function withContext(lines: DiffLine[], context = 2): DiffLine[] {
  const keep = new Array<boolean>(lines.length).fill(false);
  lines.forEach((l, k) => {
    if (l.kind === "same") return;
    for (let d = -context; d <= context; d++) if (lines[k + d]) keep[k + d] = true;
  });
  return lines.filter((_, k) => keep[k]);
}

export const diffStats = (lines: DiffLine[]) => ({ added: lines.filter((l) => l.kind === "add").length, removed: lines.filter((l) => l.kind === "del").length });
