import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { signInAction } from "@/auth/actions";
import { AuthForm } from "@/components/AuthForm";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  if (await auth()) redirect("/dashboard");
  const { reset } = await searchParams;
  return (
    <AuthForm
      mode="sign-in"
      action={signInAction}
      notice={reset === "1" ? "Your password has been changed. Sign in with the new one." : undefined}
    />
  );
}
