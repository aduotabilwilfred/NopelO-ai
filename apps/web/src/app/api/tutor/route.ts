import { NextResponse } from "next/server";
import { z } from "zod";
import { slugSchema } from "@nopelo/content-schema";
import { auth } from "@/auth";
import { loadCatalog } from "@/lib/content";
import { saveExchange } from "@/lib/tutorChats";
import { cleanMessages, makeLimiter, MAX_CHARS, systemPrompt } from "@/lib/tutorPrompt";

/**
 * The tutor talks to any OpenAI-compatible chat endpoint, so an open-source model on any host works.
 * Set TUTOR_API_URL (up to and including /v1), TUTOR_API_KEY and TUTOR_MODEL. Without them the route says so and the panel shows it.
 */
const bodySchema = z.object({
  track: slugSchema,
  concept: slugSchema,
  step: z.enum(["explain", "derivation", "by hand", "shapes", "code", "quiz"]),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).min(1).max(40),
});

const allow = makeLimiter(20, 60_000);

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const url = process.env.TUTOR_API_URL;
  const key = process.env.TUTOR_API_KEY;
  const model = process.env.TUTOR_MODEL;
  if (!url || !key || !model) return NextResponse.json({ error: "not_connected" }, { status: 503 });
  if (!allow(session.user.id)) return NextResponse.json({ error: "slow_down" }, { status: 429 });

  const catalog = await loadCatalog();
  const track = catalog.find((t) => t.id === parsed.data.track);
  const concept = track?.modules.flatMap((m) => m.concepts).find((c) => c.id === parsed.data.concept);
  if (!track || !concept) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const messages = cleanMessages(parsed.data.messages);
  if (messages.length === 0) return NextResponse.json({ error: "invalid_request" }, { status: 400 });

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        max_tokens: 300,
        temperature: 0.3,
        messages: [{ role: "system", content: systemPrompt({ trackTitle: track.title, conceptTitle: concept.title, summary: concept.summary, step: parsed.data.step }) }, ...messages],
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) return NextResponse.json({ error: "upstream" }, { status: 502 });
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const reply = data.choices?.[0]?.message?.content?.trim().slice(0, MAX_CHARS * 2);
    if (!reply) return NextResponse.json({ error: "upstream" }, { status: 502 });
    const asked = messages[messages.length - 1];
    if (asked?.role === "user") {
      try {
        await saveExchange(session.user.id, parsed.data.track, parsed.data.concept, asked.content, reply);
      } catch (e) {
        console.error("tutor chat not saved:", e instanceof Error ? e.message : e); // the answer still reaches the learner
      }
    }
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
