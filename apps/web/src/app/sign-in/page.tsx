import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { signInAction } from "@/auth/actions";
import { AuthForm } from "@/components/AuthForm";

export default async function SignInPage() {
  if (await auth()) redirect("/dashboard");
  return <AuthForm mode="sign-in" action={signInAction} />;
}
