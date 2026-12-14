import { describe, expect, it } from "vitest";
import { accessFrom, amountInCents, extendUntil, isProTrackOrder } from "./plans";

const now = new Date("2026-12-13T12:00:00Z");
describe("plans", () => {
  it("prices in cents", () => { expect(amountInCents("monthly")).toBe(1200); expect(amountInCents("yearly")).toBe(9600); expect(amountInCents("lifetime")).toBe(24900); });
  it("starts from now when there is no access", () => expect(extendUntil("monthly", null, now)?.toISOString()).toBe("2027-01-13T12:00:00.000Z"));
  it("adds on top of remaining time", () => {
    const left = new Date("2026-12-20T12:00:00Z");
    expect(extendUntil("monthly", left, now)?.toISOString()).toBe("2027-01-20T12:00:00.000Z");
  });
  it("ignores an end date in the past", () => expect(extendUntil("monthly", new Date("2026-01-01"), now)?.toISOString()).toBe("2027-01-13T12:00:00.000Z"));
  it("lifetime has no end", () => expect(extendUntil("lifetime", null, now)).toBeNull());
  it("access is off with no payments or expired ones", () => {
    expect(accessFrom([], now).pro).toBe(false);
    expect(accessFrom([{ plan: "monthly", accessUntil: new Date("2026-12-01") }], now).pro).toBe(false);
  });
  it("access is on until the latest end", () => {
    const a = accessFrom([{ plan: "monthly", accessUntil: new Date("2026-12-20") }, { plan: "yearly", accessUntil: new Date("2027-12-01") }], now);
    expect(a.pro).toBe(true); expect(a.until?.toISOString()).toBe("2027-12-01T00:00:00.000Z");
  });
  it("lifetime wins", () => expect(accessFrom([{ plan: "lifetime", accessUntil: null }], now)).toEqual({ pro: true, lifetime: true, until: null }));
  it("tracks after the third are Pro", () => { expect(isProTrackOrder(3)).toBe(false); expect(isProTrackOrder(4)).toBe(true); });
});

import { daysLeft } from "./plans";
describe("daysLeft", () => {
  const now = new Date("2026-12-01T12:00:00Z");
  it("rounds up whole days", () => expect(daysLeft(new Date("2026-12-03T00:00:00Z"), now)).toBe(2));
  it("is null when ended or lifetime", () => {
    expect(daysLeft(new Date("2026-11-30T00:00:00Z"), now)).toBeNull();
    expect(daysLeft(null, now)).toBeNull();
  });
});

import { discountedCents, normalizeCode } from "./plans";
describe("promo maths", () => {
  it("takes a percentage off", () => {
    expect(discountedCents(1200, 40)).toBe(720);
    expect(discountedCents(24900, 33)).toBe(16683);
  });
  it("never goes past the cap or below zero", () => {
    expect(discountedCents(1000, 100)).toBe(100);
    expect(discountedCents(1000, -5)).toBe(1000);
  });
  it("normalises codes", () => {
    expect(normalizeCode(" student40 ")).toBe("STUDENT40");
    expect(normalizeCode("no spaces")).toBeNull();
    expect(normalizeCode("ab")).toBeNull();
    expect(normalizeCode(5)).toBeNull();
  });
});

import { REFUND_WINDOW_DAYS, refundWindowEnds, renewalReminderDue, withinRefundWindow } from "./plans";

describe("refund window", () => {
  const paid = new Date("2026-03-01T12:00:00Z");
  it("is 14 days from the payment, inclusive", () => {
    expect(REFUND_WINDOW_DAYS).toBe(14);
    expect(refundWindowEnds(paid).toISOString()).toBe("2026-03-15T12:00:00.000Z");
    expect(withinRefundWindow(paid, new Date("2026-03-15T12:00:00Z"))).toBe(true);
    expect(withinRefundWindow(paid, new Date("2026-03-15T12:00:01Z"))).toBe(false);
  });
});

describe("renewal reminder", () => {
  const now = new Date("2026-03-10T00:00:00Z");
  const inDays = (d: number) => new Date(now.getTime() + d * 86_400_000);
  it("is due only in the last three days before access ends", () => {
    expect(renewalReminderDue(inDays(3), now)).toBe(true);
    expect(renewalReminderDue(inDays(1), now)).toBe(true);
    expect(renewalReminderDue(inDays(3.01), now)).toBe(false);
    expect(renewalReminderDue(inDays(-1), now)).toBe(false);
    expect(renewalReminderDue(null, now)).toBe(false);
  });
});
