import { ImageResponse } from "next/og";
import { certificateForViewer } from "@/lib/certificates";
import { certificateDate, fitFontSize } from "@/lib/certificateLayout";
import { certificateFonts } from "@/lib/certificateFonts";

export const alt = "NopelO certificate of completion";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

/** The picture shown when a public certificate link is shared. Private or unknown certificates get a plain NopelO card, so nothing leaks. */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await certificateForViewer(id, null);
  const f = await certificateFonts();
  const fonts = [
    { name: "Inter", data: f.regular, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: f.bold, weight: 700 as const, style: "normal" as const },
  ];
  const frame = { display: "flex", flexDirection: "column" as const, alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#f8f7ff", color: "#1a1a2e", fontFamily: "Inter", padding: 40 };
  const inner = { display: "flex", flexDirection: "column" as const, alignItems: "center", justifyContent: "center", width: "100%", height: "100%", border: "6px solid #1a1a2e", borderRadius: 28, padding: "40px 60px", background: "#ffffff", textAlign: "center" as const };
  if (!c) {
    return new ImageResponse(
      (
        <div style={frame}>
          <div style={inner}>
            <div style={{ fontSize: 84, fontWeight: 700 }}>NopelO</div>
            <div style={{ fontSize: 32, color: "#5b5b73", marginTop: 16 }}>Learn ML from scratch by building.</div>
          </div>
        </div>
      ),
      { ...size, fonts },
    );
  }
  // About 24 characters per 1000px at 60px; shrink long names so they stay on one or two lines.
  const nameSize = fitFontSize((s) => c.displayName.length * s * 0.58, 1000, 84, 40);
  return new ImageResponse(
    (
      <div style={frame}>
        <div style={inner}>
          <div style={{ fontSize: 40, fontWeight: 700 }}>NopelO</div>
          <div style={{ fontSize: 22, letterSpacing: 5, color: "#5b5b73", marginTop: 6 }}>CERTIFICATE OF COMPLETION</div>
          <div style={{ fontSize: 28, marginTop: 36 }}>This certifies that</div>
          <div style={{ fontSize: nameSize, fontWeight: 700, lineHeight: 1.1, marginTop: 8, maxWidth: 1040 }}>{c.displayName}</div>
          <div style={{ fontSize: 28, marginTop: 22 }}>completed every concept in the track</div>
          <div style={{ fontSize: 46, fontWeight: 700, marginTop: 8, maxWidth: 1040 }}>{c.trackTitle}</div>
          <div style={{ fontSize: 26, color: "#5b5b73", marginTop: 26 }}>{certificateDate(c.issuedAt)}</div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
