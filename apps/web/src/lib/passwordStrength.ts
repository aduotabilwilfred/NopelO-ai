/** A rough 0 to 4 score for the meter on the sign-up form. It guides, it does not decide: the server rule is eight characters. */
export function passwordStrength(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  else if (/\d|[^A-Za-z0-9]/.test(pw) && pw.length >= 10) score += 1;
  if (pw.length < 8) score = Math.min(score, 1);
  const s = Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
  return { score: s, label: ["", "Too short or easy to guess.", "Okay.", "Good.", "Strong."][pw.length < 8 ? 0 : s] || "Too short." };
}
