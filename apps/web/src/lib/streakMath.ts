/** Pure streak and calendar helpers. Days are UTC dates written "YYYY-MM-DD". No database access. */

export const dayKey = (d: Date): string => d.toISOString().slice(0, 10);

const shift = (key: string, by: number): string => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + by);
  return dayKey(d);
};

/** Consecutive practised days ending today. If today is still empty, a streak ending yesterday still counts. */
export function currentStreak(days: Set<string>, today: Date): number {
  let key = dayKey(today);
  if (!days.has(key)) key = shift(key, -1);
  let n = 0;
  while (days.has(key)) {
    n += 1;
    key = shift(key, -1);
  }
  return n;
}

/** The longest run of consecutive practised days. */
export function bestStreak(days: Set<string>): number {
  let best = 0;
  for (const key of days) {
    if (days.has(shift(key, -1))) continue; // not the start of a run
    let n = 0;
    for (let k = key; days.has(k); k = shift(k, 1)) n += 1;
    best = Math.max(best, n);
  }
  return best;
}

export type CalendarCell = { day: number; key: string; practised: boolean; today: boolean; future: boolean } | null;

/** The month of `today` as Monday-first weeks. Cells before the 1st are null. */
export function monthCells(days: Set<string>, today: Date): CalendarCell[] {
  const y = today.getUTCFullYear();
  const m = today.getUTCMonth();
  const first = new Date(Date.UTC(y, m, 1));
  const length = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7;
  const todayKey = dayKey(today);
  const cells: CalendarCell[] = Array(lead).fill(null);
  for (let d = 1; d <= length; d++) {
    const key = dayKey(new Date(Date.UTC(y, m, d)));
    cells.push({ day: d, key, practised: days.has(key), today: key === todayKey, future: key > todayKey });
  }
  return cells;
}

/** Counts for the last seven days, oldest first, ending today. */
export function lastSevenDays(counts: Map<string, number>, today: Date): { key: string; label: string; count: number }[] {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    out.push({ key: dayKey(d), label: d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }), count: counts.get(dayKey(d)) ?? 0 });
  }
  return out;
}
