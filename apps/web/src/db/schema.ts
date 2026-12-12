import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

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
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("users_created_at_idx").on(t.createdAt)],
);

export type User = typeof users.$inferSelect;
