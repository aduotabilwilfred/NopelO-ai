import { describe, expect, it } from "vitest";
import { STUDENT_PERCENT, isStudentEmail, studentActive, studentDiscountCents, studentPlanEligible, trialEligibleFrom } from "./studentMath";

describe("school email", () => {
  it("accepts .edu, .edu.xx and .ac.xx addresses", () => {
    for (const e of ["ada@mit.edu", "kofi@ug.edu.gh", "ada@unilag.edu.ng", "x@ox.ac.uk", "z@wits.ac.za", "A@Cs.Stanford.EDU"]) expect(isStudentEmail(e)).toBe(true);
  });
  it("rejects free mail, look-alikes and junk", () => {
    for (const e of ["a@gmail.com", "a@edu.com", "a@school.edu.evil.com", "a@notedu", "a b@mit.edu", "", "mit.edu", "a@fakeedu.ng", "a@xac.uk"]) expect(isStudentEmail(e)).toBe(false);
  });
  it("accepts moderator-listed domains and their subdomains", () => {
    expect(isStudentEmail("a@polytech.example.org", ["example.org"])).toBe(true);
    expect(isStudentEmail("a@notexample.org", ["example.org"])).toBe(false);
  });
});

describe("student discount", () => {
  it("takes 40% off, only on monthly and annual", () => {
    expect(STUDENT_PERCENT).toBe(40);
    expect(studentDiscountCents(1200)).toBe(720);
    expect(studentDiscountCents(9600)).toBe(5760);
    expect(studentPlanEligible("monthly") && studentPlanEligible("yearly")).toBe(true);
    expect(studentPlanEligible("lifetime")).toBe(false);
  });
  it("lapses after the valid-until date", () => {
    const now = new Date("2026-06-01T00:00:00Z");
    expect(studentActive(new Date("2026-06-02T00:00:00Z"), now)).toBe(true);
    expect(studentActive(new Date("2026-05-31T00:00:00Z"), now)).toBe(false);
    expect(studentActive(null, now)).toBe(false);
  });
});

describe("trial eligibility", () => {
  it("is for brand new learners only", () => {
    expect(trialEligibleFrom([])).toBe(true);
    expect(trialEligibleFrom([{ plan: "yearly", status: "pending" }, { plan: "monthly", status: "failed" }])).toBe(true);
  });
  it("is never offered to lifetime owners, past payers or past trial takers", () => {
    expect(trialEligibleFrom([{ plan: "lifetime", status: "paid" }])).toBe(false);
    expect(trialEligibleFrom([{ plan: "monthly", status: "paid" }])).toBe(false);
    expect(trialEligibleFrom([{ plan: "trial", status: "paid" }])).toBe(false);
  });
});
