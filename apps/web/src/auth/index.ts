import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword } from "./password";
import { checkLockout, clearFailures, clientIp, recordFailure } from "./loginLimit";
import { signInSchema } from "./validation";

/** Thrown when there have been too many failed attempts. The sign-in action turns it into a message. */
export class TooManyAttempts extends CredentialsSignin {
  code = "too_many_attempts";
}

// Checked when the email is unknown, so a miss costs the same time as a wrong password.
const DUMMY_HASH =
  "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true, // Render terminates TLS in front of the app
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/sign-in" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw, request) {
        const parsed = signInSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;
        const ip = clientIp(request?.headers);
        if (await checkLockout(email, ip)) throw new TooManyAttempts();
        const [user] = await getDb().select().from(users).where(eq(users.email, email)).limit(1);
        const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !ok) {
          await recordFailure(email, ip);
          return null;
        }
        await clearFailures(email);
        return { id: user.id, email: user.email, name: user.name, pwv: user.passwordChangedAt.getTime() };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
        token.pwv = user.pwv;
        return token;
      }
      // An existing session: end it if the password was reset since it was issued (or the user is gone).
      if (!token.sub) return null;
      const [row] = await getDb()
        .select({ changed: users.passwordChangedAt })
        .from(users)
        .where(eq(users.id, token.sub))
        .limit(1);
      if (!row || row.changed.getTime() !== token.pwv) return null;
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
