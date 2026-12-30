import type { Metadata } from "next";
import { AuthPanel } from "../auth-panel";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthPanel
      title="Welcome Back!"
      description="Sign in to continue to your account."
      other={{ question: "New to TaskFlow?", label: "Create an account", href: "/register" }}
    >
      <LoginForm />
    </AuthPanel>
  );
}
