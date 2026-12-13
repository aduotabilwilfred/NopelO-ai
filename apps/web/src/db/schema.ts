import { index, integer, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";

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
