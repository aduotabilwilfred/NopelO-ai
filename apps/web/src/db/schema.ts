import { sql } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { InterviewItem } from "../lib/interviewMath";

/**
 * Learners. Email is stored lower-cased and is unique.
 * `passwordHash` is a scrypt string (see src/auth/password.ts), never the password.
 */
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    // Changes on every password reset. Sessions remember it, so a reset signs out older sessions.
    passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    // Profile and onboarding. All optional: a learner can skip setup and change these in Settings.
    country: text("country"),
    goal: text("goal"),
    /** Track the placement check suggested starting with. */
    startTrack: text("start_track"),
    placementScore: integer("placement_score"),
    onboardingDoneAt: timestamp("onboarding_done_at", { withTimezone: true }),
  },
  (t) => [index("users_created_at_idx").on(t.createdAt)],
);

export type User = typeof users.$inferSelect;

/** Every graded Submit. `code` is kept so learners can revisit past attempts. */
export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    concept: text("concept").notNull(),
    code: text("code").notNull(),
    status: text("status").notNull(),
    passed: integer("passed").notNull(),
    total: integer("total").notNull(),
    runtimeMs: integer("runtime_ms").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("submissions_user_created_idx").on(t.userId, t.createdAt)],
);

/** Single-use password reset links. Only a SHA-256 of the token is stored, never the token. */
export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("reset_tokens_user_created_idx").on(t.userId, t.createdAt)],
);

/**
 * Finished by-hand and quiz attempts. `score` of `total` is worked out on the server from the
 * learner's answers; the answers themselves are not kept.
 */
export const exerciseAttempts = pgTable(
  "exercise_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    concept: text("concept").notNull(),
    kind: text("kind").notNull(), // "by_hand" | "quiz"
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("exercise_attempts_user_concept_idx").on(t.userId, t.track, t.concept)],
);

/**
 * Failed sign-in attempts, kept to slow down password guessing. `key` is "email:<address>" or "ip:<address>".
 * Rows are deleted for an email after a successful sign-in, and old rows are ignored by the lockout check.
 */
export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("login_attempts_key_created_idx").on(t.key, t.createdAt)],
);

/** A learner's own study list. The curated lists live in content/study-lists and are not stored here. */
export const studyLists = pgTable(
  "study_lists",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("study_lists_user_idx").on(t.userId)],
);

/** One concept saved in a study list. A concept can be in a list only once. */
export const studyListItems = pgTable(
  "study_list_items",
  {
    listId: uuid("list_id")
      .notNull()
      .references(() => studyLists.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    concept: text("concept").notNull(),
    addedAt: timestamp("added_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.listId, t.track, t.concept] })],
);

/**
 * The best result a learner has had on each concept inside a mock assessment (or the placement check).
 * Full marks on a concept credit its quiz step and earn mock XP once. Retaking only ever raises the stored result.
 */
export const assessmentCredits = pgTable(
  "assessment_credits",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    assessmentId: text("assessment_id").notNull(),
    track: text("track").notNull(),
    concept: text("concept").notNull(),
    correct: integer("correct").notNull(),
    asked: integer("asked").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.assessmentId, t.track, t.concept] })],
);

/** A question or note about one problem. Plain text only. */
export const discussionThreads = pgTable(
  "discussion_threads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    concept: text("concept").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("discussion_threads_problem_idx").on(t.track, t.concept, t.createdAt)],
);

export const discussionReplies = pgTable(
  "discussion_replies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    threadId: uuid("thread_id")
      .notNull()
      .references(() => discussionThreads.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("discussion_replies_thread_idx").on(t.threadId, t.createdAt)],
);

/** One upvote per learner per thread. */
export const discussionVotes = pgTable(
  "discussion_votes",
  {
    threadId: uuid("thread_id")
      .notNull()
      .references(() => discussionThreads.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.threadId, t.userId] })],
);

/** A learner flags a thread or reply. Enough different reporters hide it until someone reviews it. `targetId` is a thread or reply id. */
export const discussionReports = pgTable(
  "discussion_reports",
  {
    targetId: uuid("target_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.targetId, t.userId] })],
);

/** "Report an issue" from a concept page: what was wrong, where. Signed-in learners only, so reports can be rate limited and followed up. */
export const issueReports = pgTable(
  "issue_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    concept: text("concept").notNull(),
    step: text("step").notNull(),
    message: text("message").notNull(),
    /** What kind of problem: test_wrong, unclear, typo, leaks_answer or other. */
    category: text("category").notNull().default("other"),
    /** The learner's code, only when they chose to include it. */
    code: text("code"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("issue_reports_user_idx").on(t.userId, t.createdAt)],
);

/** One Pro payment attempt. `reference` is ours and unique; Paystack echoes it back. Only `paid` rows give access. */
export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reference: text("reference").notNull().unique(),
    plan: text("plan").notNull(),
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").notNull().default("USD"),
    status: text("status").notNull().default("pending"),
    /** When this payment's access ends; null for lifetime and for payments not yet settled. */
    accessUntil: timestamp("access_until", { withTimezone: true }),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    /** The promo code applied at checkout, if any. `amountCents` is already the discounted price. */
    promoCode: text("promo_code"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("payments_user_idx").on(t.userId, t.status),
    // one free trial per account
    uniqueIndex("payments_one_trial_idx").on(t.userId).where(sql`${t.plan} = 'trial'`),
  ],
);

/** A percentage-off code made by a moderator. `uses` counts settled payments only. */
export const promoCodes = pgTable("promo_codes", {
  code: text("code").primaryKey(),
  percentOff: integer("percent_off").notNull(),
  maxUses: integer("max_uses"),
  uses: integer("uses").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  active: boolean("active").notNull().default(true),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A "completed this track on NopelO" certificate. The id is the random public link; it is only visible to others once `isPublic`. */
export const certificates = pgTable(
  "certificates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    trackTitle: text("track_title").notNull(),
    /** The name printed on it. Starts as the account name; the learner can change it. */
    displayName: text("display_name").notNull(),
    concepts: integer("concepts").notNull(),
    isPublic: boolean("is_public").notNull().default(false),
    issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("certificates_user_track_idx").on(t.userId, t.track)],
);

/** The learner opened a problem's editorial before solving it. For 24 hours after, a passing submission is stored as assisted. */
export const editorialPeeks = pgTable(
  "editorial_peeks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    concept: text("concept").notNull(),
    openedAt: timestamp("opened_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("editorial_peeks_one_idx").on(t.userId, t.track, t.concept)],
);

/**
 * Hints a learner has opened. Each costs XP once (cost is 0 when the concept was already solved, since XP is earned once).
 * hint_key looks like "code:2", "code:3" or "derivation:<line>:<n>".
 */
export const hintUses = pgTable(
  "hint_uses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    concept: text("concept").notNull(),
    hintKey: text("hint_key").notNull(),
    cost: integer("cost").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("hint_uses_one_idx").on(t.userId, t.track, t.concept, t.hintKey)],
);

/** One "your Pro ends soon" email per learner per end date, so the reminder job can run as often as it likes. */
export const renewalNotices = pgTable(
  "renewal_notices",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessUntil: timestamp("access_until", { withTimezone: true }).notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("renewal_notices_one_idx").on(t.userId, t.accessUntil)],
);

/** A learner's proof of being a student: a school email that they confirmed by link. One row per learner. */
export const studentVerifications = pgTable(
  "student_verifications",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    schoolEmail: text("school_email").notNull(),
    tokenHash: text("token_hash").notNull().unique(),
    /** The confirmation link works until this time. */
    linkExpiresAt: timestamp("link_expires_at", { withTimezone: true }).notNull(),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    /** The student discount applies until this time; the learner confirms again after it. */
    validUntil: timestamp("valid_until", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // one school address cannot give the discount to several accounts
  (t) => [uniqueIndex("student_verified_email_idx").on(t.schoolEmail).where(sql`${t.verifiedAt} is not null`)],
);

/** What a learner and the tutor said about one concept, so the chat is still there next time. The newest 60 per concept are kept. */
export const tutorMessages = pgTable(
  "tutor_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    concept: text("concept").notNull(),
    role: text("role").notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("tutor_messages_user_concept_idx").on(t.userId, t.track, t.concept, t.createdAt)],
);

/**
 * Where a learner is in spaced review of a concept they solved: `step` correct answers in a row, and when it is next due.
 * A solved concept with no row yet is due one day after it was first solved.
 */
export const reviewState = pgTable(
  "review_state",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    concept: text("concept").notNull(),
    step: integer("step").notNull().default(0),
    nextDue: timestamp("next_due", { withTimezone: true }).notNull(),
    reviews: integer("reviews").notNull().default(0),
    correct: integer("correct").notNull().default(0),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("review_state_one_idx").on(t.userId, t.track, t.concept)],
);

/**
 * One interview: a fixed list of items made when it starts, answered once each and in order. A learner has at most one open.
 * `items` holds { kind, track, concept, question? } and never an answer.
 */
export const interviews = pgTable(
  "interviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** "started", "all" or a track id. */
    focus: text("focus").notNull(),
    level: text("level").notNull(),
    items: jsonb("items").$type<InterviewItem[]>().notNull(),
    status: text("status").notNull().default("open"), // "open" | "done"
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [index("interviews_user_idx").on(t.userId, t.startedAt), uniqueIndex("interviews_one_open_idx").on(t.userId).where(sql`${t.status} = 'open'`)],
);

/** The one answer to each item. No row means it was never reached. */
export const interviewAnswers = pgTable(
  "interview_answers",
  {
    interviewId: uuid("interview_id")
      .notNull()
      .references(() => interviews.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    /** The option, line or number typed, or the code. Null when skipped. */
    answer: text("answer"),
    correct: boolean("correct").notNull(),
    /** Tests passed and run, for code. */
    passed: integer("passed"),
    total: integer("total"),
    /** Names and messages of the tests that failed, for the report. */
    failed: jsonb("failed").$type<{ name: string; message: string | null }[]>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.interviewId, t.position] })],
);
