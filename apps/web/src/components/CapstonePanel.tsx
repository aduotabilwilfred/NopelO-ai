import Link from "next/link";
import { DownloadCode } from "./DownloadCode";

type Props = {
  done: number;
  total: number;
  /** The first step without a pass, or null when all are passed. */
  next: { href: string; title: string } | null;
  /** The learner's latest accepted file, ready to download, or null before step 1 is passed. */
  file: string | null;
  signedIn: boolean;
};

/** Top of a capstone's page: how far the build is, where to continue, and the code so far. */
export function CapstonePanel({ done, total, next, file, signedIn }: Props) {
  return (
    <section className="card" aria-label="Your build" data-testid="capstone-panel" style={{ marginTop: 22, padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
      <h2 style={{ margin: 0, fontSize: 18 }}>
        {next === null ? "Your GPT is finished" : signedIn ? `${done} of ${total} steps built` : "One file, built step by step"}
      </h2>
      <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "23px" }}>
        {next === null
          ? "Every part was written by you. Download it and train it on any text file: python my_gpt.py your_text.txt"
          : "Steps open in order. Each one starts with the code you got accepted in the step before, so you finish with one working file of your own."}
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {next && <Link href={next.href} className="btn btn-primary btn-sm">{done === 0 ? "Start" : "Continue"}: {next.title}</Link>}
        {file && <DownloadCode code={file} fileName="my_gpt.py" label={next === null ? "Download my_gpt.py" : "Download the code so far"} />}
        {next === null && <Link href="/certificates" className="btn btn-secondary btn-sm">Certificates</Link>}
      </div>
    </section>
  );
}
