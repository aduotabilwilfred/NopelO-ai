import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: { id: string; name?: string | null; email?: string | null };
  }
  interface User {
    /** users.password_changed_at in ms; lets a password reset end older sessions. */
    pwv?: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    pwv?: number;
  }
}
