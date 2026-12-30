import { FileQuestion } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Message } from "@/components/ui/message";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <Message
        icon={FileQuestion}
        title="Page not found"
        description="The address may be mistyped, or the page no longer exists."
      >
        <Link href="/dashboard" className={buttonClass()}>
          Go to Dashboard
        </Link>
      </Message>
    </main>
  );
}
