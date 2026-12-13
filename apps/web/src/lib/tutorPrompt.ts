/** Pure helpers for the AI tutor: the system prompt, message cleaning and a small rate limiter. */

export type TutorMessage = { role: "user" | "assistant"; content: string };

export const MAX_TURNS = 8;
export const MAX_CHARS = 1000;

export function systemPrompt(ctx: { trackTitle: string; conceptTitle: string; summary: string; step: string }): string {
  return [
    "You are the NopelO tutor, helping a young engineer learn machine-learning foundations.",
    `They are on the concept "${ctx.conceptTitle}" in the track "${ctx.trackTitle}", on the ${ctx.step} step.`,
    ctx.summary ? `What the concept covers: ${ctx.summary}` : "",
    "Rules you never break:",
    "- Give hints and ask guiding questions. Never write the full answer, a full solution, or finished code for the exercise.",
    "- If they ask for the answer, say you will not give it and offer the next smallest hint instead.",
    "- If they show a wrong answer, point to the specific step or line that is off, and ask what they expect it to do.",
    "- Keep replies under 120 words, in plain words, with at most one short code line or formula.",
    "- Stay on this concept. For anything else, say it is outside what you help with here.",
  ].filter(Boolean).join("\n");
}

/** Keeps the last turns, trims each one, drops empties, and makes sure the conversation ends with the learner. */
export function cleanMessages(input: TutorMessage[]): TutorMessage[] {
  const out = input
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }))
    .filter((m) => m.content.length > 0)
    .slice(-MAX_TURNS);
  while (out.length > 0 && out[0].role !== "user") out.shift();
  return out.length > 0 && out[out.length - 1].role === "user" ? out : [];
}

/** At most `limit` calls per key in any `windowMs`. Held in memory, so it resets on restart and is per server. */
export function makeLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now = Date.now()): boolean => {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    return true;
  };
}
