import "server-only";
import { PDFDocument, rgb, type PDFFont } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { certificateFonts } from "./certificateFonts";
import { certificateDate, fitFontSize, wrapLines } from "./certificateLayout";

export type CertificateData = { name: string; trackTitle: string; concepts: number; issuedAt: Date; verifyUrl: string | null };

/** One A4 landscape page with the same wording as the on-screen certificate. */
export async function makeCertificatePdf(c: CertificateData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const f = await certificateFonts();
  const regular = await doc.embedFont(f.regular, { subset: true });
  const bold = await doc.embedFont(f.bold, { subset: true });
  doc.setTitle(`${c.name}: ${c.trackTitle} | NopelO`);
  doc.setAuthor("NopelO");
  doc.setSubject("Certificate of completion");
  const W = 841.89;
  const H = 595.28;
  const page = doc.addPage([W, H]);
  const ink = rgb(0.1, 0.1, 0.18);
  const muted = rgb(0.4, 0.4, 0.5);
  const accent = rgb(0.55, 0.42, 0.95);

  page.drawRectangle({ x: 28, y: 28, width: W - 56, height: H - 56, borderColor: ink, borderWidth: 2.5 });
  page.drawRectangle({ x: 36, y: 36, width: W - 72, height: H - 72, borderColor: accent, borderWidth: 1 });

  const center = (text: string, y: number, font: PDFFont, size: number, color = ink, spacing = 0) => {
    const w = font.widthOfTextAtSize(text, size) + spacing * Math.max(0, text.length - 1);
    page.drawText(text, { x: (W - w) / 2, y, size, font, color, ...(spacing ? { characterSpacing: spacing } : {}) });
  };
  const maxW = W - 160;

  center("NopelO", H - 100, bold, 26);
  center("CERTIFICATE OF COMPLETION", H - 128, regular, 11, muted, 2.4);
  center("This certifies that", H - 175, regular, 14);
  const nameSize = fitFontSize((s) => bold.widthOfTextAtSize(c.name, s), maxW, 44, 18);
  center(c.name, H - 225, bold, nameSize);
  center("completed every concept in the track", H - 262, regular, 14);

  const titleSize = 28;
  const titleLines = wrapLines(c.trackTitle, (s) => bold.widthOfTextAtSize(s, titleSize), maxW);
  let y = H - 300;
  for (const line of titleLines.slice(0, 2)) {
    center(line, y, bold, titleSize);
    y -= 34;
  }
  const detail = `${c.concepts} concepts, each with its explainer, by-hand practice, graded code exercise and quiz, finished on NopelO.`;
  const detailSize = fitFontSize((s) => regular.widthOfTextAtSize(detail, s), maxW, 12, 8);
  center(detail, y - 6, regular, detailSize, muted);
  center(certificateDate(c.issuedAt), 118, regular, 13);

  center("Issued by NopelO for finishing this track. It is a record of completed practice, not an accredited qualification.", 78, regular, 8.5, muted);
  if (c.verifyUrl) center(c.verifyUrl, 62, regular, 8.5, accent);
  return doc.save();
}
