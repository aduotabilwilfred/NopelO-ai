import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { signUpAction } from "@/auth/actions";
import { AuthForm } from "@/components/AuthForm";

export default async function SignUpPage() {
  if (await auth()) redirect("/dashboard");
  return <AuthForm mode="sign-up" action={signUpAction} />;
}
