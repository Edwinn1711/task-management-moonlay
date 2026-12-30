import type { Metadata } from "next";
import { AuthPanel } from "../auth-panel";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthPanel
      title="Create your account"
      description="Join your team and start assigning tasks."
      other={{ question: "Already have an account?", label: "Sign in", href: "/login" }}
    >
      <RegisterForm />
    </AuthPanel>
  );
}
